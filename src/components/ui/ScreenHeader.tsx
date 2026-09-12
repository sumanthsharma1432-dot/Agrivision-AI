import { ChevronLeft } from 'lucide-react';
import { useApp } from '@/context/AppContext';

interface ScreenHeaderProps {
  title: string;
  showBack?: boolean;
  rightAction?: React.ReactNode;
}

export function ScreenHeader({ title, showBack = true, rightAction }: ScreenHeaderProps) {
  const { goBack } = useApp();

  return (
    <header className="sticky top-0 z-30 bg-neutral-50/90 backdrop-blur-md px-5 pt-6 pb-4 flex items-center gap-3">
      {showBack && (
        <button
          onClick={goBack}
          className="flex items-center justify-center w-10 h-10 rounded-full bg-white border border-neutral-200 active:scale-95 transition-transform shrink-0"
          aria-label="Go back"
        >
          <ChevronLeft className="w-5 h-5 text-neutral-700" />
        </button>
      )}
      <h1 className={`text-xl font-bold text-neutral-900 ${showBack ? '' : 'pl-1'}`}>
        {title}
      </h1>
      {rightAction && <div className="ml-auto">{rightAction}</div>}
    </header>
  );
}
