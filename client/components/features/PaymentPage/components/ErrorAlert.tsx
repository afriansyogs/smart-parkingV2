import type { CameraError } from '@/types/scanner';

interface ErrorAlertProps {
  error: CameraError;
}

export function ErrorAlert({ error }: ErrorAlertProps) {
  const isRed = error.type === 'notSupported';

  return (
    <div className="max-w-7xl mx-auto px-6 pt-4">
      <div className={`flex gap-3 p-4 rounded-xl border ${
        isRed ? 'bg-red-50 border-[#EF4444]' : 'bg-amber-50 border-[#F59E0B]'
      }`}>
        <svg className={`w-5 h-5 flex-shrink-0 ${isRed ? 'text-[#EF4444]' : 'text-[#F59E0B]'}`} fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
        </svg>
        <div className="flex-1">
          <p className="font-semibold text-[#1F2937] text-sm mb-0.5">Error</p>
          <p className="text-[#6B7280] text-sm">{error.message}</p>
        </div>
      </div>
    </div>
  );
}
