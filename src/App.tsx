import { Sprout } from 'lucide-react';
import { AppProvider, useApp } from '@/context/AppContext';
import { WelcomeScreen } from '@/screens/WelcomeScreen';
import { OtpScreen } from '@/screens/OtpScreen';
import { HomeScreen } from '@/screens/HomeScreen';
import { ScanScreen } from '@/screens/ScanScreen';
import { ResultScreen } from '@/screens/ResultScreen';
import { HistoryScreen } from '@/screens/HistoryScreen';
import { TreatmentScreen } from '@/screens/TreatmentScreen';
import { AiAssistantScreen } from '@/screens/AiAssistantScreen';
import { ProfileScreen } from '@/screens/ProfileScreen';
import { FieldsScreen } from '@/screens/FieldsScreen';
import { FieldFormScreen } from '@/screens/FieldFormScreen';
import { FieldDetailsScreen } from '@/screens/FieldDetailsScreen';
import type { Screen } from '@/types';

const SCREENS: Record<Screen, () => JSX.Element> = {
  welcome: WelcomeScreen,
  otp: OtpScreen,
  home: HomeScreen,
  scan: ScanScreen,
  result: ResultScreen,
  history: HistoryScreen,
  treatment: TreatmentScreen,
  ai: AiAssistantScreen,
  profile: ProfileScreen,
  fields: FieldsScreen,
  fieldAdd: () => <FieldFormScreen mode="add" />,
  fieldEdit: () => <FieldFormScreen mode="edit" />,
  fieldDetails: FieldDetailsScreen,
};

function AppContent() {
  const { currentScreen, isAuthenticated, authLoading } = useApp();

  if (authLoading) {
    return (
      <div className="screen-container flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center animate-pulse-soft">
            <Sprout className="w-10 h-10 text-white" strokeWidth={2} />
          </div>
          <p className="text-sm text-neutral-400 font-medium">Loading AgriVision AI...</p>
        </div>
      </div>
    );
  }

  let screen = currentScreen;
  if (!isAuthenticated && screen !== 'welcome' && screen !== 'otp') {
    screen = 'welcome';
  }

  const ScreenComponent = SCREENS[screen];
  return <ScreenComponent />;
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
