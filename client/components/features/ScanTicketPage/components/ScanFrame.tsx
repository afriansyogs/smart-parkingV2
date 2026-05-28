import type { ScanFrameProps } from '@/types/scanner';

export function ScanFrame({ scanProgress, isScanning }: ScanFrameProps) {
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
      <div className="relative w-56 h-56">
        <div className="absolute inset-0 bg-[#06B6D4]/10 rounded-2xl blur-lg animate-pulse" />

        <div className="relative w-full h-full border-2 border-[#06B6D4]/40 rounded-2xl overflow-hidden">
          {isScanning && (
            <div
              className="absolute left-2 right-2 h-0.5 bg-gradient-to-r from-transparent via-[#06B6D4] to-transparent transition-all"
              style={{ top: `${scanProgress}%` }}
            />
          )}
        </div>

        {(['tl', 'tr', 'bl', 'br'] as const).map((pos) => (
          <div
            key={pos}
            className="absolute w-6 h-6"
            style={{
              top: pos.startsWith('t') ? -1 : 'auto',
              bottom: pos.startsWith('b') ? -1 : 'auto',
              left: pos.endsWith('l') ? -1 : 'auto',
              right: pos.endsWith('r') ? -1 : 'auto',
              borderTop: pos.startsWith('t') ? '3px solid #06B6D4' : 'none',
              borderBottom: pos.startsWith('b') ? '3px solid #06B6D4' : 'none',
              borderLeft: pos.endsWith('l') ? '3px solid #06B6D4' : 'none',
              borderRight: pos.endsWith('r') ? '3px solid #06B6D4' : 'none',
              borderRadius:
                pos === 'tl' ? '8px 0 0 0' :
                pos === 'tr' ? '0 8px 0 0' :
                pos === 'bl' ? '0 0 0 8px' : '0 0 8px 0',
            }}
          />
        ))}
      </div>
    </div>
  );
}
