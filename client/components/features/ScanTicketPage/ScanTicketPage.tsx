'use client';

import React, { useState, useEffect } from 'react';
import { getAuthToken } from '@/utils/auth';
import { useDashboardWebSocket } from '@/hooks/useDashboardWebSocket';
import { RefreshCwIcon, AlertTriangle } from 'lucide-react';
import ComvisCameraFrame from '@/components/features/ScanTicketPage/components/ComvisCameraFrame';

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
  const [isCameraOnline, setIsCameraOnline] = useState(false);
  const [cameraKey, setCameraKey] = useState(0);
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

    const eventSource = new EventSource(`${baseUrl}/api/v1/tickets/sse?token=${token}`);

    eventSource.onopen = () => {
      setSseStatus('connected');
      setError(null);
    };

    eventSource.onerror = (e) => {
      console.error('SSE Error:', e);
      setSseStatus('error');
    };

    eventSource.addEventListener('ticket_generated', (event: MessageEvent) => {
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
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An error occurred during ticket generation.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    if (!ticket) return;
    window.print();
  };

  const handleRetryCamera = () => {
    setIsCameraOnline(false);
    setCameraKey((prev) => prev + 1);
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
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 min-h-[calc(100vh-9rem)] flex flex-col justify-start">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-[#E0E4EC] pb-6 mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#111827]">Digital Gate Terminal</h1>
          <p className="mt-1.5 text-sm text-[#4B5563]">
            Assign ticket passes and monitor active parking slots with Comvis AI camera.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D6E0F2] bg-[#EAF1FF] px-4 py-1.5 text-xs font-semibold text-[#374151]">
            <span className={`h-2.5 w-2.5 rounded-full ${isFull ? 'bg-[#EF4444]' : 'bg-[#10B981]'}`} />
            {isFull ? 'Parking Full' : `${availableSlots} Slots Available`}
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-[#D6E0F2] bg-[#EAF1FF] px-4 py-1.5 text-xs font-semibold text-[#374151]">
            <span className={`h-2.5 w-2.5 rounded-full ${sseStatus === 'connected' ? 'bg-[#10B981]' : sseStatus === 'connecting' ? 'bg-[#F59E0B] animate-pulse' : 'bg-[#EF4444]'}`} />
            {sseStatus === 'connected' ? 'Gate Link Online' : sseStatus === 'connecting' ? 'Connecting...' : 'Gate Link Offline'}
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-8 w-full rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 shadow-sm flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Operation Alert</p>
            <p className="mt-1 font-medium">{error}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 flex flex-col gap-4">
          <ComvisCameraFrame
            isCameraOnline={isCameraOnline}
            cameraKey={cameraKey}
            onRetryCamera={handleRetryCamera}
            onStreamLoad={() => setIsCameraOnline(true)}
            onStreamError={() => setIsCameraOnline(false)}
          />
        </div>
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="mb-1">
            <h2 className="text-lg font-bold text-[#111827] flex items-center gap-2">
              <span>Gate Ticket Dispenser</span>
            </h2>
            <p className="text-xs text-[#6B7280] mt-0.5">
              Generate passes, print receipts, and manage visitor entries.
            </p>
          </div>
          <article className="relative grid w-full grid-cols-1 overflow-hidden rounded-xl border border-[#E0E4EC] bg-white p-6 shadow-sm sm:grid-cols-[1fr_180px] sm:gap-6">
            <span className="absolute left-[58%] top-4 hidden h-6 w-6 rounded-full bg-[#F4F6F8] sm:block border-r border-[#E0E4EC]" />
            <span className="absolute bottom-3 left-[58%] hidden h-6 w-6 rounded-full bg-[#F4F6F8] sm:block border-r border-[#E0E4EC]" />
            <span className="absolute bottom-6 top-6 left-[60%] hidden border-l border-dashed border-[#E0E4EC] sm:block" />
            {ticket ? (
              <>
                <div>
                  <div className="mb-8 flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">Ticket ID</p>
                      <p className="mt-1 text-base font-extrabold text-[#111827] break-all select-all font-mono">#{ticket.id.substring(0,18)}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#F6C968] bg-[#FFF7D6] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#A44D00]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B]" />
                      {ticket.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#9CA3AF]">
                        ASSIGNED SLOT
                      </p>
                      <p className="mt-1 text-base font-extrabold text-[#0047C2]">Slot {ticket.slot_parking}</p>
                    </div>

                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#9CA3AF]">
                        ENTRY TIME
                      </p>
                      <p className="mt-1 text-sm font-semibold text-[#111827]">{ticketDateTime?.time}</p>
                    </div>

                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#9CA3AF]">
                        DATE
                      </p>
                      <p className="mt-1 text-sm font-semibold text-[#111827]">{ticketDateTime?.date}</p>
                    </div>

                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#9CA3AF]">
                        HOURLY RATE
                      </p>
                      <p className="mt-1 text-sm font-semibold text-[#111827]">Rp5.000 / jam</p>
                    </div>
                  </div>
                </div>
                <div className="mt-6 flex flex-col items-center justify-center sm:mt-0">
                  <div className="rounded-lg border border-[#E0E4EC] bg-white p-2.5 shadow-sm">
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(ticket.id)}`}
                      alt={`QR Code for ticket ${ticket.id}`}
                      className="h-28 w-28 object-contain"
                      loading="lazy"
                    />
                  </div>
                  <p className="mt-3 text-[10px] text-[#6B7280] font-medium text-center">Scan QR on exit</p>
                  <p className="mt-0.5 text-[10px] font-extrabold tracking-wider text-[#111827] select-all uppercase">
                    {ticket.id.substring(0, 8)}
                  </p>
                </div>
              </>
            ) : (          
              <>
                <div className="flex flex-col justify-center py-4">
                  <p className="text-sm text-[#374151] font-bold">No Ticket Issued Yet</p>
                  <p className="mt-2 text-xs text-[#6B7280] leading-relaxed">
                    {isFull 
                      ? 'All parking slots are currently full. Please wait for an empty slot before issuing tickets.'
                      : 'Press the physical button on the entry gate dispenser or click the button below to generate a new parking ticket.'}
                  </p>
                </div>

                <div className="mt-6 flex flex-col items-center justify-center sm:mt-0">
                  <div className="flex h-28 w-28 items-center justify-center rounded-lg border border-dashed border-[#C9D0DC] bg-[#F4F6F8] text-[#9AA3B2]">
                    <svg className="h-7 w-7 animate-pulse" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                      <path d="M4 4h5v5H4V4ZM15 4h5v5h-5V4ZM4 15h5v5H4v-5Z" />
                      <path d="M15 15h2v2h-2v-2ZM18 18h2v2h-2v-2ZM18 12h2v3h-2v-3ZM12 18h3v2h-3v-2ZM12 12h2v2h-2v-2ZM9 12h1v4H9v-4Z" />
                    </svg>
                  </div>
                  <p className="mt-3 text-[10px] text-[#9CA3AF] font-semibold">Dispenser Idle</p>
                </div>
              </>
            )}
          </article>
          <div className="flex flex-col gap-3 sm:flex-row w-full">
            <button
              onClick={handleGenerateTicket}
              disabled={loading || isFull}
              className={`flex-1 inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3.5 text-sm font-semibold shadow-sm transition-all cursor-pointer select-none active:scale-[0.98] ${
                isFull 
                  ? 'bg-[#E6E8EC] text-[#9AA3B2] cursor-not-allowed border border-[#D1D5DB]'
                  : 'bg-[#2563EB] text-white hover:bg-[#1D4ED8] hover:shadow-md'
              }`}
            >
              {loading ? (
                <>
                  <RefreshCwIcon className="h-4.5 w-4.5 animate-spin" />
                  Generating Pass...
                </>
              ) : (
                'Generate Ticket'
              )}
            </button>
            {ticket && (
              <button
                onClick={handlePrint}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#DCE9FF] border border-[#2563EB]/10 px-5 py-3.5 text-sm font-semibold text-[#0f2d73] transition-all hover:bg-[#C9DEFF] cursor-pointer select-none active:scale-[0.98]"
              >
                <svg className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} viewBox="0 0 24 24">
                  <path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                  <path d="M6 14h12v7H6z" />
                </svg>
                Print Receipt
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
