import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Task, Subject, StudySession, Goal, Settings, BackupData } from '../types';
import * as db from '../services/database';
import { buildSeedSubjects, buildSeedTasks } from '../data/seed';
import { useToast } from './ToastContext';

interface AppDataContextValue {
  loading: boolean;
  tasks: Task[];
  subjects: Subject[];
  studySessions: StudySession[];
  goals: Goal[];
  settings: Settings;
  // tasks
  addTask: (data: Omit<Task, 'id' | 'createdAt' | 'completedAt'>) => Promise<void>;
  editTask: (id: string, changes: Partial<Task>) => Promise<void>;
  removeTask: (id: string) => Promise<void>;
  toggleTaskCompleted: (id: string) => Promise<void>;
  // subjects
  addSubject: (data: { name: string; color: string; progress?: number }) => Promise<void>;
  editSubject: (id: string, changes: Partial<Subject>) => Promise<void>;
  removeSubject: (id: string) => Promise<void>;
  // sessions
  addStudySession: (data: Omit<StudySession, 'id' | 'createdAt'>) => Promise<void>;
  // goals
  addGoal: (data: Omit<Goal, 'id' | 'createdAt' | 'currentProgress' | 'completed'>) => Promise<void>;
  editGoal: (id: string, changes: Partial<Goal>) => Promise<void>;
  removeGoal: (id: string) => Promise<void>;
  // settings
  saveSettings: (changes: Partial<Settings>) => Promise<void>;
  // backup
  exportBackup: () => Promise<BackupData>;
  importBackup: (data: BackupData) => Promise<void>;
  wipeAllData: () => Promise<void>;
  refreshAll: () => Promise<void>;
}

const AppDataContext = createContext<AppDataContextValue | null>(null);

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [studySessions, setStudySessions] = useState<StudySession[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [settings, setSettings] = useState<Settings>(db.DEFAULT_SETTINGS);
  const { showToast } = useToast();

  const refreshAll = useCallback(async () => {
    const [t, s, ss, g, cfg] = await Promise.all([
      db.getTasks(),
      db.getSubjects(),
      db.getStudySessions(),
      db.getGoals(),
      db.getSettings(),
    ]);
    setTasks(t);
    setSubjects(s);
    setStudySessions(ss);
    setGoals(g);
    setSettings(cfg);
  }, []);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const existingSubjects = await db.getSubjects();
      if (existingSubjects.length === 0) {
        const seedSubjects = buildSeedSubjects();
        await db.bulkPutSubjects(seedSubjects);
        const seedTasks = buildSeedTasks(seedSubjects);
        await db.bulkPutTasks(seedTasks);
      }
      await refreshAll();
      setLoading(false);
    })();
  }, [refreshAll]);

  // Tasks
  const addTask: AppDataContextValue['addTask'] = useCallback(
    async (data) => {
      await db.createTask(data);
      await refreshAll();
      showToast('Tarefa criada com sucesso.', 'success');
    },
    [refreshAll, showToast]
  );

  const editTask: AppDataContextValue['editTask'] = useCallback(
    async (id, changes) => {
      await db.updateTask(id, changes);
      await refreshAll();
    },
    [refreshAll]
  );

  const removeTask: AppDataContextValue['removeTask'] = useCallback(
    async (id) => {
      await db.deleteTask(id);
      await refreshAll();
      showToast('Tarefa removida.', 'info');
    },
    [refreshAll, showToast]
  );

  const toggleTaskCompleted: AppDataContextValue['toggleTaskCompleted'] = useCallback(
    async (id) => {
      const task = tasks.find((t) => t.id === id);
      if (!task) return;
      await db.updateTask(id, { completed: !task.completed });
      await refreshAll();
      if (!task.completed) {
        showToast('Boa! Mais uma tarefa concluída.', 'success');
      }
    },
    [tasks, refreshAll, showToast]
  );

  // Subjects
  const addSubject: AppDataContextValue['addSubject'] = useCallback(
    async (data) => {
      await db.createSubject(data);
      await refreshAll();
      showToast('Matéria criada.', 'success');
    },
    [refreshAll, showToast]
  );

  const editSubject: AppDataContextValue['editSubject'] = useCallback(
    async (id, changes) => {
      await db.updateSubject(id, changes);
      await refreshAll();
    },
    [refreshAll]
  );

  const removeSubject: AppDataContextValue['removeSubject'] = useCallback(
    async (id) => {
      await db.deleteSubject(id);
      await refreshAll();
      showToast('Matéria removida.', 'info');
    },
    [refreshAll, showToast]
  );

  // Study sessions
  const addStudySession: AppDataContextValue['addStudySession'] = useCallback(
    async (data) => {
      await db.createStudySession(data);
      if (data.subjectId) {
        const subject = subjects.find((s) => s.id === data.subjectId);
        if (subject) {
          await db.updateSubject(subject.id, {
            totalStudyTime: subject.totalStudyTime + data.duration,
          });
        }
      }
      await refreshAll();
    },
    [subjects, refreshAll]
  );

  // Goals
  const addGoal: AppDataContextValue['addGoal'] = useCallback(
    async (data) => {
      await db.createGoal(data);
      await refreshAll();
      showToast('Meta criada.', 'success');
    },
    [refreshAll, showToast]
  );

  const editGoal: AppDataContextValue['editGoal'] = useCallback(
    async (id, changes) => {
      await db.updateGoal(id, changes);
      await refreshAll();
    },
    [refreshAll]
  );

  const removeGoal: AppDataContextValue['removeGoal'] = useCallback(
    async (id) => {
      await db.deleteGoal(id);
      await refreshAll();
    },
    [refreshAll]
  );

  // Settings
  const saveSettings: AppDataContextValue['saveSettings'] = useCallback(
    async (changes) => {
      await db.updateSettings(changes);
      await refreshAll();
    },
    [refreshAll]
  );

  // Backup
  const exportBackup: AppDataContextValue['exportBackup'] = useCallback(async () => {
    const [t, s, ss, g, cfg] = await Promise.all([
      db.getTasks(),
      db.getSubjects(),
      db.getStudySessions(),
      db.getGoals(),
      db.getSettings(),
    ]);
    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      tasks: t,
      subjects: s,
      studySessions: ss,
      goals: g,
      settings: cfg,
    };
  }, []);

  const importBackup: AppDataContextValue['importBackup'] = useCallback(
    async (data) => {
      await db.clearAllData();
      await db.bulkPutSubjects(data.subjects ?? []);
      await db.bulkPutTasks(data.tasks ?? []);
      await db.bulkPutStudySessions(data.studySessions ?? []);
      await db.bulkPutGoals(data.goals ?? []);
      if (data.settings) await db.putSettings(data.settings);
      await refreshAll();
      showToast('Dados importados com sucesso.', 'success');
    },
    [refreshAll, showToast]
  );

  const wipeAllData: AppDataContextValue['wipeAllData'] = useCallback(async () => {
    await db.clearAllData();
    await refreshAll();
    showToast('Todos os dados foram apagados.', 'info');
  }, [refreshAll, showToast]);

  const value = useMemo<AppDataContextValue>(
    () => ({
      loading,
      tasks,
      subjects,
      studySessions,
      goals,
      settings,
      addTask,
      editTask,
      removeTask,
      toggleTaskCompleted,
      addSubject,
      editSubject,
      removeSubject,
      addStudySession,
      addGoal,
      editGoal,
      removeGoal,
      saveSettings,
      exportBackup,
      importBackup,
      wipeAllData,
      refreshAll,
    }),
    [
      loading,
      tasks,
      subjects,
      studySessions,
      goals,
      settings,
      addTask,
      editTask,
      removeTask,
      toggleTaskCompleted,
      addSubject,
      editSubject,
      removeSubject,
      addStudySession,
      addGoal,
      editGoal,
      removeGoal,
      saveSettings,
      exportBackup,
      importBackup,
      wipeAllData,
      refreshAll,
    ]
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData(): AppDataContextValue {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData deve ser usado dentro de AppDataProvider');
  return ctx;
}
