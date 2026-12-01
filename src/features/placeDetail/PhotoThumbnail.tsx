import type { ReactEventHandler, Ref } from 'react';

interface PhotoThumbnailProps {
  src: string;
  label: string;
  onClick: () => void;
  className: string;
  imageClassName?: string;
  onError?: ReactEventHandler<HTMLImageElement>;
  ref?: Ref<HTMLButtonElement>;
}

export default function PhotoThumbnail({
  src,
  label,
  onClick,
  className,
  imageClassName = '',
  onError,
  ref,
}: PhotoThumbnailProps) {
  return (
    <button
      ref={ref}
      type="button"
      aria-label={`${label} 확대`}
      className={`relative block cursor-pointer overflow-hidden focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-green-700 ${className}`}
      onClick={(event) => {
        event.currentTarget.focus();
        onClick();
      }}
    >
      <img
        src={src}
        alt={label}
        className={`h-full w-full object-cover ${imageClassName}`}
        onError={onError}
      />
    </button>
  );
}
