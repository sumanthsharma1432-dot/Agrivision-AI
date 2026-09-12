import {
  User as UserIcon,
  Phone,
  MapPin,
  Bell,
  Shield,
  HelpCircle,
  LogOut,
  ChevronRight,
  Sprout,
  Settings,
  Moon,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { BottomNav } from '@/components/ui/BottomNav';

export function ProfileScreen() {
  const { user, logout, scans } = useApp();

  const handleLogout = () => {
    logout();
  };

  type MenuItem = {
    icon: typeof UserIcon;
    label: string;
    value?: string;
    hasToggle?: boolean;
  };

  const menuGroups: { title: string; items: MenuItem[] }[] = [
    {
      title: 'Account',
      items: [
        { icon: UserIcon, label: 'Personal Information', value: user?.fullName },
        { icon: Phone, label: 'Phone', value: user?.phone },
      ],
    },
    {
      title: 'Farm',
      items: [
        { icon: Sprout, label: 'Farm Name', value: user?.farmName ?? 'Not set' },
        { icon: MapPin, label: 'Location', value: user?.location ?? 'Not set' },
      ],
    },
    {
      title: 'Preferences',
      items: [
        { icon: Bell, label: 'Notifications', hasToggle: true },
        { icon: Moon, label: 'Dark Mode', hasToggle: true },
        { icon: Shield, label: 'Privacy & Security' },
      ],
    },
    {
      title: 'Support',
      items: [
        { icon: HelpCircle, label: 'Help & FAQ' },
        { icon: Settings, label: 'App Settings' },
      ],
    },
  ];

  return (
    <div className="screen-container pb-24">
      <ScreenHeader title="Profile & Settings" showBack={false} />

      <div className="px-5 space-y-5">
        {/* Profile header */}
        <div className="card bg-gradient-to-br from-primary-50 to-secondary-50 border-primary-100">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-primary-600 flex items-center justify-center text-white text-2xl font-bold shrink-0">
              {user?.fullName?.charAt(0) ?? 'F'}
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-bold text-neutral-900">{user?.fullName ?? 'Farmer'}</h2>
              <p className="text-sm text-neutral-500">{user?.farmName ?? 'My Farm'}</p>
              <p className="text-xs text-neutral-400 mt-0.5">
                {user?.createdAt
                  ? `Member since ${new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}`
                  : 'New member'}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-primary-100">
            <div className="text-center">
              <p className="text-xl font-bold text-primary-700">{scans.length}</p>
              <p className="text-xs text-neutral-500">Scans</p>
            </div>
            <div className="text-center border-x border-primary-100">
              <p className="text-xl font-bold text-success-600">
                {scans.filter((s) => s.severity === 'low').length}
              </p>
              <p className="text-xs text-neutral-500">Healthy</p>
            </div>
            <div className="text-center">
              <p className="text-xl font-bold text-danger-600">
                {scans.filter((s) => s.severity === 'high').length}
              </p>
              <p className="text-xs text-neutral-500">At Risk</p>
            </div>
          </div>
        </div>

        {/* Menu groups */}
        {menuGroups.map((group, gIdx) => (
          <div key={gIdx}>
            <h3 className="text-xs font-semibold text-neutral-400 uppercase tracking-wide mb-2 px-1">
              {group.title}
            </h3>
            <div className="card divide-y divide-neutral-100 p-0 overflow-hidden">
              {group.items.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <button
                    key={idx}
                    className="w-full flex items-center gap-3 p-4 active:bg-neutral-50 transition-colors text-left"
                  >
                    <div className="w-9 h-9 rounded-xl bg-neutral-100 flex items-center justify-center shrink-0">
                      <Icon className="w-4.5 h-4.5 text-neutral-600" />
                    </div>
                    <span className="flex-1 text-sm font-medium text-neutral-700">
                      {item.label}
                    </span>
                    {item.value && (
                      <span className="text-sm text-neutral-400 truncate max-w-[140px]">
                        {item.value}
                      </span>
                    )}
                    {item.hasToggle ? (
                      <div className="w-11 h-6 rounded-full bg-neutral-200 relative shrink-0">
                        <div className="absolute left-0.5 top-0.5 w-5 h-5 rounded-full bg-white shadow-sm" />
                      </div>
                    ) : (
                      !item.value && <ChevronRight className="w-4 h-4 text-neutral-300 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 p-4 rounded-2xl bg-danger-50 border border-danger-100 text-danger-600 font-semibold active:scale-[0.98] transition-transform"
        >
          <LogOut className="w-5 h-5" />
          Log Out
        </button>

        <p className="text-center text-xs text-neutral-400">CropGuard v1.0.0</p>
      </div>

      <BottomNav />
    </div>
  );
}
