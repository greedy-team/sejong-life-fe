import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center gap-4 px-5 py-20 text-center">
      <h1 className="text-2xl font-bold">페이지를 찾을 수 없어요</h1>
      <p className="text-gray-600">주소를 다시 확인하거나 홈으로 돌아가세요.</p>
      <Link
        to="/"
        className="rounded-lg bg-[#8BE34A] px-4 py-2 font-semibold text-[#354052]"
      >
        홈으로 가기
      </Link>
    </section>
  );
}
