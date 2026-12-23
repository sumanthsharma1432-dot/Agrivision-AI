import { Sprout, ScanLine, History, Leaf } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { BottomNav } from '@/components/ui/BottomNav';

export function HomeScreen() {
  const { navigate } = useApp();

  return (
    <div className="screen-container pb-24">
      <div className="bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800 px-6 pt-14 pb-10">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center border border-white/20">
            <Sprout className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">AgriVision AI</h1>
            <p className="text-primary-100 text-xs">Demo mode — no sign-in needed</p>
          </div>
        </div>
        <h2 className="text-2xl font-bold text-white leading-tight">
          Scan your crop,<br />detect disease early.
        </h2>
      </div>

      <div className="px-5 -mt-6 space-y-4">
        <button
          onClick={() => navigate('scan')}
          className="w-full card flex items-center gap-4 text-left active:scale-[0.98] transition-transform border-2 border-primary-200"
        >
          <div className="w-12 h-12 rounded-2xl bg-primary-100 flex items-center justify-center shrink-0">
            <ScanLine className="w-6 h-6 text-primary-600" />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-neutral-900">Scan a Crop</p>
            <p className="text-xs text-neutral-500 mt-0.5">
              Take a photo or upload one — get disease info instantly
            </p>
          </div>
        </button>

        <button
          onClick={() => navigate('history')}
          className="w-full card flex items-center gap-4 text-left active:scale-[0.98] transition-transform"
        >
          <div className="w-12 h-12 rounded-2xl bg-neutral-100 flex items-center justify-center shrink-0">
            <History className="w-6 h-6 text-neutral-600" />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-neutral-900">Scan History</p>
            <p className="text-xs text-neutral-500 mt-0.5">View your previous scans</p>
          </div>
        </button>

        <div className="card bg-primary-50 border-primary-200 flex items-start gap-3">
          <Leaf className="w-5 h-5 text-primary-600 shrink-0 mt-0.5" />
          <p className="text-xs text-primary-700 leading-relaxed">
            AI suggestion, not a guaranteed diagnosis. Confirm with a local
            agriculture officer for serious cases.
          </p>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
