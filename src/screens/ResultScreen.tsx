import { Leaf, ChevronLeft, ShieldCheck, Sprout, Bug, Droplets } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { BottomNav } from '@/components/ui/BottomNav';

function surenessLabel(score: number): { text: string; color: string } {
  if (score <= 3) return { text: 'Not sure', color: 'bg-danger-500' };
  if (score <= 6) return { text: 'Okay but not fully sure', color: 'bg-warning-500' };
  if (score <= 8) return { text: 'Good confidence', color: 'bg-primary-500' };
  return { text: 'Completely sure', color: 'bg-success-500' };
}

export function ResultScreen() {
  const { goBack, currentDetection: d } = useApp();

  if (!d) {
    return (
      <div className="screen-container pb-24">
        <ScreenHeader title="Result" />
        <div className="px-5 text-center py-16">
          <Leaf className="w-10 h-10 text-neutral-300 mx-auto mb-3" />
          <p className="text-sm text-neutral-500">No scan result yet.</p>
          <button onClick={goBack} className="btn-secondary mt-6">Go Back</button>
        </div>
        <BottomNav />
      </div>
    );
  }

  const s = surenessLabel(d.sureness);

  return (
    <div className="screen-container pb-24">
      <ScreenHeader title="Scan Result" />

      <div className="px-5 space-y-4">
        <div className="rounded-2xl overflow-hidden border border-neutral-200 bg-neutral-100">
          {d.imageUrl && (
            <img src={d.imageUrl} alt="Scanned crop" className="w-full h-56 object-cover" />
          )}
        </div>

        <div className="card">
          <div className="flex items-center gap-2 mb-3">
            <Bug className="w-5 h-5 text-primary-600" />
            <h2 className="font-bold text-neutral-900 text-lg">{d.disease}</h2>
          </div>

          <div className="flex flex-wrap gap-2 mb-3">
            <span className="px-3 py-1 rounded-full bg-primary-50 text-primary-700 text-xs font-medium flex items-center gap-1">
              <Sprout className="w-3 h-3" /> {d.crop}
            </span>
            {d.cropType && (
              <span className="px-3 py-1 rounded-full bg-neutral-100 text-neutral-700 text-xs font-medium">
                {d.cropType}
              </span>
            )}
            <span className="px-3 py-1 rounded-full bg-neutral-100 text-neutral-700 text-xs font-medium">
              {d.confidence}% visual match
            </span>
          </div>

          {d.description && (
            <p className="text-sm text-neutral-600 leading-relaxed">{d.description}</p>
          )}
        </div>

        {/* Sureness meter */}
        <div className="card">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-neutral-500" />
              <span className="text-xs font-semibold text-neutral-700 uppercase tracking-wide">
                How sure is the AI
              </span>
            </div>
            <span className="text-sm font-bold text-neutral-900">{d.sureness}/10</span>
          </div>
          <div className="flex gap-1">
            {Array.from({ length: 10 }, (_, i) => (
              <div
                key={i}
                className={`h-2 flex-1 rounded-full ${i < d.sureness ? s.color : 'bg-neutral-200'}`}
              />
            ))}
          </div>
          <p className="text-xs text-neutral-500 mt-2">{s.text}</p>
        </div>

        {d.symptoms.length > 0 && (
          <div className="card">
            <h3 className="text-sm font-semibold text-neutral-900 mb-2">Symptoms seen</h3>
            <ul className="space-y-1.5">
              {d.symptoms.map((sym, i) => (
                <li key={i} className="text-sm text-neutral-600 flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-warning-500 mt-1.5 shrink-0" />
                  {sym}
                </li>
              ))}
            </ul>
          </div>
        )}

        {d.prevention.length > 0 && (
          <div className="card">
            <div className="flex items-center gap-2 mb-2">
              <Droplets className="w-4 h-4 text-primary-600" />
              <h3 className="text-sm font-semibold text-neutral-900">Prevention &amp; treatment</h3>
            </div>
            <ul className="space-y-1.5">
              {d.prevention.map((prev, i) => (
                <li key={i} className="text-sm text-neutral-600 flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary-500 mt-1.5 shrink-0" />
                  {prev}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="card bg-warning-50 border-warning-200">
          <p className="text-xs text-warning-700 leading-relaxed">
            AI suggestion, not a guaranteed diagnosis. Confirm with a local
            agriculture officer for serious cases.
          </p>
        </div>

        <button onClick={goBack} className="btn-secondary w-full flex items-center justify-center gap-2">
          <ChevronLeft className="w-4 h-4" />
          Back to Scan
        </button>
      </div>

      <BottomNav />
    </div>
  );
}
