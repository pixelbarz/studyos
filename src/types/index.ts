export type Priority = 'baixa' | 'media' | 'alta';

export interface Subject {
  id: string;
  name: string;
  color: string;
  progress: number; // 0-100
  totalStudyTime: number; // minutes
  createdAt: number;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  subjectId: string | null;
  dueDate: string | null; // ISO date (yyyy-mm-dd)
  dueTime: string | null; // HH:mm
  priority: Priority;
  completed: boolean;
  createdAt: number;
  completedAt: number | null;
}

export interface StudySession {
  id: string;
  subjectId: string | null;
  duration: number; // minutes
  date: string; // ISO date (yyyy-mm-dd)
  type: 'foco' | 'manual';
  createdAt: number;
}

export type GoalType = 'horas' | 'tarefas' | 'sessoes';

export interface Goal {
  id: string;
  title: string;
  type: GoalType;
  target: number;
  currentProgress: number;
  deadline: string | null;
  subjectId: string | null;
  createdAt: number;
  completed: boolean;
}

export interface Settings {
  id: 'settings';
  theme: 'light' | 'dark';
  pomodoroFocus: number; // minutes
  pomodoroShortBreak: number;
  pomodoroLongBreak: number;
  pomodoroLongBreakInterval: number; // sessions until long break
  soundEnabled: boolean;
  userName: string;
}

export interface PomodoroState {
  mode: 'foco' | 'pausaCurta' | 'pausaLonga';
  isRunning: boolean;
  secondsLeft: number;
  totalSeconds: number;
  sessionsCompleted: number;
  subjectId: string | null;
  startedAtEpoch: number | null; // ms timestamp when current run started
}

export interface BackupData {
  version: number;
  exportedAt: string;
  tasks: Task[];
  subjects: Subject[];
  studySessions: StudySession[];
  goals: Goal[];
  settings: Settings;
}

export type TaskFilter = 'todas' | 'pendentes' | 'concluidas' | 'alta';
export type TaskSort = 'data' | 'prioridade' | 'criacao';
