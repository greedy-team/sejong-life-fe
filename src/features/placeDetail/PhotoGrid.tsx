import { useId, useLayoutEffect, useRef } from 'react';
import type { KeyboardEvent } from 'react';
import PhotoThumbnail from './PhotoThumbnail';

interface PhotoGridProps {
  images: string[];
  isOpen: boolean;
  initialIndex: number | null;
  onClose: () => void;
  onImageClick: (index: number) => void;
}

const PhotoGrid = ({
  images,
  isOpen,
  initialIndex,
  onClose,
  onImageClick,
}: PhotoGridProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const initialFocus = useRef<HTMLButtonElement>(null);
  const pressedBackdrop = useRef(false);
  const titleId = useId();
  const focusIndex =
    initialIndex !== null && images[initialIndex] ? initialIndex : null;

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!isOpen || !dialog) return;

    dialog.showModal();
    initialFocus.current?.focus();
    return () => dialog.close();
  }, [isOpen]);

  const cycleTab = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key !== 'Tab') return;

    const buttons =
      event.currentTarget.querySelectorAll<HTMLButtonElement>('button');
    const first = buttons[0];
    const last = buttons[buttons.length - 1];
    if (event.target === (event.shiftKey ? first : last)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  };

  const dismiss = () => {
    dialogRef.current?.close();
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="m-auto max-h-[80dvh] w-[calc(100%-2rem)] max-w-3xl overflow-y-auto overscroll-contain rounded-xl bg-white backdrop:bg-black/80"
      onCancel={(event) => {
        event.preventDefault();
        dismiss();
      }}
      onKeyDown={cycleTab}
      onPointerDown={(event) => {
        pressedBackdrop.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        if (pressedBackdrop.current && event.target === event.currentTarget) {
          dismiss();
        }
        pressedBackdrop.current = false;
      }}
    >
      {isOpen && (
        <div>
          <div className="flex items-center justify-between px-4 py-2">
            <h2 id={titleId} className="text-lg font-semibold text-[#2C3037]">
              전체 사진
            </h2>
            <button
              ref={focusIndex === null ? initialFocus : undefined}
              type="button"
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-md focus-visible:outline-2 focus-visible:outline-green-700"
              onClick={dismiss}
            >
              닫기
            </button>
          </div>
          <div className="grid grid-cols-3 gap-0.5 p-0.5">
            {images.map((src, index) => (
              <PhotoThumbnail
                ref={index === focusIndex ? initialFocus : undefined}
                key={index}
                src={src}
                label={`장소 사진 ${index + 1}`}
                onClick={() => onImageClick(index)}
                className="aspect-square w-full"
              />
            ))}
          </div>
        </div>
      )}
    </dialog>
  );
};

export default PhotoGrid;
