import { Leaf, ChevronRight, Search, ScanLine } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { BottomNav } from '@/components/ui/BottomNav';
import { SeverityBadge } from '@/components/ui/SeverityBadge';

export function HistoryScreen() {
  const { scans, navigate, setSelectedScanId } = useApp();
  const [search, setSearch] = useState('');

  const filtered = scans.filter(
    (s) =>
      s.crop.toLowerCase().includes(search.toLowerCase()) ||
      s.disease.toLowerCase().includes(search.toLowerCase())
  );

  const handleScanClick = (id: string) => {
    setSelectedScanId(id);
    navigate('result');
  };

  return (
    <div className="screen-container pb-24">
      <ScreenHeader title="Scan History" />

      <div className="px-5 space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by crop or disease"
            className="w-full bg-white border border-neutral-200 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-neutral-900 placeholder-neutral-400 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
          />
        </div>

        {/* Stats */}
        <div className="flex gap-3">
          <div className="flex-1 card text-center py-3">
            <p className="text-2xl font-bold text-primary-700">{scans.length}</p>
            <p className="text-xs text-neutral-500">Total Scans</p>
          </div>
          <div className="flex-1 card text-center py-3">
            <p className="text-2xl font-bold text-danger-600">
              {scans.filter((s) => s.severity === 'high').length}
            </p>
            <p className="text-xs text-neutral-500">High Risk</p>
          </div>
          <div className="flex-1 card text-center py-3">
            <p className="text-2xl font-bold text-success-600">
              {scans.filter((s) => s.severity === 'low').length}
            </p>
            <p className="text-xs text-neutral-500">Healthy</p>
          </div>
        </div>

        {/* Scan list */}
        <div className="space-y-3">
          {filtered.length === 0 ? (
            <div className="text-center py-12">
              <Leaf className="w-10 h-10 text-neutral-300 mx-auto mb-3" />
              <p className="text-sm font-semibold text-neutral-700">
                {scans.length === 0 ? 'No scans yet' : 'No matching scans'}
              </p>
              <p className="text-sm text-neutral-400 mt-1">
                {scans.length === 0
                  ? 'Run your first crop scan to see results here.'
                  : 'Try a different crop or disease search.'}
              </p>
              {scans.length === 0 && (
                <button
                  onClick={() => navigate('scan')}
                  className="btn-primary inline-flex items-center gap-2 mt-4"
                >
                  <ScanLine className="w-4 h-4" />
                  Start a Scan
                </button>
              )}
            </div>
          ) : (
            filtered.map((scan) => (
              <button
                key={scan.id}
                onClick={() => handleScanClick(scan.id)}
                className="card w-full flex items-center gap-3 active:scale-[0.98] transition-transform text-left"
              >
                <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center shrink-0 overflow-hidden">
                  {scan.thumbnail ? (
                    <img src={scan.thumbnail} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <Leaf className="w-6 h-6 text-primary-600" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-neutral-900 text-sm">{scan.crop}</p>
                    <span className="text-xs text-neutral-400 shrink-0">
                      {new Date(scan.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-500 truncate mt-0.5">{scan.disease}</p>
                  <div className="flex items-center justify-between mt-2">
                    <SeverityBadge severity={scan.severity} />
                    <span className="text-xs font-medium text-neutral-400">
                      {scan.confidence}% confidence
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-neutral-300 shrink-0" />
              </button>
            ))
          )}
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
