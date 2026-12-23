import { createContext, useContext, useState, type ReactNode } from 'react';
import type { DetectionResult } from '@/types';

interface AppContextValue {
  currentScreen: string;
  navigate: (screen: string) => void;
  goBack: () => void;

  pendingScanImage: string | null;
  setPendingScanImage: (img: string | null) => void;

  pendingScanCrop: string;
  setPendingScanCrop: (crop: string) => void;

  currentDetection: DetectionResult | null;
  setCurrentDetection: (val: DetectionResult | null) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [currentScreen, setCurrentScreen] = useState('welcome');
  const [screenHistory, setScreenHistory] = useState<string[]>([]);
  const [pendingScanImage, setPendingScanImage] = useState<string | null>(null);
  const [pendingScanCrop, setPendingScanCrop] = useState('');
  const [currentDetection, setCurrentDetection] = useState<DetectionResult | null>(null);

  const navigate = (screen: string) => {
    setScreenHistory((prev) => [...prev, currentScreen]);
    setCurrentScreen(screen);
  };

  const goBack = () => {
    setScreenHistory((prev) => {
      if (prev.length === 0) return prev;
      const newHistory = [...prev];
      const previous = newHistory.pop()!;
      setCurrentScreen(previous);
      return newHistory;
    });
  };

  return (
    <AppContext.Provider
      value={{
        currentScreen,
        navigate,
        goBack,
        pendingScanImage,
        setPendingScanImage,
        pendingScanCrop,
        setPendingScanCrop,
        currentDetection,
        setCurrentDetection,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
