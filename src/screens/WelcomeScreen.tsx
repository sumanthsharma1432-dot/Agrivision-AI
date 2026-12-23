import { Sprout, ScanLine, ArrowRight } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export function WelcomeScreen() {
  const { navigate } = useApp();

  return (
    <div className="screen-container flex flex-col">
      {/* Hero section */}
      <div className="relative h-[42vh] min-h-[280px] bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800 overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-10 right-8 w-32 h-32 rounded-full bg-white/20 blur-2xl" />
          <div className="absolute bottom-0 left-0 w-40 h-40 rounded-full bg-primary-400/30 blur-3xl" />
        </div>
        <div className="relative h-full flex flex-col items-center justify-center px-6 text-center">
          <div className="w-20 h-20 rounded-3xl bg-white/15 backdrop-blur-sm flex items-center justify-center mb-4 border border-white/20">
            <Sprout className="w-10 h-10 text-white" strokeWidth={2} />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">AgriVision AI</h1>
          <p className="text-primary-100 text-sm leading-relaxed max-w-xs">
            Scan your crops, detect diseases early, and get expert treatment guidance.
          </p>
        </div>
      </div>

      {/* Demo entry */}
      <div className="flex-1 px-6 pt-10 pb-8 -mt-6 bg-neutral-50 rounded-t-3xl">
        <h2 className="text-xl font-bold text-neutral-900 mb-1">Try It Now</h2>
        <p className="text-sm text-neutral-500 mb-8">
          No sign-up needed. Scan a crop photo and get instant disease information.
        </p>

        <button
          onClick={() => navigate('home')}
          className="btn-primary w-full flex items-center justify-center gap-2"
        >
          <ScanLine className="w-5 h-5" />
          Start Scanning
          <ArrowRight className="w-5 h-5" />
        </button>

        <p className="text-center text-xs text-neutral-400 mt-8">
          Demo mode — scans are not saved to an account.
        </p>
      </div>
    </div>
  );
}
