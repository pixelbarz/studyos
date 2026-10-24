import { useMemo, useState } from 'react';
import { Search, Plus, ListTodo } from 'lucide-react';
import { useAppData } from '../contexts/AppDataContext';
import { TaskItem } from '../components/tasks/TaskItem';
import { TaskModal } from '../components/tasks/TaskModal';
import { EmptyState } from '../components/ui/EmptyState';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import type { Task, TaskFilter, TaskSort } from '../types';

const FILTERS: { value: TaskFilter; label: string }[] = [
  { value: 'todas', label: 'Todas' },
  { value: 'pendentes', label: 'Pendentes' },
  { value: 'concluidas', label: 'Concluídas' },
  { value: 'alta', label: 'Alta prioridade' },
];

const PRIORITY_WEIGHT: Record<Task['priority'], number> = { alta: 0, media: 1, baixa: 2 };

export function Tasks() {
  const { tasks, subjects, toggleTaskCompleted, removeTask } = useAppData();
  const [filter, setFilter] = useState<TaskFilter>('todas');
  const [sort, setSort] = useState<TaskSort>('data');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const filteredTasks = useMemo(() => {
    let list = [...tasks];

    if (filter === 'pendentes') list = list.filter((t) => !t.completed);
    if (filter === 'concluidas') list = list.filter((t) => t.completed);
    if (filter === 'alta') list = list.filter((t) => t.priority === 'alta');

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (t) => t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q)
      );
    }

    list.sort((a, b) => {
      if (sort === 'prioridade') return PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
      if (sort === 'criacao') return b.createdAt - a.createdAt;
      // data
      if (!a.dueDate && !b.dueDate) return 0;
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return a.dueDate < b.dueDate ? -1 : 1;
    });

    return list;
  }, [tasks, filter, sort, search]);

  const openEdit = (task: Task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const openNew = () => {
    setEditingTask(null);
    setModalOpen(true);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <Input
            placeholder="Buscar tarefas..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Button onClick={openNew} size="sm" className="w-full sm:w-auto">
          <Plus size={16} />
          Nova tarefa
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2 overflow-x-auto">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition whitespace-nowrap ${
                filter === f.value
                  ? 'bg-indigo-500 text-white'
                  : 'bg-slate-800/60 text-slate-400 hover:bg-slate-800'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as TaskSort)}
          className="h-9 rounded-xl border border-slate-700 bg-slate-800/60 px-3 text-xs text-slate-300 outline-none"
        >
          <option value="data">Ordenar por data</option>
          <option value="prioridade">Ordenar por prioridade</option>
          <option value="criacao">Ordenar por criação</option>
        </select>
      </div>

      {filteredTasks.length === 0 ? (
        <EmptyState
          icon={ListTodo}
          title="Nenhuma tarefa encontrada"
          description="Ajuste os filtros ou crie uma nova tarefa para começar."
          action={
            <Button size="sm" variant="secondary" onClick={openNew}>
              <Plus size={14} />
              Nova tarefa
            </Button>
          }
        />
      ) : (
        <div className="flex flex-col gap-2">
          {filteredTasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              subject={subjects.find((s) => s.id === task.subjectId)}
              onToggle={toggleTaskCompleted}
              onEdit={openEdit}
              onDelete={removeTask}
            />
          ))}
        </div>
      )}

      <TaskModal open={modalOpen} onClose={() => setModalOpen(false)} taskToEdit={editingTask} />
    </div>
  );
}
