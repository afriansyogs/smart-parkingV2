interface PlaceholderViewProps {
  onStartScanning: () => void;
}

export function PlaceholderView({ onStartScanning }: PlaceholderViewProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Main Placeholder */}
      <div className="lg:col-span-2">
        <div className="bg-white rounded-xl border border-[#E6E8EC] shadow-sm overflow-hidden">
          <div className="aspect-video bg-gradient-to-br from-[#1F2937] to-[#111827] flex items-center justify-center relative">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center z-10">
                <div className="mb-6 flex justify-center">
                  <div className="w-20 h-20 bg-[#374151] rounded-full flex items-center justify-center">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-[#6B7280]">
                      <path d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                    </svg>
                  </div>
                </div>
                <p className="text-white text-lg font-semibold mb-2">Ready to scan</p>
                <p className="text-[#9CA3AF] text-sm">Click the button below to start scanning ticket QR codes</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Status Panel */}
      <div className="space-y-4">
        <div className="bg-white rounded-xl border border-[#E6E8EC] shadow-sm p-5">
          <h3 className="text-sm font-semibold text-[#1F2937] mb-4">System Status</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-2.5 bg-[#F4F6F8] rounded-lg">
              <span className="text-[#6B7280] text-xs font-medium">System Ready</span>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                <span className="text-xs font-semibold text-[#10B981]">Ready</span>
              </div>
            </div>
            <div className="flex items-center justify-between p-2.5 bg-[#F4F6F8] rounded-lg">
              <span className="text-[#6B7280] text-xs font-medium">IoT Connected</span>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                <span className="text-xs font-semibold text-[#10B981]">Connected</span>
              </div>
            </div>
          </div>
        </div>

        <button
          onClick={onStartScanning}
          className="w-full px-4 py-3 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold rounded-lg transition"
        >
          Start Scanning
        </button>
      </div>
    </div>
  );
}
