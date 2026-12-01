import { useEffect, useState } from 'react';

interface ImageUploadPreviewProps {
  file: File;
  alt: string;
}

const ImageUploadPreview = ({ file, alt }: ImageUploadPreviewProps) => {
  const [src, setSrc] = useState<string>();

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return <img src={src} alt={alt} className="h-24 w-24 rounded object-cover" />;
};

export default ImageUploadPreview;
