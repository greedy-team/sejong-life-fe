import imageCompression from 'browser-image-compression';
import { convertHeicToJpeg } from './convertHeicToJpeg';

const compressionOptions = {
  maxSizeMB: 1,
  maxWidthOrHeight: 1600,
  useWebWorker: true,
};

export async function prepareUploadImage(
  file: File,
  { continueOnError = false }: { continueOnError?: boolean } = {},
): Promise<File> {
  const converted = await convertHeicToJpeg(file).catch((error) => {
    if (!continueOnError) throw error;
    console.error('HEIC 변환 실패:', error);
    return file;
  });

  if (converted.size < 1024 * 1024) return converted;

  try {
    const compressed = await imageCompression(converted, compressionOptions);
    return new File([compressed], converted.name, { type: compressed.type });
  } catch (error) {
    if (!continueOnError) throw error;
    console.error('압축 실패:', error);
    return converted;
  }
}
