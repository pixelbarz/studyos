import { useMemo, useState } from 'react';
import { ListTodo, Clock3, Flame, TrendingUp, Sparkles } from 'lucide-react';
import { useAppData } from '../contexts/AppDataContext';
import { StatCard } from '../components/dashboard/StatCard';
import { TaskItem } from '../components/tasks/TaskItem';
import { TaskModal } from '../components/tasks/TaskModal';
import { EmptyState } from '../components/ui/EmptyState';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Card } from '../components/ui/Card';
import { computeStreak } from '../utils/streak';
import { minutesToLabel, todayISO, getLastNDates, weekdayShort } from '../utils/date';
import type { Task } from '../types';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

export function Dashboard() {
  const { tasks, subjects, studySessions, toggleTaskCompleted } = useAppData();
  const [editingTask, setEditingTask] = useState<Task | null | undefined>(undefined);

  const today = todayISO();
  const todayTasks = useMemo(
    () => tasks.filter((t) => t.dueDate === today).sort((a, b) => Number(a.completed) - Number(b.completed)),
    [tasks, today]
  );
  const upcomingTasks = useMemo(
    () =>
      tasks
        .filter((t) => !t.completed && t.dueDate && t.dueDate > today)
        .sort((a, b) => (a.dueDate! < b.dueDate! ? -1 : 1))
        .slice(0, 5),
    [tasks, today]
  );

  const pendingCount = tasks.filter((t) => !t.completed).length;

  const weekMinutes = useMemo(() => {
    const last7 = getLastNDates(7);
    const set = new Set(last7);
    return studySessions
      .filter((s) => set.has(s.date))
      .reduce((sum, s) => sum + s.duration, 0);
  }, [studySessions]);

  const { currentStreak } = useMemo(() => computeStreak(studySessions), [studySessions]);

  const overallProgress = useMemo(() => {
    if (subjects.length === 0) return 0;
    return Math.round(subjects.reduce((sum, s) => sum + s.progress, 0) / subjects.length);
  }, [subjects]);

  const chartData = useMemo(() => {
    const last7 = getLastNDates(7);
    return last7.map((date) => {
      const minutes = studySessions.filter((s) => s.date === date).reduce((sum, s) => sum + s.duration, 0);
      const [, m, d] = date.split('-');
      const dateObj = new Date(Number(date.slice(0, 4)), Number(m) - 1, Number(d));
      return { date, label: weekdayShort(dateObj), minutes };
    });
  }, [studySessions]);

  return (
    <div className="flex flex-col gap-6">
      <p className="text-sm text-slate-400">Seu espaço de estudos, organizado para hoje.</p>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard icon={ListTodo} label="Tarefas pendentes" value={String(pendingCount)} accent="#63856f" />
        <StatCard icon={Clock3} label="Estudadas esta semana" value={minutesToLabel(weekMinutes)} accent="#839a91" />
        <StatCard icon={Flame} label="Sequência atual" value={`${currentStreak} dia${currentStreak === 1 ? '' : 's'}`} accent="#fb923c" />
        <StatCard icon={TrendingUp} label="Progresso geral" value={`${overallProgress}%`} accent="#738d72" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-200">Estudo nos últimos 7 dias</h2>
          </div>
          <div className="h-48 w-full sm:h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis dataKey="label" stroke="var(--chart-text)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--chart-text)" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  cursor={{ fill: 'var(--chart-hover)' }}
                  contentStyle={{ background: 'var(--chart-surface)', color: 'var(--color-slate-200)', border: '1px solid var(--chart-grid)', borderRadius: 12, fontSize: 12 }}
                  labelStyle={{ color: 'var(--color-slate-200)' }}
                  formatter={(value) => [minutesToLabel(Number(value)), 'Estudado']}
                />
                <Bar dataKey="minutes" fill="#63856f" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h2 className="mb-4 text-sm font-semibold text-slate-200">Progresso por matéria</h2>
          {subjects.length === 0 ? (
            <p className="text-xs text-slate-500">Nenhuma matéria cadastrada ainda.</p>
          ) : (
            <div className="flex flex-col gap-4">
              {subjects.map((s) => (
                <div key={s.id}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="text-slate-300">{s.name}</span>
                    <span className="text-slate-500">{s.progress}%</span>
                  </div>
                  <ProgressBar value={s.progress} color={s.color} />
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 text-sm font-semibold text-slate-200">Tarefas de hoje</h2>
          {todayTasks.length === 0 ? (
            <EmptyState
              icon={Sparkles}
              title="Você não tem tarefas por aqui"
              description="Que tal planejar seu próximo objetivo?"
            />
          ) : (
            <div className="flex flex-col gap-2">
              {todayTasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  subject={subjects.find((s) => s.id === task.subjectId)}
                  onToggle={toggleTaskCompleted}
                  onEdit={setEditingTask}
                  compact
                />
              ))}
            </div>
          )}
        </Card>

        <Card>
          <h2 className="mb-4 text-sm font-semibold text-slate-200">Próximas tarefas</h2>
          {upcomingTasks.length === 0 ? (
            <EmptyState icon={Sparkles} title="Nada agendado por enquanto" />
          ) : (
            <div className="flex flex-col gap-2">
              {upcomingTasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  subject={subjects.find((s) => s.id === task.subjectId)}
                  onToggle={toggleTaskCompleted}
                  onEdit={setEditingTask}
                  compact
                />
              ))}
            </div>
          )}
        </Card>
      </div>

      <TaskModal open={editingTask !== undefined} onClose={() => setEditingTask(undefined)} taskToEdit={editingTask} />
    </div>
  );
}
