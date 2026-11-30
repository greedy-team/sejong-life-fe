import type { ReactNode } from 'react';

interface RequestErrorProps {
  children: ReactNode;
  onRetry?: () => void;
}

export default function RequestError({ children, onRetry }: RequestErrorProps) {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-8 text-center">
      <p role="alert" className="text-gray-700">
        {children}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="cursor-pointer rounded-lg border border-gray-300 px-4 py-2 font-semibold"
        >
          다시 시도
        </button>
      )}
    </div>
  );
}
