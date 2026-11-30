import { expect, test, vi } from 'vitest';
import { convertHeicToJpeg } from './convertHeicToJpeg';

const { load, convert } = vi.hoisted(() => ({
  load: vi.fn(),
  convert: vi.fn(),
}));

vi.mock('heic2any', () => {
  load();
  return { default: convert };
});

test('JPEG는 변환 모듈을 불러오지 않고 원본을 반환한다', async () => {
  const jpeg = new File(['jpeg'], 'photo.jpg', { type: 'image/jpeg' });

  await expect(convertHeicToJpeg(jpeg)).resolves.toBe(jpeg);
  expect(load).not.toHaveBeenCalled();
});

test('HEIC 파일을 선택했을 때 변환 모듈을 불러와 JPEG 파일을 반환한다', async () => {
  const heic = new File(['heic'], 'photo.HEIC');
  convert.mockResolvedValue(new Blob(['jpg'], { type: 'image/jpeg' }));

  const jpeg = await convertHeicToJpeg(heic);
  expect(load).toHaveBeenCalledOnce();
  expect(convert).toHaveBeenCalledWith({
    blob: heic,
    toType: 'image/jpeg',
    quality: 0.8,
  });
  expect(jpeg.name).toBe('photo.jpg');
  expect(jpeg.type).toBe('image/jpeg');
});
