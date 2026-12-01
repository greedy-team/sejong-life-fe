import {
  act,
  cleanup,
  fireEvent,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../../../test/renderWithProviders';
import { prepareUploadImage } from '../../../utils/prepareUploadImage';
import { postPlace } from '../api/postPlace';
import PlaceRegisterForm from './PlaceRegisterForm';

vi.mock('../../../utils/prepareUploadImage', () => ({
  prepareUploadImage: vi.fn(),
}));

vi.mock('../api/postPlace', () => ({
  postPlace: vi.fn(),
}));

const revokeObjectURL = vi.fn();

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubGlobal(
    'URL',
    class extends URL {
      static createObjectURL = (file: File) => `blob:${file.name}`;
      static revokeObjectURL = revokeObjectURL;
    },
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it('uses the latest image and releases previews when replaced or removed', async () => {
  const first = new File(['first'], 'first.heic', { type: 'image/heic' });
  const second = new File(['second'], 'second.jpg', { type: 'image/jpeg' });
  const third = new File(['third'], 'third.jpg', { type: 'image/jpeg' });
  const firstProcessing = Promise.withResolvers<File>();
  const secondProcessing = Promise.withResolvers<File>();
  vi.mocked(prepareUploadImage)
    .mockReturnValueOnce(firstProcessing.promise)
    .mockReturnValueOnce(secondProcessing.promise)
    .mockResolvedValueOnce(third);

  renderWithProviders(<PlaceRegisterForm setIsFormOpen={vi.fn()} />);
  await screen.findByText('식당');
  await screen.findByRole('button', { name: /가성비/ });

  const input = screen.getByLabelText(/사진을 추가하세요/);
  const submit = screen.getByRole('button', { name: '추가하기' });
  fireEvent.change(input, { target: { files: [first] } });
  fireEvent.change(input, { target: { files: [second] } });

  expect(screen.getByRole('status')).toHaveTextContent('사진 처리 중…');
  expect(submit).toBeDisabled();
  fireEvent.submit(submit.closest('form')!);
  expect(postPlace).not.toHaveBeenCalled();

  await act(async () => {
    secondProcessing.resolve(second);
  });
  expect(screen.getByAltText('미리보기')).toHaveAttribute(
    'src',
    'blob:second.jpg',
  );
  expect(submit).toBeEnabled();
  await act(async () => {
    firstProcessing.resolve(first);
  });
  expect(screen.getByAltText('미리보기')).toHaveAttribute(
    'src',
    'blob:second.jpg',
  );

  fireEvent.change(input, { target: { files: [third] } });
  await waitFor(() => {
    expect(screen.getByAltText('미리보기')).toHaveAttribute(
      'src',
      'blob:third.jpg',
    );
  });
  expect(revokeObjectURL.mock.calls).toEqual([['blob:second.jpg']]);

  fireEvent.click(screen.getByRole('button', { name: '✕' }));
  expect(screen.queryByAltText('미리보기')).not.toBeInTheDocument();
  expect(revokeObjectURL.mock.calls).toEqual([
    ['blob:second.jpg'],
    ['blob:third.jpg'],
  ]);
});

it('allows retry after a failed submission and retains the selected image', async () => {
  const file = new File(['photo'], 'photo.jpg', { type: 'image/jpeg' });
  const firstSubmission = Promise.withResolvers<unknown>();
  vi.spyOn(console, 'log').mockImplementation(() => {});
  vi.mocked(prepareUploadImage).mockResolvedValueOnce(file);
  vi.mocked(postPlace)
    .mockReturnValueOnce(firstSubmission.promise)
    .mockResolvedValueOnce({});
  const closeForm = vi.fn();

  const { unmount } = renderWithProviders(
    <PlaceRegisterForm setIsFormOpen={closeForm} />,
  );
  await screen.findByText('식당');
  await screen.findByRole('button', { name: /가성비/ });

  fireEvent.change(screen.getByLabelText(/사진을 추가하세요/), {
    target: { files: [file] },
  });
  await screen.findByAltText('미리보기');
  const submit = screen.getByRole('button', { name: '추가하기' });
  const form = submit.closest('form')!;

  fireEvent.submit(form);
  fireEvent.submit(form);
  expect(postPlace).toHaveBeenCalledTimes(1);
  expect(submit).toBeDisabled();

  await act(async () => {
    firstSubmission.reject(new Error('등록 요청 실패'));
  });
  expect(submit).toBeEnabled();
  expect(screen.getByAltText('미리보기')).toHaveAttribute(
    'src',
    'blob:photo.jpg',
  );
  fireEvent.click(submit);
  await waitFor(() => expect(closeForm).toHaveBeenCalledWith(false));
  expect(
    vi.mocked(postPlace).mock.calls.map(([data]) => data.get('thumbnail')),
  ).toEqual([file, file]);

  unmount();
  expect(revokeObjectURL).toHaveBeenCalledWith('blob:photo.jpg');
});
