'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { CameraError, ScanResult, SystemStatus } from '@/types/scanner';
import { ErrorAlert } from './components/ErrorAlert';
import { PlaceholderView } from './components/PlaceholderView';
import { ScanFrame } from './components/ScanFrame';
import { SignalBars } from './components/SignalBars';
import { StatusIndicator } from './components/StatusIndicator';
import { TicketDetails } from './components/TicketDetails';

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

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  return (
    <div className="min-h-screen bg-[#F4F6F8]">
      <header className="bg-white border-b border-[#E6E8EC] px-6 py-5">
        <h1 className="text-2xl font-bold text-[#1F2937]">Pindai Tiket Parkir (Scan Ticket)</h1>
        <p className="text-[#6B7280] text-sm mt-1">
          Pindai kode QR tiket fisik Anda atau kode di aplikasi mobile untuk pembayaran.
        </p>
      </header>

      {cameraError && (
        <ErrorAlert
          type={cameraError.type}
          message={cameraError.message}
          onDismiss={() => setCameraError(null)}
        />
      )}

      <main className="max-w-7xl mx-auto px-6 py-6 grid grid-cols-3 gap-5">
        <div className="col-span-2 bg-white rounded-xl border border-[#E6E8EC] shadow-sm p-5">
          <h2 className="text-base font-semibold text-[#1F2937] mb-4">Area Pemindaian Kamera</h2>

          <div className="relative bg-black rounded-lg overflow-hidden aspect-video border-2 border-[#2563EB]">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
                cameraActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
            />

            {!cameraActive && <PlaceholderView />}

            {cameraActive && (
              <>
                <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black/70 to-transparent p-3 flex justify-between items-center z-10">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#06B6D4] animate-pulse" />
                    <span className="text-white text-xs font-bold tracking-widest">LIVE</span>
                  </div>
                  <SignalBars strength={signalStrength} />
                </div>

                <ScanFrame scanProgress={scanProgress} isScanning={isScanning} />

                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-3 text-center z-10">
                  <p className="text-white text-xs font-semibold">
                    {isScanning ? `Memproses... ${Math.round(scanProgress)}%` : 'Posisikan tiket di dalam frame'}
                  </p>
                </div>
              </>
            )}
          </div>

          <canvas ref={canvasRef} className="hidden" />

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

        <div className="col-span-1 space-y-5">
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

          {scanResult?.data ? (
            <TicketDetails data={scanResult.data} onReset={resetScan} />
          ) : (
            <div className="bg-[#EFF6FF] rounded-xl border-2 border-dashed border-blue-200 p-5 text-center">
              <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-[#2563EB]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-[#1F2937] font-semibold text-sm">Detail Tiket Terdeteksi</p>
              <p className="text-[#6B7280] text-xs mt-1">Arahkan tiket ke kamera untuk memulai pemindaian</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
