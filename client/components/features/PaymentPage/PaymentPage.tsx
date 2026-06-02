'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';

const PAYMENT_DETAILS = [
  { label: 'Entry Time', value: '14:30 PM', icon: 'entry' },
  { label: 'Duration', value: '2h 15m', icon: 'clock' },
  { label: 'Vehicle Type', value: 'Standard', icon: 'car' },
] as const;

function DetailIcon({ type }: { type: (typeof PAYMENT_DETAILS)[number]['icon'] }) {
  if (type === 'clock') {
    return (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="9" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 7v5l3 2" />
      </svg>
    );
  }

  if (type === 'car') {
    return (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13h14l-1.5-4.5A3 3 0 0 0 14.7 6H9.3a3 3 0 0 0-2.8 2.5L5 13Z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13v4h2v-2h10v2h2v-4M8 13h.01M16 13h.01" />
      </svg>
    );
  }

  return (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M13 5h6v6M19 5l-8 8M5 8v11h11" />
    </svg>
  );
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
    <div className="relative h-[330px] w-[330px] max-w-full overflow-hidden rounded-md border-2 border-dashed border-[#D7DDE8] bg-[#101923]">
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
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#101923] px-8 text-center">
          <div className="mb-5 rounded-full bg-white/10 p-5">
            <svg className="h-12 w-12 text-white/45" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path d="M4 4h5v5H4V4ZM15 4h5v5h-5V4ZM4 15h5v5H4v-5Z" />
              <path d="M15 15h2v2h-2v-2ZM18 18h2v2h-2v-2ZM12 18h3v2h-3v-2ZM12 12h2v2h-2v-2Z" />
            </svg>
          </div>
          <p className="text-sm font-medium text-white">{isLoadingCamera ? 'Opening camera...' : 'Camera preview is waiting'}</p>
          <p className="mt-2 text-xs leading-5 text-white/60">
            {cameraError ?? 'Allow camera access to show your live camera feed here.'}
          </p>
          <button
            onClick={onStartCamera}
            className="mt-5 rounded-md bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
            disabled={isLoadingCamera}
          >
            {isLoadingCamera ? 'Starting...' : 'Activate Camera'}
          </button>
        </div>
      ) : null}

      <div className="pointer-events-none absolute inset-0 bg-black/10" />
      <div className="pointer-events-none absolute inset-0">
        <span className="absolute left-0 top-0 h-9 w-9 rounded-tl-lg border-l-4 border-t-4 border-[#2DD36F]" />
        <span className="absolute right-0 top-0 h-9 w-9 rounded-tr-lg border-r-4 border-t-4 border-[#2DD36F]" />
        <span className="absolute bottom-0 left-0 h-9 w-9 rounded-bl-lg border-b-4 border-l-4 border-[#2DD36F]" />
        <span className="absolute bottom-0 right-0 h-9 w-9 rounded-br-lg border-b-4 border-r-4 border-[#2DD36F]" />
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

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void startCamera();
    }, 0);

    return () => {
      window.clearTimeout(timer);
      stopCamera();
    };
  }, [startCamera, stopCamera]);

  return (
    <section className="mx-auto max-w-8xl px-4 sm:px-6 lg:px-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111827]">Process Payment</h1>
        <p className="mt-2 text-sm text-[#4B5563]">Scan ticket QR code to retrieve parking details.</p>
      </div>

      <div className="grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,1.25fr)_minmax(360px,0.85fr)]">
        <article className="min-h-[690px] rounded-xl border border-[#303B4A] bg-[#263342] p-6 text-white shadow-sm">
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wide">
              <span className={`h-2.5 w-2.5 rounded-full ${cameraActive ? 'bg-[#22C55E]' : 'bg-[#F59E0B]'}`} />
              {cameraActive ? 'Camera Active' : 'Camera Standby'}
            </div>
            <button
              aria-label="Restart camera"
              onClick={startCamera}
              className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/15"
            >
              <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} viewBox="0 0 24 24">
                <path d="M9 7h6l2 3h2a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h2l2-3Z" />
                <path d="M9 14a3 3 0 1 0 6 0 3 3 0 0 0-6 0ZM17 4l2 2-2 2M19 6h-5" />
              </svg>
            </button>
          </div>

          <div className="flex h-[520px] flex-col items-center justify-center">
            <ScannerFrame
              cameraActive={cameraActive}
              cameraError={cameraError}
              isLoadingCamera={isLoadingCamera}
              onStartCamera={startCamera}
              videoRef={videoRef}
            />
            <p className="mt-8 max-w-xs text-center text-base leading-7 text-[#D7DDE8]">
              Align the QR code within the frame to automatically scan the ticket.
            </p>
          </div>
        </article>

        <article className="relative overflow-hidden rounded-xl border border-[#E0E4EC] bg-white shadow-sm">
          <span className="absolute -left-3 top-[105px] h-6 w-6 rounded-full border border-[#E0E4EC] bg-[#F4F6F8]" />
          <span className="absolute -right-3 top-[105px] h-6 w-6 rounded-full border border-[#E0E4EC] bg-[#F4F6F8]" />

          <div className="border-b border-dashed border-[#D7DDE8] px-7 py-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-[#6B7280]">Ticket ID</p>
                <p className="mt-1 text-xl font-bold text-[#111827]">#A102</p>
              </div>
              <span className={
                `rounded-full px-4 py-1.5 text-xs font-medium ${paid ? 'border border-green-100 bg-green-50 text-green-700' : 'border border-[#F6C968] bg-[#FFF7D6] text-[#A44D00]'}`
              }>
                {paid ? 'Paid' : 'Pending'}
              </span>
            </div>
          </div>

          <div className="flex min-h-[470px] flex-col justify-between px-7 py-8">
            <div className="space-y-10">
              {PAYMENT_DETAILS.map((item) => (
                <div key={item.label} className="flex items-center justify-between gap-6">
                  <div className="flex items-center gap-4 text-[#4B5563]">
                    <DetailIcon type={item.icon} />
                    <span className="text-sm">{item.label}</span>
                  </div>
                  <p className="text-sm font-medium text-[#111827]">{item.value}</p>
                </div>
              ))}
            </div>

            <div>
              {!paid ? (
                <>
                  <div className="mb-7 border-t border-[#E0E4EC] pt-7">
                    <div className="flex items-end justify-between gap-4">
                      <p className="text-sm text-[#4B5563]">Total Amount</p>
                      <p className="text-3xl font-bold text-[#2563EB]">Rp11.250</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      const id = `TRX${Math.random().toString(36).slice(2, 9).toUpperCase()}`;
                      setTransaction({ id, time: new Date().toLocaleString('id-ID') });
                      setPaid(true);
                    }}
                    className="flex w-full items-center justify-center gap-3 rounded-md bg-[#2563EB] px-6 py-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1D4ED8]"
                  >
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} viewBox="0 0 24 24">
                      <rect x="3" y="6" width="18" height="12" rx="2" />
                      <path d="M3 10h18M7 14h4" />
                    </svg>
                    Pay Now
                  </button>
                </>
              ) : (
                <div className="space-y-4">
                  <div className="mb-7 border-t border-[#E0E4EC] pt-7">
                    <div className="flex items-end justify-between gap-4">
                      <div>
                        <p className="text-sm text-[#4B5563]">Payment Successful</p>
                        <p className="text-xs text-[#4B5563]">{transaction?.time}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-3xl font-bold text-[#10B981]">Rp11.250</p>
                        <p className="text-xs text-[#6B7280]">Receipt: {transaction?.id}</p>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      // Reset to allow another payment or re-scan
                      setPaid(false);
                      setTransaction(null);
                    }}
                    className="w-full px-4 py-3 bg-white border border-[#E0E4EC] text-[#1F2937] font-semibold rounded-lg hover:bg-[#F4F6F8] transition"
                  >
                    Done
                  </button>
                </div>
              )}
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
