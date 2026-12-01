import { Component } from 'react';
import type { ReactNode } from 'react';

interface AppErrorBoundaryProps {
  children: ReactNode;
}

export default class AppErrorBoundary extends Component<AppErrorBoundaryProps> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;

    return (
      <main className="flex min-h-dvh items-center justify-center px-5 py-16 text-center">
        <div className="flex max-w-md flex-col items-center gap-4">
          <h1 className="text-2xl font-bold text-[#2C3037]">
            화면을 불러오지 못했어요
          </h1>
          <p role="alert" className="text-gray-600">
            페이지를 다시 불러오거나 홈으로 돌아가세요.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <button
              type="button"
              autoFocus
              onClick={() => window.location.reload()}
              className="cursor-pointer rounded-lg bg-[#8BE34A] px-4 py-2 font-semibold text-[#354052] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
            >
              다시 불러오기
            </button>
            <a
              href="/"
              className="rounded-lg border border-gray-300 px-4 py-2 font-semibold text-[#354052] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
            >
              홈으로 가기
            </a>
          </div>
        </div>
      </main>
    );
  }
}
