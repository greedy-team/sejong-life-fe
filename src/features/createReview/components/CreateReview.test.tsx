import { fireEvent, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { renderWithProviders } from '../../../test/renderWithProviders';
import { convertHeicToJpeg } from '../../../utils/convertHeicToJpeg';
import CreateReview from './CreateReview';

const { mutate } = vi.hoisted(() => ({
  mutate: vi.fn<(data: FormData) => void>(),
}));

vi.mock('../hooks/mutations', () => ({
  useCreateReview: () => ({ mutate, isPending: false }),
}));

vi.mock('../../../utils/convertHeicToJpeg', () => ({
  convertHeicToJpeg: vi.fn(),
}));

it('waits for photo processing before submitting the converted attachment', async () => {
  const conversion = Promise.withResolvers<File>();
  const heic = new File(['photo'], 'photo.heic', { type: 'image/heic' });
  const jpeg = new File(['photo'], 'photo.jpg', { type: 'image/jpeg' });
  vi.mocked(convertHeicToJpeg).mockReturnValueOnce(conversion.promise);
  vi.stubGlobal(
    'URL',
    class extends URL {
      static createObjectURL = () => 'blob:photo';
    },
  );

  try {
    renderWithProviders(<CreateReview />);

    const submit = await screen.findByRole('button', { name: '등록하기' });
    const input = screen.getByLabelText(/사진을 추가해보세요/);
    const form = submit.closest('form')!;
    fireEvent.change(input, { target: { files: [heic] } });

    expect(screen.getByRole('status')).toHaveTextContent('사진 처리 중…');
    expect(input).toBeDisabled();
    expect(submit).toBeDisabled();
    fireEvent.submit(form);
    expect(mutate).not.toHaveBeenCalled();

    conversion.resolve(jpeg);
    expect(await screen.findByAltText('preview-0')).toBeVisible();
    expect(submit).toBeEnabled();
    fireEvent.click(submit);
    expect(mutate).toHaveBeenCalledTimes(1);
    expect(mutate.mock.calls[0][0].get('images')).toBe(jpeg);

    fireEvent.click(screen.getByRole('button', { name: '✕' }));
    expect(screen.queryByAltText('preview-0')).not.toBeInTheDocument();
    expect(mutate).toHaveBeenCalledTimes(1);
  } finally {
    vi.unstubAllGlobals();
  }
});
