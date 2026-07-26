import type { ReactNode } from 'react';
import { ToastProvider } from './contexts/ToastContext';
import { AppDataProvider, useAppData } from './contexts/AppDataContext';
import { PomodoroProvider } from './contexts/PomodoroContext';
import { LoadingScreen } from './components/layout/LoadingScreen';

function LoadingGate({ children }: { children: ReactNode }) {
  const { loading } = useAppData();
  if (loading) return <LoadingScreen />;
  return <PomodoroProvider>{children}</PomodoroProvider>;
}

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <AppDataProvider>
        <LoadingGate>{children}</LoadingGate>
      </AppDataProvider>
    </ToastProvider>
  );
}
