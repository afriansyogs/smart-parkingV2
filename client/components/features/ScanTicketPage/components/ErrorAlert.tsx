import type { ErrorAlertProps } from '@/types/scanner';

export function ErrorAlert({ type, message, onDismiss }: ErrorAlertProps) {
  const isRed = type === 'notSupported';

  return (
    <div className="max-w-7xl mx-auto px-6 pt-4">
      <div className={`flex gap-3 p-4 rounded-xl border ${
        isRed ? 'bg-red-50 border-[#EF4444]' : 'bg-amber-50 border-[#F59E0B]'
      }`}>
        <svg className={`w-5 h-5 flex-shrink-0 ${isRed ? 'text-[#EF4444]' : 'text-[#F59E0B]'}`} fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
        </svg>
        <div className="flex-1">
          <p className="font-semibold text-[#1F2937] text-sm mb-0.5">Terjadi Kesalahan</p>
          <p className="text-[#6B7280] text-sm">{message}</p>
        </div>
        <button onClick={onDismiss} className="text-[#6B7280] hover:text-[#1F2937]" aria-label="Tutup pesan error">
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </button>
      </div>
    </div>
  );
}
