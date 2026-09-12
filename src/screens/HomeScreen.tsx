import {
  ScanLine,
  CloudSun,
  Leaf,
  TrendingUp,
  ChevronRight,
  MessageCircle,
  History,
  Settings,
  MapPin,
  Droplets,
  Thermometer,
  MapPinned,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { MOCK_WEATHER } from '@/data/mockData';
import { SeverityBadge } from '@/components/ui/SeverityBadge';
import { BottomNav } from '@/components/ui/BottomNav';

export function HomeScreen() {
  const { user, scans, navigate, setSelectedScanId, fields } = useApp();
  const recentScan = scans[0];

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="screen-container pb-24">
      {/* Header */}
      <header className="bg-gradient-to-br from-primary-600 to-primary-800 px-5 pt-12 pb-20 rounded-b-3xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-primary-100 text-sm">{greeting},</p>
            <h1 className="text-2xl font-bold text-white">{user?.fullName ?? 'Farmer'}</h1>
            <p className="text-primary-200 text-xs mt-1 flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              {user?.location ?? MOCK_WEATHER.location}
            </p>
          </div>
          <button
            onClick={() => navigate('profile')}
            className="w-11 h-11 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 flex items-center justify-center active:scale-95 transition-transform"
            aria-label="Profile settings"
          >
            <Settings className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Primary scan button */}
        <button
          onClick={() => navigate('scan')}
          className="w-full bg-white rounded-2xl p-4 flex items-center gap-4 active:scale-[0.98] transition-transform shadow-card-lg"
        >
          <div className="w-14 h-14 rounded-2xl bg-primary-100 flex items-center justify-center shrink-0">
            <ScanLine className="w-7 h-7 text-primary-600" strokeWidth={2} />
          </div>
          <div className="text-left flex-1">
            <p className="text-lg font-bold text-neutral-900">Scan Your Crop</p>
            <p className="text-sm text-neutral-500">Detect diseases instantly</p>
          </div>
          <ChevronRight className="w-5 h-5 text-neutral-300" />
        </button>
      </header>

      <div className="px-5 -mt-10 space-y-4">
        {/* Weather summary placeholder */}
        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <CloudSun className="w-5 h-5 text-accent-500" />
              <h2 className="font-semibold text-neutral-900">Weather Today</h2>
            </div>
            <span className="text-xs text-neutral-400 flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              {MOCK_WEATHER.location}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-4xl font-bold text-neutral-900">{MOCK_WEATHER.temperature}°</span>
              <div>
                <p className="text-sm font-medium text-neutral-700">{MOCK_WEATHER.condition}</p>
                <p className="text-xs text-neutral-400">Mock data — weather API coming soon</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="text-center">
                <Droplets className="w-5 h-5 text-primary-500 mx-auto mb-1" />
                <p className="text-xs font-semibold text-neutral-700">{MOCK_WEATHER.humidity}%</p>
                <p className="text-[10px] text-neutral-400">Humidity</p>
              </div>
              <div className="text-center">
                <Thermometer className="w-5 h-5 text-danger-500 mx-auto mb-1" />
                <p className="text-xs font-semibold text-neutral-700">{MOCK_WEATHER.rainfallChance}%</p>
                <p className="text-[10px] text-neutral-400">Rain</p>
              </div>
            </div>
          </div>
        </div>

        {/* Crop health summary */}
        <div className="card bg-gradient-to-br from-primary-50 to-secondary-50 border-primary-100">
          <div className="flex items-center gap-2 mb-3">
            <Leaf className="w-5 h-5 text-primary-600" />
            <h2 className="font-semibold text-neutral-900">Crop Health Summary</h2>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="text-center">
              <p className="text-2xl font-bold text-primary-700">{scans.length}</p>
              <p className="text-xs text-neutral-500">Total Scans</p>
            </div>
            <div className="text-center border-x border-neutral-200/50">
              <p className="text-2xl font-bold text-success-600">
                {scans.filter((s) => s.severity === 'low').length}
              </p>
              <p className="text-xs text-neutral-500">Healthy</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-danger-600">
                {scans.filter((s) => s.severity === 'high').length}
              </p>
              <p className="text-xs text-neutral-500">At Risk</p>
            </div>
          </div>
        </div>

        {/* Recent scan card */}
        {recentScan && (
          <div className="card">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary-600" />
                <h2 className="font-semibold text-neutral-900">Recent Scan</h2>
              </div>
              <button
                onClick={() => navigate('history')}
                className="text-xs font-semibold text-primary-600 flex items-center"
              >
                View All <ChevronRight className="w-3 h-3" />
              </button>
            </div>
            <button
              onClick={() => {
                setSelectedScanId(recentScan.id);
                navigate('result');
              }}
              className="w-full flex items-center gap-3 p-3 rounded-xl bg-neutral-50 active:scale-[0.98] transition-transform text-left"
            >
              <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center shrink-0">
                <Leaf className="w-6 h-6 text-primary-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-neutral-900 text-sm">{recentScan.crop}</p>
                <p className="text-xs text-neutral-500 truncate">{recentScan.disease}</p>
                <div className="mt-1">
                  <SeverityBadge severity={recentScan.severity} />
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-neutral-300 shrink-0" />
            </button>
          </div>
        )}

        {/* Quick actions */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => navigate('fields')}
            className="card flex flex-col items-center gap-2 active:scale-[0.97] transition-transform"
          >
            <div className="w-12 h-12 rounded-2xl bg-primary-100 flex items-center justify-center">
              <MapPinned className="w-6 h-6 text-primary-600" />
            </div>
            <p className="text-sm font-semibold text-neutral-900">My Fields</p>
            <p className="text-xs text-neutral-400">{fields.length} {fields.length === 1 ? 'field' : 'fields'}</p>
          </button>
          <button
            onClick={() => navigate('history')}
            className="card flex flex-col items-center gap-2 active:scale-[0.97] transition-transform"
          >
            <div className="w-12 h-12 rounded-2xl bg-secondary-100 flex items-center justify-center">
              <History className="w-6 h-6 text-secondary-600" />
            </div>
            <p className="text-sm font-semibold text-neutral-900">Scan History</p>
            <p className="text-xs text-neutral-400">{scans.length} scans</p>
          </button>
        </div>
        <button
          onClick={() => navigate('ai')}
          className="card w-full flex items-center gap-3 active:scale-[0.98] transition-transform"
        >
          <div className="w-12 h-12 rounded-2xl bg-accent-100 flex items-center justify-center shrink-0">
            <MessageCircle className="w-6 h-6 text-accent-600" />
          </div>
          <div className="flex-1 text-left">
            <p className="text-sm font-semibold text-neutral-900">AI Assistant</p>
            <p className="text-xs text-neutral-400">Ask about your crops</p>
          </div>
          <ChevronRight className="w-5 h-5 text-neutral-300" />
        </button>
      </div>

      <BottomNav />
    </div>
  );
}
