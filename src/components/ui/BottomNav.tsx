import { Home, ScanLine, MapPin, History, User } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import type { Screen } from '@/types';

const NAV_ITEMS: { screen: Screen; label: string; icon: typeof Home }[] = [
  { screen: 'home', label: 'Home', icon: Home },
  { screen: 'scan', label: 'Scan', icon: ScanLine },
  { screen: 'fields', label: 'Fields', icon: MapPin },
  { screen: 'history', label: 'History', icon: History },
  { screen: 'profile', label: 'Profile', icon: User },
];

export function BottomNav() {
  const { currentScreen, navigate } = useApp();

  const isActive = (screen: Screen) => {
    if (screen === 'home') return currentScreen === 'home';
    if (screen === 'scan') return currentScreen === 'scan' || currentScreen === 'result';
    if (screen === 'fields')
      return currentScreen === 'fields' || currentScreen === 'fieldAdd' || currentScreen === 'fieldEdit' || currentScreen === 'fieldDetails';
    if (screen === 'history') return currentScreen === 'history' || currentScreen === 'treatment';
    if (screen === 'profile') return currentScreen === 'profile';
    if (screen === 'ai') return currentScreen === 'ai';
    return false;
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 max-w-md mx-auto">
      <div className="bg-white/95 backdrop-blur-md border-t border-neutral-100 px-2 py-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))]">
        <div className="flex items-center justify-around">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.screen);
            const Icon = item.icon;
            return (
              <button
                key={item.screen}
                onClick={() => navigate(item.screen)}
                className="flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-colors min-w-[56px]"
                aria-label={item.label}
              >
                <div
                  className={`p-1.5 rounded-xl transition-all duration-200 ${
                    active ? 'bg-primary-100' : ''
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 transition-colors ${
                      active ? 'text-primary-600' : 'text-neutral-400'
                    }`}
                    strokeWidth={active ? 2.5 : 2}
                  />
                </div>
                <span
                  className={`text-[10px] font-medium transition-colors ${
                    active ? 'text-primary-600' : 'text-neutral-400'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
