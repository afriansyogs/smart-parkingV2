'use client';

import React, { useState, useEffect } from 'react';
import { getAuthToken } from '@/utils/auth';
import { useDashboardWebSocket } from '@/hooks/useDashboardWebSocket';
import { RefreshCwIcon } from 'lucide-react';

interface Ticket {
  id: string;
  slot_parking: number;
  entry_time: string;
  status: 'PENDING' | 'PAID';
}

export default function ScanTicketPage() {
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sseStatus, setSseStatus] = useState<'connecting' | 'connected' | 'error'>('connecting');

  const { data: wsData } = useDashboardWebSocket();
  const availableSlots = wsData !== null ? wsData.availableSlot : 3;
  const isFull = availableSlots === 0;

  useEffect(() => {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    const token = getAuthToken();

    if (!token) {
      setError('Authorization token not found. Please log in.');
      setSseStatus('error');
      return;
    }

    // Connect to SSE
    const eventSource = new EventSource(`${baseUrl}/api/v1/tickets/sse?token=${token}`);

    eventSource.onopen = () => {
      setSseStatus('connected');
      setError(null);
    };

    eventSource.onerror = (e) => {
      console.error('SSE Error:', e);
      setSseStatus('error');
    };

    eventSource.addEventListener('ticket_generated', (event: any) => {
      try {
        const generatedTicket = JSON.parse(event.data) as Ticket;
        setTicket(generatedTicket);
        setError(null);
      } catch (err) {
        console.error('Failed to parse SSE data:', err);
      }
    });

    return () => {
      eventSource.close();
    };
  }, []);

  const handleGenerateTicket = async () => {
    if (isFull) {
      setError('Cannot generate ticket: All parking slots are occupied.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const token = getAuthToken();
      if (!token) throw new Error('Authorization token not found.');

      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const res = await fetch(`${baseUrl}/api/v1/tickets/generate`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!res.ok) {
        const errJson = await res.json();
        throw new Error(errJson.detail || 'Failed to generate ticket.');
      }

      const generatedTicket = await res.json() as Ticket;
      setTicket(generatedTicket);
    } catch (err: any) {
      setError(err.message || 'An error occurred during ticket generation.');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    if (!ticket) return;
    window.print();
  };

  const getFormattedDateTime = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return {
        time: d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true }),
        date: d.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }),
      };
    } catch {
      return { time: '--:--', date: '--- --, ----' };
    }
  };

  const ticketDateTime = ticket ? getFormattedDateTime(ticket.entry_time) : null;

  return (
    <section className="mx-auto max-w-8xl px-4 sm:px-6 lg:px-8 flex min-h-[calc(100vh-9rem)] flex-col items-center justify-center py-12">
      
      {/* System Status Indicators */}
      <div className="mb-5 flex flex-wrap justify-center gap-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#D6E0F2] bg-[#EAF1FF] px-4 py-1.5 text-xs font-medium text-[#4B5563]">
          <span className={`h-2 w-2 rounded-full ${isFull ? 'bg-[#EF4444]' : 'bg-[#10B981]'}`} />
          {isFull ? 'Parking Full' : `${availableSlots} Slots Available`}
        </div>

        <div className="inline-flex items-center gap-2 rounded-full border border-[#D6E0F2] bg-[#EAF1FF] px-4 py-1.5 text-xs font-medium text-[#4B5563]">
          <span className={`h-2 w-2 rounded-full ${sseStatus === 'connected' ? 'bg-[#10B981]' : sseStatus === 'connecting' ? 'bg-[#F59E0B] animate-pulse' : 'bg-[#EF4444]'}`} />
          {sseStatus === 'connected' ? 'SSE Connected' : sseStatus === 'connecting' ? 'SSE Reconnecting...' : 'SSE Offline'}
        </div>
      </div>

      <div className="mb-8 text-center">
        <h1 className="text-2xl font-bold tracking-tight text-[#111827]">Digital Parking Pass</h1>
        <p className="mt-2 text-sm text-[#4B5563]">
          {isFull 
            ? 'All slots are occupied. Cannot issue new parking passes.' 
            : 'Ready to assign parking pass to next arriving vehicle.'}
        </p>
      </div>

      {error && (
        <div className="mb-6 w-full max-w-[680px] rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p className="font-semibold">Error</p>
          <p className="mt-1">{error}</p>
        </div>
      )}

      {/* Ticket UI */}
      <article className="relative grid w-full max-w-[680px] grid-cols-1 overflow-hidden rounded-lg border border-[#E0E4EC] bg-white p-8 shadow-sm md:grid-cols-[1fr_220px] md:gap-8">
        <span className="absolute left-[62%] top-4 hidden h-7 w-7 rounded-full bg-[#F4F6F8] md:block" />
        <span className="absolute bottom-3 left-[62%] hidden h-7 w-7 rounded-full bg-[#F4F6F8] md:block" />
        <span className="absolute bottom-8 top-8 left-[64%] hidden border-l border-dashed border-[#E0E4EC] md:block" />

        {ticket ? (
          <>
            <div>
              <div className="mb-10 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-[#6B7280]">Ticket ID</p>
                  <p className="mt-1 text-lg font-bold text-[#111827] break-all select-all">#{ticket.id}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F6C968] bg-[#FFF7D6] px-3 py-1 text-xs font-medium uppercase text-[#A44D00]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B]" />
                  {ticket.status}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-x-12 gap-y-7 sm:grid-cols-2">
                <div>
                  <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-[#6B7280]">
                    <span className="font-bold text-[#4B5563]">P</span>
                    ASSIGNED SLOT
                  </p>
                  <p className="mt-2 text-lg font-bold text-[#0047C2]">Slot {ticket.slot_parking}</p>
                </div>

                <div>
                  <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-[#6B7280]">
                    <span className="font-bold text-[#4B5563]">-&gt;</span>
                    ENTRY TIME
                  </p>
                  <p className="mt-2 text-base font-medium text-[#111827]">{ticketDateTime?.time}</p>
                </div>

                <div>
                  <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-[#6B7280]">
                    <span className="font-bold text-[#4B5563]">[]</span>
                    DATE
                  </p>
                  <p className="mt-2 text-base font-medium text-[#111827]">{ticketDateTime?.date}</p>
                </div>

                <div>
                  <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-[#6B7280]">
                    <span className="font-bold text-[#4B5563]">Rp</span>
                    RATE
                  </p>
                  <p className="mt-2 text-base font-medium text-[#111827]">Rp5.000 / jam</p>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-col items-center justify-center md:mt-0">
              <div className="rounded-lg border border-[#E0E4EC] bg-white p-3 shadow-sm">
                {/* Zero dependency QR API call */}
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(ticket.id)}`}
                  alt={`QR Code for ticket ${ticket.id}`}
                  className="h-32 w-32 object-contain"
                  loading="lazy"
                />
              </div>
              <p className="mt-5 text-xs text-[#6B7280]">Scan at exit terminal</p>
              <p className="mt-1 text-xs font-semibold tracking-wide text-[#111827] select-all">
                {ticket.id.substring(0, 8).toUpperCase()}...
              </p>
            </div>
          </>
        ) : (
          <>
            <div className="flex flex-col justify-center py-6">
              <p className="text-sm text-[#4B5563] font-medium">No Ticket Issued Yet</p>
              <p className="mt-2 text-xs text-[#6B7280] leading-relaxed">
                {isFull 
                  ? 'All parking slots are currently full. Please wait for an empty slot before issuing tickets.'
                  : 'Press the physical button on the entry gate dispenser or click the button below to generate a new parking ticket.'}
              </p>
            </div>

            <div className="mt-8 flex flex-col items-center justify-center md:mt-0">
              <div className="flex h-32 w-32 items-center justify-center rounded-lg border border-dashed border-[#C9D0DC] bg-[#F4F6F8] text-[#9AA3B2]">
                <svg className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                  <path d="M4 4h5v5H4V4ZM15 4h5v5h-5V4ZM4 15h5v5H4v-5Z" />
                  <path d="M15 15h2v2h-2v-2ZM18 18h2v2h-2v-2ZM18 12h2v3h-2v-3ZM12 18h3v2h-3v-2ZM12 12h2v2h-2v-2ZM9 12h1v4H9v-4Z" />
                </svg>
              </div>
              <p className="mt-4 text-xs text-[#6B7280]">Dispenser Waiting...</p>
            </div>
          </>
        )}
      </article>

      {/* Buttons */}
      <div className="mt-9 flex flex-col gap-3 sm:flex-row">
        <button
          onClick={handleGenerateTicket}
          disabled={loading || isFull}
          className={`inline-flex min-w-44 items-center justify-center gap-2 rounded-md px-6 py-3 text-sm font-semibold shadow-sm transition-colors cursor-pointer ${
            isFull 
              ? 'bg-[#E6E8EC] text-[#9AA3B2] cursor-not-allowed'
              : 'bg-[#2563EB] text-white hover:bg-[#1D4ED8]'
          }`}
        >
          {loading ? (
            <>
              <RefreshCwIcon className="h-4 w-4 animate-spin" />
              Generating...
            </>
          ) : (
            'Generate Ticket'
          )}
        </button>

        {ticket && (
          <>
            <button
              onClick={handlePrint}
              className="inline-flex min-w-44 items-center justify-center gap-2 rounded-md bg-[#DCE9FF] px-6 py-3 text-sm font-medium text-[#111827] transition-colors hover:bg-[#C9DEFF] cursor-pointer"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} viewBox="0 0 24 24">
                <path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                <path d="M6 14h12v7H6z" />
              </svg>
              Print Ticket
            </button>
          </>
        )}
      </div>
    </section>
  );
}
