import React from 'react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalEntries: number;
  skip: number;
  limit: number;
  onPageChange: (newSkip: number) => void;
}

export function Pagination({ currentPage, totalPages, totalEntries, skip, limit, onPageChange }: PaginationProps) {
  const renderPagination = () => {
    const pages = [];
    let startPage = Math.max(1, currentPage - 2);
    let endPage = Math.min(totalPages, startPage + 4);
    
    if (endPage - startPage < 4) {
      startPage = Math.max(1, endPage - 4);
    }
    
    if (startPage > 1) {
      pages.push(
        <button key="1" onClick={() => onPageChange(0)} className="h-10 px-3.5 rounded-lg border border-[#E0E4EC] bg-white text-[#374151] hover:bg-[#F4F6F8] font-semibold transition-colors cursor-pointer">1</button>
      );
      if (startPage > 2) {
        pages.push(<span key="dots-start" className="px-1 text-[#6B7280]">...</span>);
      }
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <button
          key={i}
          onClick={() => onPageChange((i - 1) * limit)}
          className={`h-10 px-3.5 rounded-lg font-semibold cursor-pointer transition-colors ${
            currentPage === i
              ? 'bg-[#2563EB] text-white'
              : 'border border-[#E0E4EC] bg-white text-[#374151] hover:bg-[#F4F6F8]'
          }`}
        >
          {i}
        </button>
      );
    }
    
    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        pages.push(<span key="dots-end" className="px-1 text-[#6B7280]">...</span>);
      }
      pages.push(
        <button key={totalPages} onClick={() => onPageChange((totalPages - 1) * limit)} className="h-10 px-3.5 rounded-lg border border-[#E0E4EC] bg-white text-[#374151] hover:bg-[#F4F6F8] font-semibold transition-colors cursor-pointer">
          {totalPages}
        </button>
      );
    }

    return pages;
  };

  return (
    <div className="flex flex-col gap-4 border-t border-[#E6E8EC] bg-[#F9FAFB] px-8 py-5 text-sm text-[#4B5563] sm:flex-row sm:items-center sm:justify-between">
      <p>Showing {totalEntries > 0 ? skip + 1 : 0} to {Math.min(skip + limit, totalEntries)} of {totalEntries} entries</p>
      <div className="flex items-center gap-2">
        <button 
          disabled={currentPage === 1 || totalPages === 0}
          onClick={() => onPageChange(Math.max(0, skip - limit))}
          className="h-10 px-3 rounded-lg border border-[#E0E4EC] bg-white text-[#4B5563] disabled:opacity-50 hover:bg-[#F4F6F8] font-medium transition-colors cursor-pointer"
        >
          Prev
        </button>
        {renderPagination()}
        <button 
          disabled={currentPage === totalPages || totalPages === 0}
          onClick={() => onPageChange(skip + limit)}
          className="h-10 px-3 rounded-lg border border-[#E0E4EC] bg-white text-[#4B5563] disabled:opacity-50 hover:bg-[#F4F6F8] font-medium transition-colors cursor-pointer"
        >
          Next
        </button>
      </div>
    </div>
  );
}
