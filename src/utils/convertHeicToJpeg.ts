export async function convertHeicToJpeg(file: File): Promise<File> {
  if (file.type !== 'image/heic' && !/\.heic$/i.test(file.name)) return file;

  const { default: convert } = await import('heic2any');
  const result = await convert({
    blob: file,
    toType: 'image/jpeg',
    quality: 0.8,
  });
  const jpeg = Array.isArray(result) ? result[0] : result;
  if (!jpeg) throw new Error('HEIC 변환 결과가 없습니다.');

  return new File([jpeg], file.name.replace(/\.heic$/i, '.jpg'), {
    type: 'image/jpeg',
  });
}
