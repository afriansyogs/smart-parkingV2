import type { SignalBarsProps } from '@/types/scanner';

export function SignalBars({ strength }: SignalBarsProps) {
  const level = Math.floor(strength / 25);

  return (
    <div className="flex items-center gap-1 bg-black/50 px-2.5 py-1 rounded-full">
      {[4, 8, 12, 16].map((h, i) => (
        <div
          key={i}
          className="w-1 rounded-sm transition-all"
          style={{
            height: h,
            background: i < level ? '#06B6D4' : 'rgba(255,255,255,0.2)',
          }}
        />
      ))}
      <span className="text-white text-[10px] font-bold ml-1">{Math.round(strength)}%</span>
    </div>
  );
}
