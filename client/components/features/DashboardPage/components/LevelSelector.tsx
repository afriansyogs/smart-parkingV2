import type { LevelSelectorProps } from '@/types/dashboard';

export function LevelSelector({ selected, onChange }: LevelSelectorProps) {
  return (
    <div className="flex gap-1">
      {([1, 2, 3] as const).map((lvl) => (
        <button
          key={lvl}
          onClick={() => onChange(lvl)}
          className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
            selected === lvl
              ? 'bg-[#2563EB] text-white'
              : 'bg-[#F4F6F8] text-[#6B7280] hover:bg-[#E6E8EC]'
          }`}
        >
          L{lvl}
        </button>
      ))}
    </div>
  );
}
