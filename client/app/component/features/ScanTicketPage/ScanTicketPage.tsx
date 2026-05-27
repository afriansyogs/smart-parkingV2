'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';

// ─── Types ────────────────────────────────────────────────────────────────────

interface TicketData {
  ticketNumber: string;
  vehicleId: string;
  entryTime: string;
  duration: number;
  location: string;
  totalFee: number;
  paymentStatus: 'pending' | 'paid' | 'unpaid';
}

interface ScanResult {
  success: boolean;
  data?: TicketData;
  error?: string;
}

interface CameraError {
  type: 'permission' | 'notSupported' | 'unknown';
  message: string;
}

interface SystemStatus {
  online: boolean;
  iotConnected: boolean;
  ticketDetected: boolean;
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function ScanTicketPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<CameraError | null>(null);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [signalStrength, setSignalStrength] = useState(85);
  const [scanProgress, setScanProgress] = useState(0);
  const [systemStatus, setSystemStatus] = useState<SystemStatus>({
    online: true,
    iotConnected: true,
    ticketDetected: false,
  });

  const hasCameraSupport =
    typeof navigator !== 'undefined' &&
    !!navigator.mediaDevices?.getUserMedia;

  // ── Camera ─────────────────────────────────────────────────────────────────

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
    setSystemStatus((prev) => ({ ...prev, ticketDetected: false }));
  }, []);

  const initializeCamera = async () => {
    setCameraError(null);

    if (!hasCameraSupport) {
      setCameraError({
        type: 'notSupported',
        message: 'Kamera tidak didukung di browser Anda. Silakan gunakan browser modern.',
      });
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        // Penting: tunggu metadata dimuat sebelum play
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play().catch(() => {});
        };
      }

      setCameraActive(true);
      setSystemStatus((prev) => ({ ...prev, ticketDetected: false }));
    } catch (error) {
      if (error instanceof DOMException) {
        if (error.name === 'NotAllowedError') {
          setCameraError({
            type: 'permission',
            message: 'Izin akses kamera ditolak. Harap aktifkan akses kamera di pengaturan browser.',
          });
        } else if (error.name === 'NotFoundError') {
          setCameraError({
            type: 'notSupported',
            message: 'Kamera tidak ditemukan pada perangkat Anda.',
          });
        } else {
          setCameraError({
            type: 'unknown',
            message: `Gagal mengakses kamera: ${error.message}`,
          });
        }
      } else {
        setCameraError({
          type: 'unknown',
          message: 'Gagal mengakses kamera. Silakan coba lagi.',
        });
      }
      setCameraActive(false);
    }
  };

  // ── Scan ───────────────────────────────────────────────────────────────────

  const captureFrame = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    canvasRef.current.width = videoRef.current.videoWidth;
    canvasRef.current.height = videoRef.current.videoHeight;
    ctx.drawImage(videoRef.current, 0, 0);
    processTicketImage();
  };

  const processTicketImage = () => {
    setIsScanning(true);
    setScanProgress(0);
    setSystemStatus((prev) => ({ ...prev, ticketDetected: true }));

    const progressInterval = setInterval(() => {
      setScanProgress((prev) => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return prev;
        }
        return Math.min(prev + Math.random() * 30, 90);
      });
    }, 200);

    setTimeout(() => {
      clearInterval(progressInterval);
      setScanProgress(100);

      const mockResult: ScanResult = {
        success: true,
        data: {
          ticketNumber: `IoT-P${Date.now().toString().slice(-6)}`,
          vehicleId: 'BH 1234 AB',
          entryTime: '11:30 AM, 31 Juli 2024',
          duration: 195,
          location: 'Level 2 - B04',
          totalFee: 45000,
          paymentStatus: 'pending',
        },
      };

      setScanResult(mockResult);
      setIsScanning(false);
    }, 2000);
  };

  const resetScan = () => {
    setScanResult(null);
    setCameraError(null);
    setScanProgress(0);
    setSystemStatus((prev) => ({ ...prev, ticketDetected: false }));
  };

  // ── Signal simulation ──────────────────────────────────────────────────────

  useEffect(() => {
    if (!cameraActive) return;

    const interval = setInterval(() => {
      setSignalStrength((prev) => {
        const next = prev + (Math.random() - 0.5) * 10;
        return Math.max(60, Math.min(100, next));
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [cameraActive]);

  // ── Cleanup ────────────────────────────────────────────────────────────────

  useEffect(() => {
    return () => { stopCamera(); };
  }, [stopCamera]);

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-[#F4F6F8]">
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <header className="bg-white border-b border-[#E6E8EC] px-6 py-5">
        <h1 className="text-2xl font-bold text-[#1F2937]">
          Pindai Tiket Parkir (Scan Ticket)
        </h1>
        <p className="text-[#6B7280] text-sm mt-1">
          Pindai kode QR tiket fisik Anda atau kode di aplikasi mobile untuk pembayaran.
        </p>
      </header>

      {/* ── Error Banner ────────────────────────────────────────────────────── */}
      {cameraError && (
        <ErrorAlert
          type={cameraError.type}
          message={cameraError.message}
          onDismiss={() => setCameraError(null)}
        />
      )}

      {/* ── Main Grid ──────────────────────────────────────────────────────── */}
      <main className="max-w-7xl mx-auto px-6 py-6 grid grid-cols-3 gap-5">

        {/* Left — Camera (2/3) */}
        <div className="col-span-2 bg-white rounded-xl border border-[#E6E8EC] shadow-sm p-5">
          <h2 className="text-base font-semibold text-[#1F2937] mb-4">
            Area Pemindaian Kamera
          </h2>

          {/* Camera Viewport */}
          <div className="relative bg-black rounded-lg overflow-hidden aspect-video border-2 border-[#2563EB]">
            {/* Hidden video element — always mounted so srcObject assignment works */}
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
                cameraActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
            />

            {/* Placeholder when camera is off */}
            {!cameraActive && (
              <PlaceholderView />
            )}

            {/* Live overlay (shown only when camera is on) */}
            {cameraActive && (
              <>
                {/* Top bar */}
                <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black/70 to-transparent p-3 flex justify-between items-center z-10">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#06B6D4] animate-pulse" />
                    <span className="text-white text-xs font-bold tracking-widest">LIVE</span>
                  </div>
                  <SignalBars strength={signalStrength} />
                </div>

                {/* Scan frame */}
                <ScanFrame scanProgress={scanProgress} isScanning={isScanning} />

                {/* Bottom bar */}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-3 text-center z-10">
                  <p className="text-white text-xs font-semibold">
                    {isScanning
                      ? `Memproses... ${Math.round(scanProgress)}%`
                      : 'Posisikan tiket di dalam frame'}
                  </p>
                </div>
              </>
            )}
          </div>

          <canvas ref={canvasRef} className="hidden" />

          {/* Buttons */}
          <div className="flex gap-3 mt-4">
            {!cameraActive ? (
              <>
                <button
                  onClick={initializeCamera}
                  className="flex-1 bg-[#2563EB] text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-[#1D4ED8] transition-colors"
                >
                  Gunakan Kamera Utama
                </button>
                <button className="flex-1 bg-white border border-[#E6E8EC] text-[#1F2937] px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-[#F4F6F8] transition-colors">
                  Masukkan Kode Manual
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={captureFrame}
                  disabled={isScanning}
                  className="flex-1 bg-[#2563EB] text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-[#1D4ED8] transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isScanning ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                      Memindai...
                    </>
                  ) : (
                    'Pindai Tiket'
                  )}
                </button>
                <button
                  onClick={stopCamera}
                  className="px-5 py-2.5 bg-white border border-[#E6E8EC] text-[#1F2937] rounded-lg text-sm font-semibold hover:bg-[#F4F6F8] transition-colors"
                >
                  Batal
                </button>
              </>
            )}
          </div>
        </div>

        {/* Right — Status + Ticket (1/3) */}
        <div className="col-span-1 space-y-5">

          {/* System Status */}
          <div className="bg-white rounded-xl border border-[#E6E8EC] shadow-sm p-5">
            <h3 className="text-base font-semibold text-[#1F2937] mb-3">Status Sistem</h3>
            <div className="space-y-2">
              <StatusIndicator label="Sistem Online" status={systemStatus.online} variant="green" />
              <StatusIndicator label="Koneksi IoT" status={systemStatus.iotConnected} variant="green" />
              <StatusIndicator
                label="Deteksi Tiket"
                status={systemStatus.ticketDetected}
                variant={systemStatus.ticketDetected ? 'cyan' : 'gray'}
                activeLabel={systemStatus.ticketDetected ? 'Siap' : 'Tidak Aktif'}
              />
            </div>
          </div>

          {/* Ticket Details */}
          {scanResult?.data ? (
            <TicketDetails
              data={scanResult.data}
              onReset={resetScan}
            />
          ) : (
            <div className="bg-[#EFF6FF] rounded-xl border-2 border-dashed border-blue-200 p-5 text-center">
              <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-[#2563EB]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-[#1F2937] font-semibold text-sm">Detail Tiket Terdeteksi</p>
              <p className="text-[#6B7280] text-xs mt-1">
                Arahkan tiket ke kamera untuk memulai pemindaian
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

const PlaceholderView: React.FC = () => (
  <div className="absolute inset-0 bg-gradient-to-br from-gray-100 to-gray-50 flex flex-col items-center justify-center gap-3">
    {/* Fake parking lot silhouettes */}
    <div className="absolute top-8 left-8 w-24 h-28 bg-gray-300/40 rounded-md" />
    <div className="absolute top-12 right-10 w-20 h-24 bg-gray-300/30 rounded-md" />
    <div className="absolute bottom-8 left-1/4 w-32 h-20 bg-gray-200/50 rounded-md" />

    {/* QR mock card */}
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

interface SignalBarsProps { strength: number; }
const SignalBars: React.FC<SignalBarsProps> = ({ strength }) => {
  const level = Math.floor(strength / 25);
  return (
    <div className="flex items-center gap-1 bg-black/50 px-2.5 py-1 rounded-full">
      {[4, 8, 12, 16].map((h, i) => (
        <div
          key={i}
          className="w-1 rounded-sm transition-all"
          style={{
            height: h,
            background: i < level ? '#06B6D4' : 'rgba(255,255,255,0.2)',
          }}
        />
      ))}
      <span className="text-white text-[10px] font-bold ml-1">
        {Math.round(strength)}%
      </span>
    </div>
  );
};

interface ScanFrameProps { scanProgress: number; isScanning: boolean; }
const ScanFrame: React.FC<ScanFrameProps> = ({ scanProgress, isScanning }) => (
  <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
    <div className="relative w-56 h-56">
      {/* Glow */}
      <div className="absolute inset-0 bg-[#06B6D4]/10 rounded-2xl blur-lg animate-pulse" />

      {/* Border */}
      <div className="relative w-full h-full border-2 border-[#06B6D4]/40 rounded-2xl overflow-hidden">
        {/* Scan line */}
        {isScanning && (
          <div
            className="absolute left-2 right-2 h-0.5 bg-gradient-to-r from-transparent via-[#06B6D4] to-transparent transition-all"
            style={{ top: `${scanProgress}%` }}
          />
        )}
      </div>

      {/* Corners */}
      {(['tl', 'tr', 'bl', 'br'] as const).map((pos) => (
        <div
          key={pos}
          className="absolute w-6 h-6"
          style={{
            top: pos.startsWith('t') ? -1 : 'auto',
            bottom: pos.startsWith('b') ? -1 : 'auto',
            left: pos.endsWith('l') ? -1 : 'auto',
            right: pos.endsWith('r') ? -1 : 'auto',
            borderTop: pos.startsWith('t') ? '3px solid #06B6D4' : 'none',
            borderBottom: pos.startsWith('b') ? '3px solid #06B6D4' : 'none',
            borderLeft: pos.endsWith('l') ? '3px solid #06B6D4' : 'none',
            borderRight: pos.endsWith('r') ? '3px solid #06B6D4' : 'none',
            borderRadius:
              pos === 'tl' ? '8px 0 0 0' :
              pos === 'tr' ? '0 8px 0 0' :
              pos === 'bl' ? '0 0 0 8px' : '0 0 8px 0',
          }}
        />
      ))}
    </div>
  </div>
);

interface StatusIndicatorProps {
  label: string;
  status: boolean;
  variant?: 'green' | 'cyan' | 'gray';
  activeLabel?: string;
}
const StatusIndicator: React.FC<StatusIndicatorProps> = ({
  label,
  status,
  variant = 'green',
  activeLabel,
}) => {
  const dotColor =
    variant === 'cyan' ? 'bg-[#06B6D4]' :
    variant === 'gray' ? 'bg-gray-400' :
    status ? 'bg-[#22C55E]' : 'bg-[#EF4444]';

  const textColor =
    variant === 'cyan' ? 'text-[#06B6D4]' :
    variant === 'gray' ? 'text-gray-400' :
    status ? 'text-[#22C55E]' : 'text-[#EF4444]';

  const displayLabel = activeLabel ?? (status ? 'Terhubung' : 'Terputus');

  return (
    <div className="flex items-center justify-between p-2.5 bg-[#F4F6F8] rounded-lg">
      <span className="text-[#6B7280] text-xs font-medium">{label}</span>
      <div className={`flex items-center gap-1.5 text-xs font-semibold ${textColor}`}>
        <span className={`w-2 h-2 rounded-full ${dotColor} ${status ? 'animate-pulse' : ''}`} />
        {displayLabel}
      </div>
    </div>
  );
};

interface TicketDetailsProps {
  data: TicketData;
  onReset: () => void;
}
const TicketDetails: React.FC<TicketDetailsProps> = ({ data, onReset }) => (
  <div className="bg-white rounded-xl border border-[#E6E8EC] shadow-sm p-5">
    <h3 className="text-base font-semibold text-[#1F2937] mb-4 pb-3 border-b border-[#E6E8EC]">
      Detail Tiket Terdeteksi
    </h3>

    <div className="space-y-0">
      {[
        { label: 'No Tiket', value: data.ticketNumber },
        { label: 'Waktu Masuk', value: data.entryTime },
        { label: 'Durasi', value: `${Math.floor(data.duration / 60)} Jam ${data.duration % 60} Menit` },
        { label: 'Lokasi', value: data.location },
      ].map(({ label, value }) => (
        <div key={label} className="flex justify-between items-center py-2.5 border-b border-[#F4F6F8]">
          <span className="text-[#6B7280] text-xs">{label}</span>
          <span className="text-[#1F2937] text-xs font-semibold">{value}</span>
        </div>
      ))}
    </div>

    <div className="flex justify-between items-center pt-3 pb-1 border-t border-[#E6E8EC] mt-1">
      <span className="text-[#6B7280] text-sm font-medium">Total Tagihan</span>
      <span className="text-[#1F2937] text-xl font-bold">
        Rp {data.totalFee.toLocaleString('id-ID')}
      </span>
    </div>

    <div className="flex items-center gap-2 py-2 mb-4">
      <span className="text-[#6B7280] text-xs">Status Pembayaran</span>
      <span
        className={`text-xs font-bold px-2 py-0.5 rounded-full ${
          data.paymentStatus === 'paid'
            ? 'bg-emerald-50 text-[#10B981]'
            : 'bg-amber-50 text-[#F59E0B]'
        }`}
      >
        {data.paymentStatus === 'paid' ? 'Lunas' : 'Menunggu Pembayaran'}
      </span>
    </div>

    <div className="flex flex-col gap-2">
      <button className="w-full bg-[#2563EB] text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-[#1D4ED8] transition-colors">
        Konfirmasi & Bayar
      </button>
      <button
        onClick={onReset}
        className="w-full bg-white border border-[#E6E8EC] text-[#1F2937] py-2.5 rounded-lg text-sm font-semibold hover:bg-[#F4F6F8] transition-colors"
      >
        Batal / Pindai Ulang
      </button>
    </div>
  </div>
);

interface ErrorAlertProps {
  type: 'permission' | 'notSupported' | 'unknown';
  message: string;
  onDismiss: () => void;
}
const ErrorAlert: React.FC<ErrorAlertProps> = ({ type, message, onDismiss }) => {
  const isRed = type === 'notSupported';
  return (
    <div className="max-w-7xl mx-auto px-6 pt-4">
      <div className={`flex gap-3 p-4 rounded-xl border ${
        isRed
          ? 'bg-red-50 border-[#EF4444]'
          : 'bg-amber-50 border-[#F59E0B]'
      }`}>
        <svg className={`w-5 h-5 flex-shrink-0 ${isRed ? 'text-[#EF4444]' : 'text-[#F59E0B]'}`}
          fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
            clipRule="evenodd" />
        </svg>
        <div className="flex-1">
          <p className="font-semibold text-[#1F2937] text-sm mb-0.5">Terjadi Kesalahan</p>
          <p className="text-[#6B7280] text-sm">{message}</p>
        </div>
        <button onClick={onDismiss} className="text-[#6B7280] hover:text-[#1F2937]">
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd"
              d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
              clipRule="evenodd" />
          </svg>
        </button>
      </div>
    </div>
  );
};