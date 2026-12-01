import { useId, useLayoutEffect, useRef } from 'react';
import type { KeyboardEvent } from 'react';
import LoginWidget from './LoginWidget';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const LoginModal = ({ isOpen, onClose }: ModalProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pressedBackdrop = useRef(false);
  const titleId = useId();

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!isOpen || !dialog) return;

    dialog.showModal();
    return () => dialog.close();
  }, [isOpen]);

  const cycleTab = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key !== 'Tab') return;

    const controls = event.currentTarget.querySelectorAll<HTMLElement>(
      'input:enabled, button:enabled',
    );
    const first = controls[0];
    const last = controls[controls.length - 1];
    const boundary = event.shiftKey ? first : last;
    if (event.target === boundary) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto overscroll-contain rounded-md bg-white shadow-lg backdrop:bg-black/50"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onKeyDown={cycleTab}
      onPointerDown={(event) => {
        pressedBackdrop.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        event.stopPropagation();
        if (pressedBackdrop.current && event.target === event.currentTarget) {
          onClose();
        }
        pressedBackdrop.current = false;
      }}
    >
      {isOpen && (
        <div className="p-6 sm:p-10">
          <LoginWidget titleId={titleId} onClose={onClose} />
          <button
            type="button"
            onClick={onClose}
            className="mt-4 w-full cursor-pointer rounded-md bg-gray-200 p-2 hover:bg-gray-300"
          >
            닫기
          </button>
        </div>
      )}
    </dialog>
  );
};

export default LoginModal;
