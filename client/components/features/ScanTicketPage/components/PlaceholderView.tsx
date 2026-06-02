export function PlaceholderView() {
  return (
    <div className="absolute inset-0 bg-gradient-to-br from-gray-100 to-gray-50 flex flex-col items-center justify-center gap-3">
      <div className="absolute top-8 left-8 w-24 h-28 bg-gray-300/40 rounded-md" />
      <div className="absolute top-12 right-10 w-20 h-24 bg-gray-300/30 rounded-md" />
      <div className="absolute bottom-8 left-1/4 w-32 h-20 bg-gray-200/50 rounded-md" />

      <div className="relative z-10 w-36 h-36 bg-white rounded-lg shadow-xl border-4 border-[#06B6D4] p-3 flex flex-col items-center justify-center gap-1">
        <div className="w-full h-full grid grid-cols-6 gap-0.5">
          {Array.from({ length: 36 }, (_, i) => (
            <div
              key={i}
              className="rounded-[1px]"
              style={{ background: [0,1,2,6,7,8,12,13,14,3,9,15,18,19,20,21,24,25,26,27,30,31,32,33].includes(i) ? '#111' : '#fff' }}
            />
          ))}
        </div>
      </div>

      <p className="relative z-10 text-[#6B7280] text-xs font-medium text-center">
        SMART PARKING IOT<br />TICKET - [SCANNING]
      </p>
    </div>
  );
}
