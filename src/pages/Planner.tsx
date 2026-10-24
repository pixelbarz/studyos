import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, CalendarDays } from 'lucide-react';
import { useAppData } from '../contexts/AppDataContext';
import { TaskModal } from '../components/tasks/TaskModal';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { getWeekDays, toISODate, weekdayLabel, todayISO, addDays } from '../utils/date';
import type { Task } from '../types';

export function Planner() {
  const { tasks } = useAppData();
  const [referenceDate, setReferenceDate] = useState(new Date());
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [newTaskDate, setNewTaskDate] = useState<string | null>(null);

  const weekDays = useMemo(() => getWeekDays(referenceDate), [referenceDate]);
  const today = todayISO();

  const tasksByDate = useMemo(() => {
    const map = new Map<string, Task[]>();
    for (const day of weekDays) {
      const iso = toISODate(day);
      map.set(
        iso,
        tasks
          .filter((t) => t.dueDate === iso)
          .sort((a, b) => Number(a.completed) - Number(b.completed))
      );
    }
    return map;
  }, [weekDays, tasks]);

  const openNewTask = (iso: string) => {
    setNewTaskDate(iso);
    setEditingTask(null);
    setModalOpen(true);
  };

  const openEditTask = (task: Task) => {
    setNewTaskDate(null);
    setEditingTask(task);
    setModalOpen(true);
  };

  const weekRangeLabel = `${weekDays[0].toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })} — ${weekDays[6].toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}`;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => setReferenceDate((d) => addDays(d, -7))} aria-label="Semana anterior">
            <ChevronLeft size={16} />
          </Button>
          <span className="text-sm font-medium text-slate-300 text-center">{weekRangeLabel}</span>
          <Button variant="ghost" size="sm" onClick={() => setReferenceDate((d) => addDays(d, 7))} aria-label="Próxima semana">
            <ChevronRight size={16} />
          </Button>
        </div>
        <Button variant="secondary" size="sm" onClick={() => setReferenceDate(new Date())} className="self-start sm:self-auto">
          Hoje
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-7">
        {weekDays.map((day) => {
          const iso = toISODate(day);
          const isToday = iso === today;
          const dayTasks = tasksByDate.get(iso) ?? [];
          return (
            <div
              key={iso}
              className={`flex flex-col gap-2 rounded-2xl border p-3 ${
                isToday ? 'border-indigo-500/40 bg-indigo-500/[0.04]' : 'border-slate-800/80 bg-slate-900/40'
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-xs font-medium ${isToday ? 'text-indigo-400' : 'text-slate-400'}`}>
                    {weekdayLabel(day).slice(0, 3)}
                  </p>
                  <p className={`text-lg font-semibold ${isToday ? 'text-indigo-300' : 'text-slate-200'}`}>
                    {day.getDate()}
                  </p>
                </div>
                <button
                  onClick={() => openNewTask(iso)}
                  className="rounded-lg p-1 text-slate-500 transition hover:bg-slate-800 hover:text-slate-200"
                  aria-label="Adicionar tarefa"
                >
                  <Plus size={15} />
                </button>
              </div>

              <div className="flex flex-col gap-1.5">
                {dayTasks.length === 0 ? (
                  <p className="py-2 text-center text-[11px] text-slate-600">Sem tarefas</p>
                ) : (
                  dayTasks.map((task) => (
                    <button
                      key={task.id}
                      onClick={() => openEditTask(task)}
                      className="w-full rounded-lg border border-slate-800 bg-slate-800/40 px-2.5 py-2 text-left transition hover:border-slate-700"
                    >
                      <p className={`truncate text-xs font-medium ${task.completed ? 'text-slate-500 line-through' : 'text-slate-200'}`}>
                        {task.title}
                      </p>
                      {task.dueTime && <p className="text-[10px] text-slate-500">{task.dueTime}</p>}
                    </button>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {tasks.filter((t) => weekDays.some((d) => toISODate(d) === t.dueDate)).length === 0 && (
        <EmptyState
          icon={CalendarDays}
          title="Semana livre por enquanto"
          description="Adicione tarefas em qualquer dia para planejar seus estudos."
        />
      )}

      <TaskModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        taskToEdit={editingTask}
        defaultDueDate={newTaskDate}
      />
    </div>
  );
}
