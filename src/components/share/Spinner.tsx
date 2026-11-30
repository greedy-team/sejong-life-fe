const Spinner = () => {
  return (
    <div
      role="status"
      aria-label="불러오는 중"
      className="flex h-screen w-full items-center justify-center"
    >
      <div className="h-12 w-12 animate-spin rounded-full border-4 border-gray-200 border-t-[#8BE34A]" />
    </div>
  );
};

export default Spinner;
