import { Clock, Pencil, Trash2 } from 'lucide-react';
import type { Task, Subject } from '../../types';
import { PriorityBadge } from '../ui/Badge';
import { formatShortDate, isPast } from '../../utils/date';

interface TaskItemProps {
  task: Task;
  subject?: Subject;
  onToggle: (id: string) => void;
  onEdit?: (task: Task) => void;
  onDelete?: (id: string) => void;
  compact?: boolean;
}

export function TaskItem({ task, subject, onToggle, onEdit, onDelete, compact = false }: TaskItemProps) {
  const overdue = !task.completed && task.dueDate ? isPast(task.dueDate) : false;

  return (
    <div className="group flex items-start gap-3 rounded-xl border border-slate-800/70 bg-slate-900/40 px-3.5 py-3 transition hover:border-slate-700">
      <button
        onClick={() => onToggle(task.id)}
        aria-label={task.completed ? 'Marcar como pendente' : 'Marcar como concluída'}
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition ${
          task.completed
            ? 'border-indigo-500 bg-indigo-500 text-white'
            : 'border-slate-600 hover:border-indigo-400'
        }`}
      >
        {task.completed && (
          <svg viewBox="0 0 12 12" className="h-3 w-3 fill-none stroke-current stroke-[2.5]">
            <path d="M2 6l2.5 2.5L10 3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </button>

      <div className="min-w-0 flex-1">
        <p className={`text-sm font-medium ${task.completed ? 'text-slate-500 line-through' : 'text-slate-200'}`}>
          {task.title}
        </p>
        {!compact && task.description && (
          <p className="mt-0.5 truncate text-xs text-slate-500">{task.description}</p>
        )}
        <div className="mt-1.5 flex flex-wrap items-center gap-2">
          {subject && (
            <span
              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs"
              style={{ backgroundColor: `${subject.color}1a`, color: subject.color }}
            >
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: subject.color }} />
              {subject.name}
            </span>
          )}
          <PriorityBadge priority={task.priority} />
          {task.dueDate && (
            <span className={`inline-flex items-center gap-1 text-xs ${overdue ? 'text-rose-400' : 'text-slate-500'}`}>
              <Clock size={12} />
              {formatShortDate(task.dueDate)}
              {task.dueTime ? ` · ${task.dueTime}` : ''}
            </span>
          )}
        </div>
      </div>

      {(onEdit || onDelete) && (
        <div className="flex shrink-0 items-center gap-1 opacity-0 transition group-hover:opacity-100">
          {onEdit && (
            <button
              onClick={() => onEdit(task)}
              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-800 hover:text-slate-200"
              aria-label="Editar tarefa"
            >
              <Pencil size={14} />
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(task.id)}
              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-400"
              aria-label="Excluir tarefa"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
