interface PartnershipFilterProps {
  selected: boolean;
  onToggle: () => void;
}

export default function PartnershipFilter({
  selected,
  onToggle,
}: PartnershipFilterProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onToggle}
      className="flex shrink-0 cursor-pointer items-center gap-0.5 font-semibold whitespace-nowrap text-[#354052] hover:opacity-80"
    >
      <img
        src={
          selected
            ? '/asset/explore-page/check.svg'
            : '/asset/explore-page/noneCheck.svg'
        }
        alt=""
        className="h-9 w-9"
      />
      제휴
    </button>
  );
}
