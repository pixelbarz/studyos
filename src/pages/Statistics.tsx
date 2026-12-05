import { useMemo, useState } from 'react';
import { TrendingUp, TrendingDown, Flame, CheckCircle2, ListTodo, Plus, Target } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from 'recharts';
import { useAppData } from '../contexts/AppDataContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { StatCard } from '../components/dashboard/StatCard';
import { GoalCard, GoalModal } from '../components/dashboard/Goals';
import { computeStreak } from '../utils/streak';
import { computeGoalProgress } from '../utils/goals';
import { minutesToLabel, getLastNDates, weekdayShort, addDays, toISODate } from '../utils/date';
import type { Goal } from '../types';

export function Statistics() {
  const { subjects, tasks, studySessions, goals, removeGoal } = useAppData();
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);

  const { currentStreak, longestStreak, studiedDatesSet, daysStudiedThisMonth } = useMemo(
    () => computeStreak(studySessions),
    [studySessions]
  );

  const dailyChartData = useMemo(() => {
    return getLastNDates(7).map((date) => {
      const minutes = studySessions.filter((s) => s.date === date).reduce((sum, s) => sum + s.duration, 0);
      const [y, m, d] = date.split('-').map(Number);
      return { label: weekdayShort(new Date(y, m - 1, d)), minutes };
    });
  }, [studySessions]);

  const weeklyEvolutionData = useMemo(() => {
    const weeks: { label: string; minutes: number }[] = [];
    for (let w = 5; w >= 0; w -= 1) {
      const start = addDays(new Date(), -7 * w - 6);
      const end = addDays(new Date(), -7 * w);
      const startISO = toISODate(start);
      const endISO = toISODate(end);
      const minutes = studySessions
        .filter((s) => s.date >= startISO && s.date <= endISO)
        .reduce((sum, s) => sum + s.duration, 0);
      weeks.push({ label: `Sem ${6 - w}`, minutes });
    }
    return weeks;
  }, [studySessions]);

  const subjectDistribution = useMemo(() => {
    return subjects
      .map((s) => ({
        name: s.name,
        value: studySessions.filter((sess) => sess.subjectId === s.id).reduce((sum, sess) => sum + sess.duration, 0),
        color: s.color,
      }))
      .filter((s) => s.value > 0);
  }, [subjects, studySessions]);

  const completedTasks = tasks.filter((t) => t.completed).length;
  const pendingTasks = tasks.filter((t) => !t.completed).length;

  const thisWeekMinutes = dailyChartData.reduce((sum, d) => sum + d.minutes, 0);
  const lastWeekMinutes = useMemo(() => {
    const dates: string[] = [];
    for (let i = 13; i >= 7; i -= 1) dates.push(toISODate(addDays(new Date(), -i)));
    const set = new Set(dates);
    return studySessions.filter((s) => set.has(s.date)).reduce((sum, s) => sum + s.duration, 0);
  }, [studySessions]);

  const weekComparison = useMemo(() => {
    if (lastWeekMinutes === 0) return null;
    const diff = ((thisWeekMinutes - lastWeekMinutes) / lastWeekMinutes) * 100;
    return Math.round(diff);
  }, [thisWeekMinutes, lastWeekMinutes]);

  const calendarDays = useMemo(() => {
    const days: { date: Date; studied: boolean }[] = [];
    for (let i = 29; i >= 0; i -= 1) {
      const date = addDays(new Date(), -i);
      days.push({ date, studied: studiedDatesSet.has(toISODate(date)) });
    }
    return days;
  }, [studiedDatesSet]);

  return (
    <div className="flex flex-col gap-6">
      {weekComparison !== null && (
        <Card className="flex items-center gap-3 border-indigo-500/20 bg-indigo-500/[0.04]">
          <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${weekComparison >= 0 ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'}`}>
            {weekComparison >= 0 ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
          </div>
          <p className="text-sm text-slate-300">
            Você estudou <span className="font-semibold text-slate-100">{Math.abs(weekComparison)}%</span>{' '}
            {weekComparison >= 0 ? 'a mais' : 'a menos'} esta semana do que na semana passada.
          </p>
        </Card>
      )}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard icon={Flame} label="Sequência atual" value={`${currentStreak}d`} accent="#fb923c" />
        <StatCard icon={Flame} label="Maior sequência" value={`${longestStreak}d`} accent="#f472b6" />
        <StatCard icon={CheckCircle2} label="Tarefas concluídas" value={String(completedTasks)} accent="#738d72" />
        <StatCard icon={ListTodo} label="Tarefas pendentes" value={String(pendingTasks)} accent="#63856f" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 text-sm font-semibold text-slate-200">Horas estudadas por dia</h2>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyChartData} margin={{ left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis dataKey="label" stroke="var(--chart-text)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--chart-text)" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ background: 'var(--chart-surface)', color: 'var(--color-slate-200)', border: '1px solid var(--chart-grid)', borderRadius: 12, fontSize: 12 }}
                  formatter={(value) => [minutesToLabel(Number(value)), 'Estudado']}
                  cursor={{ fill: 'var(--chart-hover)' }}
                />
                <Bar dataKey="minutes" fill="#63856f" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h2 className="mb-4 text-sm font-semibold text-slate-200">Distribuição por matéria</h2>
          {subjectDistribution.length === 0 ? (
            <p className="flex h-56 items-center justify-center text-xs text-slate-500">
              Ainda não há sessões de estudo registradas.
            </p>
          ) : (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={subjectDistribution} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={3}>
                    {subjectDistribution.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: 'var(--chart-surface)', color: 'var(--color-slate-200)', border: '1px solid var(--chart-grid)', borderRadius: 12, fontSize: 12 }}
                    formatter={(value) => minutesToLabel(Number(value))}
                  />
                  <Legend wrapperStyle={{ fontSize: 12, color: 'var(--chart-text)' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      <Card>
        <h2 className="mb-4 text-sm font-semibold text-slate-200">Evolução semanal</h2>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={weeklyEvolutionData} margin={{ left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
              <XAxis dataKey="label" stroke="var(--chart-text)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--chart-text)" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{ background: 'var(--chart-surface)', color: 'var(--color-slate-200)', border: '1px solid var(--chart-grid)', borderRadius: 12, fontSize: 12 }}
                formatter={(value) => [minutesToLabel(Number(value)), 'Estudado']}
              />
              <Line type="monotone" dataKey="minutes" stroke="#839a91" strokeWidth={2.5} dot={{ r: 3, fill: '#839a91' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-200">Calendário de estudos</h2>
          <span className="text-xs text-slate-500">{daysStudiedThisMonth} dias estudados este mês</span>
        </div>
        <div className="grid grid-cols-10 gap-1.5 sm:grid-cols-15">
          {calendarDays.map(({ date, studied }) => (
            <div
              key={toISODate(date)}
              title={toISODate(date)}
              className={`aspect-square rounded-md ${studied ? 'bg-indigo-500' : 'bg-slate-800'}`}
            />
          ))}
        </div>
      </Card>
      <Card>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-200">Metas</h2>
          <Button size="sm" variant="secondary" onClick={() => { setEditingGoal(null); setGoalModalOpen(true); }}>
            <Plus size={14} />
            Nova meta
          </Button>
        </div>
        {goals.length === 0 ? (
          <EmptyState
            icon={Target}
            title="Nenhuma meta criada"
            description="Defina metas de estudo, como horas semanais ou tarefas concluídas."
          />
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {goals.map((goal) => (
              <GoalCard
                key={goal.id}
                goal={goal}
                progress={computeGoalProgress(goal, tasks, studySessions)}
                onEdit={(g) => { setEditingGoal(g); setGoalModalOpen(true); }}
                onDelete={removeGoal}
              />
            ))}
          </div>
        )}
      </Card>

      <GoalModal open={goalModalOpen} onClose={() => setGoalModalOpen(false)} goalToEdit={editingGoal} />
    </div>
  );
}
