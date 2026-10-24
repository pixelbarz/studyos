import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { PomodoroState } from '../types';
import { useAppData } from './AppDataContext';
import { todayISO } from '../utils/date';
import { useToast } from './ToastContext';

const STORAGE_KEY = 'studyos-pomodoro-state';

interface PomodoroContextValue extends PomodoroState {
  selectedSubjectName: string | null;
  start: () => void;
  pause: () => void;
  reset: () => void;
  skip: () => void;
  setSubjectId: (id: string | null) => void;
  setMode: (mode: PomodoroState['mode']) => void;
  progressPercent: number;
}

const PomodoroContext = createContext<PomodoroContextValue | null>(null);

function loadStoredState(focusMinutes: number): PomodoroState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) throw new Error('sem estado salvo');
    const parsed: PomodoroState = JSON.parse(raw);
    if (parsed.isRunning && parsed.startedAtEpoch) {
      const elapsedSeconds = Math.floor((Date.now() - parsed.startedAtEpoch) / 1000);
      const secondsLeft = Math.max(parsed.secondsLeft - elapsedSeconds, 0);
      return { ...parsed, secondsLeft };
    }
    return parsed;
  } catch {
    return {
      mode: 'foco',
      isRunning: false,
      secondsLeft: focusMinutes * 60,
      totalSeconds: focusMinutes * 60,
      sessionsCompleted: 0,
      subjectId: null,
      startedAtEpoch: null,
    };
  }
}

export function PomodoroProvider({ children }: { children: ReactNode }) {
  const { settings, subjects, addStudySession } = useAppData();
  const { showToast } = useToast();
  const [state, setState] = useState<PomodoroState>(() => loadStoredState(settings.pomodoroFocus));
  const intervalRef = useRef<number | null>(null);

  // Persist to localStorage whenever state changes.
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const durationFor = useCallback(
    (mode: PomodoroState['mode']) => {
      if (mode === 'foco') return settings.pomodoroFocus * 60;
      if (mode === 'pausaCurta') return settings.pomodoroShortBreak * 60;
      return settings.pomodoroLongBreak * 60;
    },
    [settings]
  );

  const finishSession = useCallback(
    async (finishedMode: PomodoroState['mode'], subjectId: string | null) => {
      if (finishedMode === 'foco') {
        const minutes = Math.round(settings.pomodoroFocus);
        await addStudySession({
          subjectId,
          duration: minutes,
          date: todayISO(),
          type: 'foco',
        });
        showToast('Sessão de foco concluída! Tempo registrado.', 'success');
      } else {
        showToast('Pausa concluída. Hora de voltar ao foco.', 'info');
      }
    },
    [settings.pomodoroFocus, addStudySession, showToast]
  );

  // Tick every second while running.
  useEffect(() => {
    if (!state.isRunning) {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
      return;
    }
    intervalRef.current = window.setInterval(() => {
      setState((prev) => {
        if (!prev.isRunning) return prev;
        if (prev.secondsLeft <= 1) {
          // Session finished — advance to the next mode.
          const nextSessionsCompleted =
            prev.mode === 'foco' ? prev.sessionsCompleted + 1 : prev.sessionsCompleted;
          const isLongBreakDue =
            prev.mode === 'foco' && nextSessionsCompleted % settings.pomodoroLongBreakInterval === 0;
          const nextMode: PomodoroState['mode'] =
            prev.mode === 'foco' ? (isLongBreakDue ? 'pausaLonga' : 'pausaCurta') : 'foco';
          const nextTotal = durationFor(nextMode);
          finishSession(prev.mode, prev.subjectId);
          return {
            ...prev,
            mode: nextMode,
            isRunning: false,
            secondsLeft: nextTotal,
            totalSeconds: nextTotal,
            sessionsCompleted: nextSessionsCompleted,
            startedAtEpoch: null,
          };
        }
        return { ...prev, secondsLeft: prev.secondsLeft - 1 };
      });
    }, 1000);
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.isRunning, settings.pomodoroLongBreakInterval, durationFor, finishSession]);

  const start = useCallback(() => {
    setState((prev) => ({ ...prev, isRunning: true, startedAtEpoch: Date.now() }));
  }, []);

  const pause = useCallback(() => {
    setState((prev) => ({ ...prev, isRunning: false, startedAtEpoch: null }));
  }, []);

  const reset = useCallback(() => {
    setState((prev) => {
      const total = durationFor(prev.mode);
      return { ...prev, isRunning: false, secondsLeft: total, totalSeconds: total, startedAtEpoch: null };
    });
  }, [durationFor]);

  const skip = useCallback(() => {
    setState((prev) => {
      if (prev.mode === 'foco') {
        const nextSessionsCompleted = prev.sessionsCompleted + 1;
        const isLongBreakDue =
          nextSessionsCompleted % settings.pomodoroLongBreakInterval === 0;
        const nextMode: PomodoroState['mode'] = isLongBreakDue ? 'pausaLonga' : 'pausaCurta';
        const nextTotal = durationFor(nextMode);
        void finishSession(prev.mode, prev.subjectId);
        return {
          ...prev,
          mode: nextMode,
          isRunning: false,
          secondsLeft: nextTotal,
          totalSeconds: nextTotal,
          sessionsCompleted: nextSessionsCompleted,
          startedAtEpoch: null,
        };
      }
      const nextMode: PomodoroState['mode'] = 'foco';
      const nextTotal = durationFor(nextMode);
      void finishSession(prev.mode, prev.subjectId);
      return {
        ...prev,
        mode: nextMode,
        isRunning: false,
        secondsLeft: nextTotal,
        totalSeconds: nextTotal,
        startedAtEpoch: null,
      };
    });
  }, [durationFor, settings.pomodoroLongBreakInterval, finishSession]);

  const setSubjectId = useCallback((id: string | null) => {
    setState((prev) => ({ ...prev, subjectId: id }));
  }, []);

  const setMode = useCallback((mode: PomodoroState['mode']) => {
    setState((prev) => {
      const total = durationFor(mode);
      return {
        ...prev,
        mode,
        isRunning: false,
        secondsLeft: total,
        totalSeconds: total,
        startedAtEpoch: null,
      };
    });
  }, [durationFor]);

  const selectedSubjectName = useMemo(
    () => subjects.find((s) => s.id === state.subjectId)?.name ?? null,
    [subjects, state.subjectId]
  );

  const progressPercent = useMemo(() => {
    if (state.totalSeconds === 0) return 0;
    return Math.min(100, Math.max(0, 100 - (state.secondsLeft / state.totalSeconds) * 100));
  }, [state.secondsLeft, state.totalSeconds]);

  const value = useMemo<PomodoroContextValue>(
    () => ({ ...state, selectedSubjectName, start, pause, reset, skip, setSubjectId, setMode, progressPercent }),
    [state, selectedSubjectName, start, pause, reset, skip, setSubjectId, setMode, progressPercent]
  );

  return <PomodoroContext.Provider value={value}>{children}</PomodoroContext.Provider>;
}

export function usePomodoro(): PomodoroContextValue {
  const ctx = useContext(PomodoroContext);
  if (!ctx) throw new Error('usePomodoro deve ser usado dentro de PomodoroProvider');
  return ctx;
}
