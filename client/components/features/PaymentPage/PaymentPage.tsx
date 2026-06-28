'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { getAuthToken, removeAuthToken } from '@/utils/auth';

declare global {
  interface Window {
    jsQR?: (
      data: Uint8ClampedArray,
      width: number,
      height: number,
      options?: { inversionAttempts?: string }
    ) => { data: string } | null;
  }
}

import type { Ticket } from '@/hooks/useTickets';
import { 
  ClockIcon, 
  CarIcon, 
  SquareIcon, 
  ArrowRightLeftIcon, 
  QrCodeIcon, 
  RotateCwIcon, 
  CameraIcon, 
  CameraOffIcon, 
  AlertCircleIcon, 
  TicketIcon, 
  CreditCardIcon 
} from 'lucide-react';

function DetailIcon({ type }: { type: 'entry' | 'clock' | 'car' | 'slot' }) {
  if (type === 'clock') {
    return <ClockIcon className="h-5 w-5" />;
  }

  if (type === 'car') {
    return <CarIcon className="h-5 w-5" />;
  }

  if (type === 'slot') {
    return <SquareIcon className="h-5 w-5" />;
  }

  return <ArrowRightLeftIcon className="h-5 w-5" />;
}

interface ScannerFrameProps {
  cameraActive: boolean;
  cameraError: string | null;
  isLoadingCamera: boolean;
  onStartCamera: () => void;
  videoRef: RefObject<HTMLVideoElement | null>;
}

function ScannerFrame({ cameraActive, cameraError, isLoadingCamera, onStartCamera, videoRef }: ScannerFrameProps) {
  return (
    <div className="relative h-[280px] w-[280px] max-w-full overflow-hidden rounded-md border-2 border-dashed border-[#D7DDE8] bg-[#101923]">
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
          cameraActive ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {!cameraActive ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#101923] px-6 text-center">
          <div className="mb-4 rounded-full bg-white/10 p-4">
            <QrCodeIcon className="h-10 w-10 text-white/45" />
          </div>
          <p className="text-xs font-medium text-white">{isLoadingCamera ? 'Opening camera...' : 'Camera is turned off'}</p>
          <p className="mt-1.5 text-[11px] leading-4 text-white/60">
            {cameraError ?? 'Turn on the camera to scan ticket QR codes.'}
          </p>
          <button
            onClick={onStartCamera}
            className="mt-4 rounded-md bg-[#2563EB] px-3 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
            disabled={isLoadingCamera}
          >
            {isLoadingCamera ? 'Starting...' : 'Turn On Camera'}
          </button>
        </div>
      ) : null}

      <div className="pointer-events-none absolute inset-0 bg-black/10" />
      <div className="pointer-events-none absolute inset-0">
        <span className="absolute left-0 top-0 h-8 w-8 rounded-tl-lg border-l-4 border-t-4 border-[#2DD36F]" />
        <span className="absolute right-0 top-0 h-8 w-8 rounded-tr-lg border-r-4 border-t-4 border-[#2DD36F]" />
        <span className="absolute bottom-0 left-0 h-8 w-8 rounded-bl-lg border-b-4 border-l-4 border-[#2DD36F]" />
        <span className="absolute bottom-0 right-0 h-8 w-8 rounded-br-lg border-b-4 border-r-4 border-[#2DD36F]" />
      </div>
    </div>
  );
}

export default function PaymentPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isLoadingCamera, setIsLoadingCamera] = useState(false);
  
  const [ticketId, setTicketId] = useState('');
  const [ticketIdInput, setTicketIdInput] = useState('');
  const [ticketData, setTicketData] = useState<Ticket | null>(null);
  const [pendingTickets, setPendingTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paid, setPaid] = useState(false);
  const [transaction, setTransaction] = useState<{ id: string; time: string } | null>(null);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  const startCamera = useCallback(async () => {
    setIsLoadingCamera(true);
    setCameraError(null);

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Camera access is not supported in this browser.');
      setIsLoadingCamera(false);
      return;
    }

    try {
      stopCamera();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
    } catch (error) {
      const message = error instanceof DOMException
        ? error.message
        : 'Unable to open camera. Please check browser permissions.';
      setCameraError(message || 'Unable to open camera. Please check browser permissions.');
      setCameraActive(false);
    } finally {
      setIsLoadingCamera(false);
    }
  }, [stopCamera]);

  const fetchPendingTickets = useCallback(async () => {
    try {
      const token = getAuthToken();
      if (!token) return;
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const res = await fetch(`${baseUrl}/api/v1/parking?status_filter=PENDING&limit=10`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (res.status === 401) {
        removeAuthToken();
        window.location.href = '/login';
        return;
      }

      if (res.ok) {
        const data = await res.json();
        setPendingTickets(data.items || []);
      }
    } catch (err) {
      console.error('Failed to fetch pending tickets:', err);
    }
  }, []);

  const handleScanTicket = async (idToScan: string) => {
    if (!idToScan.trim()) return;
    setLoading(true);
    setError(null);
    setTicketData(null);
    setPaid(false);
    setTransaction(null);
    try {
      const token = getAuthToken();
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const res = await fetch(`${baseUrl}/api/v1/parking/${idToScan.trim()}/scan`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (res.status === 401) {
        removeAuthToken();
        window.location.href = '/login';
        return;
      }

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.detail || 'Failed to scan ticket. Check ticket status or ID.');
      }
      const data = await res.json();
      setTicketId(idToScan.trim());
      setTicketData(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An error occurred while scanning.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handlePayTicket = async () => {
    if (!ticketId) return;
    setLoading(true);
    setError(null);
    try {
      const token = getAuthToken();
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const res = await fetch(`${baseUrl}/api/v1/parking/${ticketId}/pay`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (res.status === 401) {
        removeAuthToken();
        window.location.href = '/login';
        return;
      }

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.detail || 'Failed to process payment.');
      }
      const data = await res.json();
      setTicketData(data);
      const txId = `TRX${Math.random().toString(36).slice(2, 9).toUpperCase()}`;
      setTransaction({ id: txId, time: new Date().toLocaleString('id-ID') });
      setPaid(true);
      void fetchPendingTickets();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An error occurred during payment.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const resetScanner = () => {
    setTicketId('');
    setTicketIdInput('');
    setTicketData(null);
    setPaid(false);
    setTransaction(null);
    setError(null);
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void startCamera();
    }, 0);
    void fetchPendingTickets();

    return () => {
      window.clearTimeout(timer);
      stopCamera();
    };
  }, [startCamera, stopCamera, fetchPendingTickets]);

  // Scanner decode QR code using jsQR
  useEffect(() => {
    let active = true;
    let animationFrameId: number;

    // Load jsQR if needed
    if (typeof window !== 'undefined' && !window.jsQR) {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js';
      script.async = true;
      document.body.appendChild(script);
    }

    const scanLoop = () => {
      if (!active) return;

      if (
        cameraActive &&
        videoRef.current &&
        videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA
      ) {
        const video = videoRef.current;
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

          if (window.jsQR) {
            const code = window.jsQR(imageData.data, imageData.width, imageData.height, {
              inversionAttempts: 'dontInvert',
            });

            if (code && code.data) {
              console.log('Successfully scanned QR Code:', code.data);
              stopCamera();
              void handleScanTicket(code.data);
              active = false;
              return;
            }
          }
        }
      }

      animationFrameId = requestAnimationFrame(scanLoop);
    };

    if (cameraActive) {
      animationFrameId = requestAnimationFrame(scanLoop);
    }

    return () => {
      active = false;
      cancelAnimationFrame(animationFrameId);
    };
  }, [cameraActive, stopCamera]);

  const formatTime = (isoString: string) => {
    if (!isoString) return '-';
    try {
      const d = new Date(isoString);
      return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' ' + d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch {
      return isoString;
    }
  };

  const formatDuration = (hours: number | null) => {
    if (hours === null || hours === undefined) return '-';
    const totalMinutes = Math.round(hours * 60);
    const h = Math.floor(totalMinutes / 60);
    const m = totalMinutes % 60;
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  return (
    <section className="mx-auto max-w-8xl px-4 sm:px-6 lg:px-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111827]">Process Payment</h1>
        <p className="mt-2 text-sm text-[#4B5563]">Scan ticket QR code or select a pending ticket to calculate the payment amount due.</p>
      </div>

      <div className="grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,1.25fr)_minmax(360px,0.85fr)]">
        {/* Left column: Scanner and Manual Input */}
        <article className="min-h-[690px] rounded-xl border border-[#303B4A] bg-[#263342] p-6 text-white shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wide">
                <span className={`h-2.5 w-2.5 rounded-full ${cameraActive ? 'bg-[#22C55E]' : 'bg-[#F59E0B]'}`} />
                {cameraActive ? 'Camera Active' : 'Camera Standby'}
              </div>
              <div className="flex gap-2">
                {cameraActive && (
                  <button
                    aria-label="Restart camera"
                    onClick={startCamera}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/15 cursor-pointer"
                  >
                    <RotateCwIcon className="h-5 w-5" />
                  </button>
                )}
                <button
                  onClick={() => {
                    if (cameraActive) {
                      stopCamera();
                    } else {
                      void startCamera();
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold text-white transition-colors cursor-pointer ${
                    cameraActive ? 'bg-red-600 hover:bg-red-700' : 'bg-[#22C55E] hover:bg-[#1f9d4b]'
                  }`}
                >
                  {cameraActive ? (
                    <>
                      <CameraOffIcon className="h-4 w-4" />
                      Turn Off Camera
                    </>
                  ) : (
                    <>
                      <CameraIcon className="h-4 w-4" />
                      Turn On Camera
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center pt-8 pb-4">
              <ScannerFrame
                cameraActive={cameraActive}
                cameraError={cameraError}
                isLoadingCamera={isLoadingCamera}
                onStartCamera={startCamera}
                videoRef={videoRef}
              />
              <p className="mt-4 max-w-xs text-center text-xs leading-5 text-[#D7DDE8]">
                Align the QR code within the frame to automatically scan the ticket.
              </p>
            </div>
          </div>

          {/* Manual input and pending ticket list */}
          <div className="border-t border-white/10 pt-6 space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-white/90 mb-3">Or Enter Ticket ID Manually</h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleScanTicket(ticketIdInput);
                }}
                className="flex gap-3"
              >
                <input
                  type="text"
                  value={ticketIdInput}
                  onChange={(e) => setTicketIdInput(e.target.value)}
                  placeholder="e.g. 5d5a22d3-1c4b-..."
                  className="flex-1 rounded-md border border-white/20 bg-white/5 px-4 py-2 text-sm text-white placeholder-white/40 focus:border-[#2563EB] focus:outline-none focus:ring-1 focus:ring-[#2563EB]"
                />
                <button
                  type="submit"
                  disabled={loading || !ticketIdInput.trim()}
                  className="rounded-md bg-[#2563EB] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:bg-white/10 disabled:text-white/40 animate-pulse"
                >
                  {loading ? 'Scanning...' : 'Scan'}
                </button>
              </form>
            </div>

            {/* Quick Test List */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-white/90">Pending Tickets</h3>
                <button 
                  onClick={fetchPendingTickets} 
                  className="text-xs text-[#2563EB] hover:text-[#1D4ED8] hover:underline"
                >
                  Refresh list
                </button>
              </div>
              {pendingTickets.length > 0 ? (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
                  {pendingTickets.map((ticket) => (
                    <button
                      key={ticket.id}
                      onClick={() => {
                        setTicketIdInput(ticket.id);
                        void handleScanTicket(ticket.id);
                      }}
                      className="flex flex-col items-start rounded-md border border-white/10 bg-white/5 p-2.5 text-left transition hover:bg-white/10"
                    >
                      <span className="text-xs font-bold text-white truncate w-full">ID: {ticket.id.slice(0, 8)}...</span>
                      <span className="text-[10px] text-white/60">Slot: {ticket.slot_parking}</span>
                      <span className="text-[10px] text-white/60 truncate w-full">In: {formatTime(ticket.entry_time)}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-white/40">No pending tickets found. Create one using the Ticket Generator first!</p>
              )}
            </div>
          </div>
        </article>

        {/* Right column: Ticket Invoice Details */}
        <article className="relative overflow-hidden rounded-xl border border-[#E0E4EC] bg-white shadow-sm flex flex-col justify-between">
          <div>
            <span className="absolute -left-3 top-[105px] h-6 w-6 rounded-full border border-[#E0E4EC] bg-[#F4F6F8]" />
            <span className="absolute -right-3 top-[105px] h-6 w-6 rounded-full border border-[#E0E4EC] bg-[#F4F6F8]" />

            <div className="border-b border-dashed border-[#D7DDE8] px-7 py-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-[#6B7280]">Ticket ID</p>
                  <p className="mt-1 text-xl font-bold text-[#111827] truncate max-w-[180px]">
                    {ticketData ? `#${ticketData.id.slice(0, 8)}...` : '#------'}
                  </p>
                </div>
                <span className={
                  `rounded-full px-4 py-1.5 text-xs font-medium ${
                    ticketData?.status === 'PAID' || paid 
                      ? 'border border-green-100 bg-green-50 text-green-700' 
                      : ticketData 
                        ? 'border border-[#F6C968] bg-[#FFF7D6] text-[#A44D00]' 
                        : 'border border-gray-200 bg-gray-50 text-gray-500'
                  }`
                }>
                  {ticketData?.status === 'PAID' || paid ? 'Paid' : ticketData ? 'Pending' : 'Standby'}
                </span>
              </div>
            </div>

            {/* Error alerts */}
            {error && (
              <div className="mx-7 mt-6 rounded-md bg-red-50 p-4 border border-red-200 animate-shake">
                <div className="flex">
                  <div className="shrink-0">
                    <AlertCircleIcon className="h-5 w-5 text-red-400" />
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-red-800">Scan Error</h3>
                    <p className="mt-1 text-xs text-red-700">{error}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Ticket details contain */}
            <div className="px-7 py-8">
              {ticketData ? (
                <div className="space-y-8 animate-fadeIn">
                  <div className="flex items-center justify-between gap-6">
                    <div className="flex items-center gap-4 text-[#4B5563]">
                      <DetailIcon type="slot" />
                      <span className="text-sm">Assigned Slot</span>
                    </div>
                    <p className="text-sm font-semibold text-[#111827]">Slot {ticketData.slot_parking}</p>
                  </div>

                  <div className="flex items-center justify-between gap-6">
                    <div className="flex items-center gap-4 text-[#4B5563]">
                      <DetailIcon type="entry" />
                      <span className="text-sm">Entry Time</span>
                    </div>
                    <p className="text-sm font-medium text-[#111827]">{formatTime(ticketData.entry_time)}</p>
                  </div>

                  <div className="flex items-center justify-between gap-6">
                    <div className="flex items-center gap-4 text-[#4B5563]">
                      <DetailIcon type="clock" />
                      <span className="text-sm">Duration Parking</span>
                    </div>
                    <p className="text-sm font-medium text-[#111827]">
                      {formatDuration(ticketData.duration_parking)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-6">
                    <div className="flex items-center gap-4 text-[#4B5563]">
                      <DetailIcon type="car" />
                      <span className="text-sm">Vehicle Type</span>
                    </div>
                    <p className="text-sm font-medium text-[#111827]">Standard</p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center text-[#6B7280]">
                  <TicketIcon className="h-12 w-12 text-gray-300 mb-4 animate-bounce" />
                  <p className="text-sm font-medium">No ticket scanned yet</p>
                  <p className="mt-1 text-xs text-gray-400 max-w-[200px]">Scan a QR code or enter an ID manually to retrieve details.</p>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Payment Actions */}
          <div className="p-7 border-t border-gray-100 bg-gray-50/50">
            {ticketData && !paid && ticketData.status !== 'PAID' ? (
              <>
                <div className="mb-7">
                  <div className="flex items-end justify-between gap-4">
                    <p className="text-sm text-[#4B5563]">Total Amount</p>
                    <p className="text-3xl font-bold text-[#2563EB]">
                      Rp{(ticketData.price || 0).toLocaleString('id-ID')}
                    </p>
                  </div>
                  <p className="mt-1 text-[11px] text-right text-gray-400">Rate: Rp5.000 / hour (rounded up)</p>
                </div>
                <button
                  onClick={handlePayTicket}
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-3 rounded-md bg-[#2563EB] px-6 py-4 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#1D4ED8] active:scale-[0.98] disabled:bg-gray-300"
                >
                  <CreditCardIcon className="h-5 w-5" />
                  {loading ? 'Processing...' : 'Pay Now'}
                </button>
              </>
            ) : ticketData && (paid || ticketData.status === 'PAID') ? (
              <div className="space-y-4">
                <div className="mb-7">
                  <div className="flex items-end justify-between gap-4 animate-fadeIn">
                    <div>
                      <p className="text-sm font-semibold text-[#10B981]">Payment Successful</p>
                      <p className="text-xs text-gray-500">{transaction?.time || 'Just now'}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-3xl font-bold text-[#10B981]">
                        Rp{(ticketData.price || 0).toLocaleString('id-ID')}
                      </p>
                      <p className="text-xs text-gray-400">Receipt: {transaction?.id || 'TRX-PAID'}</p>
                    </div>
                  </div>
                </div>
                <button
                  onClick={resetScanner}
                  className="w-full px-4 py-3 bg-white border border-[#E0E4EC] text-[#1F2937] font-semibold rounded-lg hover:bg-[#F4F6F8] transition"
                >
                  Scan Next Ticket
                </button>
              </div>
            ) : (
              <button
                disabled
                className="flex w-full items-center justify-center gap-3 rounded-md bg-gray-150 px-6 py-4 text-sm font-semibold text-gray-400 border border-gray-200 cursor-not-allowed"
              >
                Waiting for scan
              </button>
            )}
          </div>
        </article>
      </div>
    </section>
  );
}
