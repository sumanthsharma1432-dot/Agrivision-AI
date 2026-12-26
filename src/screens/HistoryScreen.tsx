import { useState } from 'react';
import { Leaf, ChevronLeft, ScanLine } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { BottomNav } from '@/components/ui/BottomNav';

export function HistoryScreen() {
  const { navigate, goBack, setCurrentDetection } = useApp();
  const [items] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem('agrivision_demo_history') || '[]') as {
        id: string;
        crop: string;
        cropType: string;
        disease: string;
        description: string;
        sureness: number;
        symptoms: string[];
        prevention: string[];
        date: string;
        imageUrl: string | null;
      }[];
    } catch {
      return [];
    }
  });

  return (
    <div className="screen-container pb-24">
      <ScreenHeader title="Scan History" />

      <div className="px-5 space-y-3">
        {items.length === 0 ? (
          <div className="text-center py-16">
            <Leaf className="w-10 h-10 text-neutral-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-neutral-700">No scans yet</p>
            <p className="text-sm text-neutral-400 mt-1">
              Run your first crop scan to see results here.
            </p>
            <button
              onClick={() => navigate('scan')}
              className="btn-primary inline-flex items-center gap-2 mt-4"
            >
              <ScanLine className="w-4 h-4" />
              Start a Scan
            </button>
          </div>
        ) : (
          items.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setCurrentDetection({
                  scanId: item.id,
                  crop: item.crop,
                  cropType: item.cropType || '',
                  disease: item.disease,
                  description: item.description || '',
                  confidence: 0,
                  sureness: item.sureness,
                  symptoms: item.symptoms || [],
                  prevention: item.prevention || [],
                  imageUrl: item.imageUrl,
                  createdAt: item.date,
                });
                navigate('result');
              }}
              className="card w-full flex items-center gap-3 active:scale-[0.98] transition-transform text-left"
            >
              <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center shrink-0 overflow-hidden">
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt="" className="w-full h-full object-cover" />
                ) : (
                  <Leaf className="w-6 h-6 text-primary-600" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-neutral-900 text-sm">{item.crop}</p>
                <p className="text-xs text-neutral-500 truncate mt-0.5">{item.disease}</p>
              </div>
              <ChevronLeft className="w-5 h-5 text-neutral-300 rotate-180 shrink-0" />
            </button>
          ))
        )}

        <button onClick={goBack} className="btn-secondary w-full mt-2">Go Back</button>
      </div>

      <BottomNav />
    </div>
  );
}
