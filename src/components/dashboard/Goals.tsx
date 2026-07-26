import { useEffect, useState } from 'react';
import { Pencil, Trash2, Target } from 'lucide-react';
import type { Goal, GoalType } from '../../types';
import { Card } from '../ui/Card';
import { ProgressBar } from '../ui/ProgressBar';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';
import { useAppData } from '../../contexts/AppDataContext';

const TYPE_LABELS: Record<GoalType, string> = {
  horas: 'horas',
  tarefas: 'tarefas',
  sessoes: 'sessões',
};

interface GoalCardProps {
  goal: Goal;
  progress: number;
  onEdit: (goal: Goal) => void;
  onDelete: (id: string) => void;
}

export function GoalCard({ goal, progress, onEdit, onDelete }: GoalCardProps) {
  const percent = goal.target > 0 ? Math.min(100, (progress / goal.target) * 100) : 0;
  const completed = progress >= goal.target;
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400">
            <Target size={15} />
          </div>
          <p className="text-sm font-medium text-slate-200">{goal.title}</p>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => onEdit(goal)} className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-800 hover:text-slate-200" aria-label="Editar meta">
            <Pencil size={13} />
          </button>
          <button onClick={() => onDelete(goal.id)} className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-500/10 hover:text-rose-400" aria-label="Excluir meta">
            <Trash2 size={13} />
          </button>
        </div>
      </div>
      <div>
        <div className="mb-1.5 flex items-center justify-between text-xs text-slate-500">
          <span>
            {progress} / {goal.target} {TYPE_LABELS[goal.type]}
          </span>
          <span>{Math.round(percent)}%</span>
        </div>
        <ProgressBar value={percent} color={completed ? '#34d399' : undefined} />
      </div>
    </Card>
  );
}

interface GoalModalProps {
  open: boolean;
  onClose: () => void;
  goalToEdit?: Goal | null;
}

const EMPTY_GOAL_FORM = {
  title: '',
  type: 'horas' as GoalType,
  target: 10,
  subjectId: '',
  deadline: '',
};

export function GoalModal({ open, onClose, goalToEdit }: GoalModalProps) {
  const { subjects, addGoal, editGoal } = useAppData();
  const [form, setForm] = useState(EMPTY_GOAL_FORM);

  useEffect(() => {
    if (!open) return;
    if (goalToEdit) {
      setForm({
        title: goalToEdit.title,
        type: goalToEdit.type,
        target: goalToEdit.target,
        subjectId: goalToEdit.subjectId ?? '',
        deadline: goalToEdit.deadline ?? '',
      });
    } else {
      setForm(EMPTY_GOAL_FORM);
    }
  }, [open, goalToEdit]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || form.target <= 0) return;
    const payload = {
      title: form.title.trim(),
      type: form.type,
      target: form.target,
      subjectId: form.subjectId || null,
      deadline: form.deadline || null,
    };
    if (goalToEdit) {
      await editGoal(goalToEdit.id, payload);
    } else {
      await addGoal(payload);
    }
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={goalToEdit ? 'Editar meta' : 'Nova meta'}>
      <form id="goal-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          id="goal-title"
          label="Título"
          placeholder="Ex: Estudar 20 horas esta semana"
          value={form.title}
          onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          required
          autoFocus
        />
        <div className="grid grid-cols-2 gap-3">
          <Select
            id="goal-type"
            label="Tipo"
            value={form.type}
            onChange={(e) => setForm((f) => ({ ...f, type: e.target.value as GoalType }))}
          >
            <option value="horas">Horas estudadas</option>
            <option value="tarefas">Tarefas concluídas</option>
            <option value="sessoes">Sessões de estudo</option>
          </Select>
          <Input
            id="goal-target"
            type="number"
            min={1}
            label="Meta (quantidade)"
            value={form.target}
            onChange={(e) => setForm((f) => ({ ...f, target: Number(e.target.value) }))}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Select
            id="goal-subject"
            label="Matéria (opcional)"
            value={form.subjectId}
            onChange={(e) => setForm((f) => ({ ...f, subjectId: e.target.value }))}
          >
            <option value="">Todas</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </Select>
          <Input
            id="goal-deadline"
            type="date"
            label="Prazo (opcional)"
            value={form.deadline}
            onChange={(e) => setForm((f) => ({ ...f, deadline: e.target.value }))}
          />
        </div>
      </form>
      <div className="mt-5 flex items-center justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" form="goal-form">
          {goalToEdit ? 'Salvar alterações' : 'Criar meta'}
        </Button>
      </div>
    </Modal>
  );
}
