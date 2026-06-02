import type { PaginationProps } from '@/types/ticket-log';

function PageBtn({ isActive, children, disabled, ...rest }: React.ComponentProps<'button'> & { isActive?: boolean }) {
  return (
    <button
      disabled={disabled}
      className={`w-7 h-7 rounded-md text-xs flex items-center justify-center border transition-colors ${
        isActive
          ? 'bg-[#2563EB] border-[#2563EB] text-white font-semibold'
          : disabled
            ? 'border-[#E6E8EC] text-[#D1D5DB] cursor-not-allowed'
            : 'border-[#E6E8EC] text-[#6B7280] hover:bg-[#F4F6F8] hover:text-[#1F2937]'
      }`}
      {...rest}
    >
      {children}
    </button>
  );
}

export function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  const pages = Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1);

  return (
    <div className="flex items-center gap-1">
      <PageBtn
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        disabled={currentPage === 1}
        aria-label="Halaman sebelumnya"
      >
        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </PageBtn>
      {pages.map((p) => (
        <PageBtn key={p} isActive={p === currentPage} onClick={() => onPageChange(p)}>
          {p}
        </PageBtn>
      ))}
      <PageBtn
        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        disabled={currentPage === totalPages || totalPages === 0}
        aria-label="Halaman berikutnya"
      >
        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </PageBtn>
    </div>
  );
}
