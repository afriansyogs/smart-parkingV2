'use client';

import React from 'react';
import { RotateCw, Camera, Cpu } from 'lucide-react';

interface ComvisCameraFrameProps {
  isCameraOnline: boolean;
  cameraKey: number;
  onRetryCamera: () => void;
  onStreamLoad: () => void;
  onStreamError: () => void;
}

export default function ComvisCameraFrame({
  isCameraOnline,
  cameraKey,
  onRetryCamera,
  onStreamLoad,
  onStreamError
}: ComvisCameraFrameProps) {
  return (
    <div className="rounded-lg border border-[#E6E8EC] bg-gray-900 p-5 shadow-sm flex flex-col gap-4">
      <div className="flex items-center justify-between pb-3 border-b border-[#E6E8EC]">
        <div>
          <div className='flex items-center gap-2'>
            <Cpu className="h-5 w-5 text-white" />
            <h3 className="font-bold text-white text-base">AI Cam</h3>
          </div>
            <p className="text-xs text-[#8ca4d4]">Stream: Cam-02</p>
        </div>
        <div className="flex items-center gap-2">
          {isCameraOnline ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] border border-[#2563EB]/10 px-3 py-1 text-xs font-semibold text-[#2563EB]">
              <span className="h-2 w-2 rounded-full bg-[#22C55E]" />
              LIVE
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 border border-red-200 px-3 py-1 text-xs font-semibold text-[#EF4444]">
              <span className="h-2 w-2 rounded-full bg-[#EF4444]" />
              OFFLINE
            </span>
          )}
        </div>
      </div>

      {/* Video Viewport */}
      <div className="relative aspect-[4/3] bg-[#F4F6F8] rounded-lg border border-[#E6E8EC] overflow-hidden flex items-center justify-center">
        <img
          src={`http://localhost:8001/video_feed?key=${cameraKey}`}
          alt="Comvis AI Camera Stream"
          onLoad={onStreamLoad}
          onError={onStreamError}
          className={`w-full h-full object-contain ${isCameraOnline ? 'block' : 'hidden'}`}
        />
        {!isCameraOnline && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center select-none bg-[#F4F6F8]">
            <div className="h-12 w-12 rounded-full bg-white flex items-center justify-center text-[#9CA3AF] shadow-sm mb-4 border border-[#E6E8EC]">
              <Camera className="h-5 w-5" />
            </div>

            <h4 className="text-sm font-bold text-[#1F2937]">Camera Stream Offline</h4>
            <p className="mt-1 text-xs text-[#6B7280] max-w-xs leading-relaxed">
              The camera feed is currently not active. Please start the local detection backend:
            </p>
            
            <code className="mt-3 px-2.5 py-1 bg-white rounded border border-[#E6E8EC] text-[10px] font-mono text-[#2563EB]">
              python main.py
            </code>

            <button
              onClick={onRetryCamera}
              className="mt-5 inline-flex items-center gap-2 rounded-md bg-[#2563EB] hover:bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-all active:scale-[0.98] cursor-pointer"
            >
              <RotateCw className="h-3 w-3" />
              Reconnect Camera
            </button>
          </div>
        )}
      </div>
      <div className="flex items-center justify-between text-xs text-white pt-1">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="font-semibold text-white">Confidence:</span> 70%
          </span>
        </div>
        {isCameraOnline && (
          <button
            onClick={onRetryCamera}
            title="Reload Video Stream"
            className="flex items-center gap-1 text-[#ccdcff] hover:text-[#7c9fff] font-semibold transition-colors cursor-pointer"
          >
            <RotateCw className="h-3 w-3" />
            Reload Feed
          </button>
        )}
      </div>

    </div>
  );
}
