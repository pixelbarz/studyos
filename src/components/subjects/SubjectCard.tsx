import { Pencil, Trash2, Clock } from 'lucide-react';
import type { Subject } from '../../types';
import { Card } from '../ui/Card';
import { ProgressBar } from '../ui/ProgressBar';
import { minutesToLabel } from '../../utils/date';

interface SubjectCardProps {
  subject: Subject;
  taskCount: number;
  onEdit: (subject: Subject) => void;
  onDelete: (id: string) => void;
  onClick?: (subject: Subject) => void;
}

export function SubjectCard({ subject, taskCount, onEdit, onDelete, onClick }: SubjectCardProps) {
  return (
    <Card
      hoverable
      className="flex cursor-pointer flex-col gap-4"
      onClick={() => onClick?.(subject)}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2.5">
          <span className="h-3 w-3 rounded-full" style={{ backgroundColor: subject.color }} />
          <h3 className="font-medium text-slate-100">{subject.name}</h3>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit(subject);
            }}
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-800 hover:text-slate-200"
            aria-label="Editar matéria"
          >
            <Pencil size={14} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(subject.id);
            }}
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-400"
            aria-label="Excluir matéria"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between text-xs text-slate-500">
          <span>Progresso</span>
          <span>{subject.progress}%</span>
        </div>
        <ProgressBar value={subject.progress} color={subject.color} />
      </div>

      <div className="flex items-center justify-between text-xs text-slate-500">
        <span className="inline-flex items-center gap-1">
          <Clock size={12} />
          {minutesToLabel(subject.totalStudyTime)}
        </span>
        <span>{taskCount} tarefa{taskCount === 1 ? '' : 's'}</span>
      </div>
    </Card>
  );
}
