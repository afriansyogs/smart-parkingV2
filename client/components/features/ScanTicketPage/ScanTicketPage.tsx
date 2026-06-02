'use client';

const PASS_DETAILS = [
  { label: 'ASSIGNED SLOT', value: 'Slot B-42', icon: 'P' },
  { label: 'ENTRY TIME', value: '14:30 PM', icon: '->' },
  { label: 'DATE', value: 'Oct 24, 2023', icon: '[]' },
  { label: 'RATE', value: 'Rp5.000 / jam', icon: 'Rp' },
] as const;

function QrPlaceholder() {
  return (
    <div className="flex h-28 w-28 items-center justify-center rounded-md border border-dashed border-[#C9D0DC] bg-[#F4F6F8] text-[#9AA3B2]">
      <svg className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
        <path d="M4 4h5v5H4V4ZM15 4h5v5h-5V4ZM4 15h5v5H4v-5Z" />
        <path d="M15 15h2v2h-2v-2ZM18 18h2v2h-2v-2ZM18 12h2v3h-2v-3ZM12 18h3v2h-3v-2ZM12 12h2v2h-2v-2ZM9 12h1v4H9v-4Z" />
      </svg>
    </div>
  );
}

export default function ScanTicketPage() {
  return (
    <section className="mx-auto max-w-8xl px-4 sm:px-6 lg:px-8 flex min-h-[calc(100vh-9rem)] flex-col items-center justify-center py-12">
      <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#D6E0F2] bg-[#EAF1FF] px-4 py-1.5 text-xs font-medium text-[#4B5563]">
        <span className="h-2 w-2 rounded-full bg-[#10B981]" />
        System Ready
      </div>

      <div className="mb-8 text-center">
        <h1 className="text-2xl font-bold tracking-tight text-[#111827]">Digital Parking Pass</h1>
        <p className="mt-2 text-sm text-[#4B5563]">Ready to be assigned to the next arriving vehicle.</p>
      </div>

      <article className="relative grid w-full max-w-[680px] grid-cols-1 overflow-hidden rounded-lg border border-[#E0E4EC] bg-white p-8 shadow-sm md:grid-cols-[1fr_220px] md:gap-8">
        <span className="absolute left-[62%] top-4 hidden h-7 w-7 rounded-full bg-[#F1F3F7] md:block" />
        <span className="absolute bottom-3 left-[62%] hidden h-7 w-7 rounded-full bg-[#F1F3F7] md:block" />
        <span className="absolute bottom-8 top-8 left-[64%] hidden border-l border-dashed border-[#E0E4EC] md:block" />

        <div>
          <div className="mb-10 flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-[#6B7280]">Ticket ID</p>
              <p className="mt-1 text-2xl font-bold text-[#111827]">#A102</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F6C968] bg-[#FFF7D6] px-3 py-1 text-xs font-medium uppercase text-[#A44D00]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B]" />
              Pending
            </span>
          </div>

          <div className="grid grid-cols-1 gap-x-12 gap-y-7 sm:grid-cols-2">
            {PASS_DETAILS.map((item) => (
              <div key={item.label}>
                <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-[#6B7280]">
                  <span className="font-bold text-[#4B5563]">{item.icon}</span>
                  {item.label}
                </p>
                <p className="mt-2 text-base font-medium text-[#111827]">{item.value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-center md:mt-0">
          <div className="rounded-lg border border-[#E0E4EC] bg-white p-4 shadow-sm">
            <QrPlaceholder />
          </div>
          <p className="mt-5 text-xs text-[#6B7280]">Scan at exit terminal</p>
          <p className="mt-1 text-xs font-semibold tracking-wide text-[#111827]">A102-B42-XY</p>
        </div>
      </article>

      <div className="mt-9 flex flex-col gap-3 sm:flex-row">
        <button className="inline-flex min-w-44 items-center justify-center gap-2 rounded-md bg-[#DCE9FF] px-6 py-3 text-sm font-medium text-[#111827] transition-colors hover:bg-[#C9DEFF]">
          <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} viewBox="0 0 24 24">
            <path d="M12 3v12M7 10l5 5 5-5M5 21h14" />
          </svg>
          Download PDF
        </button>
        <button className="inline-flex min-w-44 items-center justify-center gap-2 rounded-md bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1D4ED8]">
          <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} viewBox="0 0 24 24">
            <path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
            <path d="M6 14h12v7H6z" />
          </svg>
          Print Ticket
        </button>
      </div>
    </section>
  );
}
