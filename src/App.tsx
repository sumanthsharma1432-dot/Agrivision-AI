import { Sprout } from 'lucide-react';
import { AppProvider, useApp } from '@/context/AppContext';
import { WelcomeScreen } from '@/screens/WelcomeScreen';
import { HomeScreen } from '@/screens/HomeScreen';
import { ScanScreen } from '@/screens/ScanScreen';
import { ResultScreen } from '@/screens/ResultScreen';
import { HistoryScreen } from '@/screens/HistoryScreen';
import type { Screen } from '@/types';

const SCREENS: Record<Screen, () => JSX.Element> = {
  welcome: WelcomeScreen,
  home: HomeScreen,
  scan: ScanScreen,
  result: ResultScreen,
  history: HistoryScreen,
};

function AppContent() {
  const { currentScreen } = useApp();

  const ScreenComponent = SCREENS[currentScreen as Screen];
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
