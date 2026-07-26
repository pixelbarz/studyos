import { useEffect, useState } from 'react';
import type { Task, Priority } from '../../types';
import { Modal } from '../ui/Modal';
import { Input, Textarea } from '../ui/Input';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';
import { useAppData } from '../../contexts/AppDataContext';

interface TaskModalProps {
  open: boolean;
  onClose: () => void;
  taskToEdit?: Task | null;
  defaultDueDate?: string | null;
}

const EMPTY_FORM = {
  title: '',
  description: '',
  subjectId: '',
  dueDate: '',
  dueTime: '',
  priority: 'media' as Priority,
};

export function TaskModal({ open, onClose, taskToEdit, defaultDueDate }: TaskModalProps) {
  const { subjects, addTask, editTask } = useAppData();
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (!open) return;
    if (taskToEdit) {
      setForm({
        title: taskToEdit.title,
        description: taskToEdit.description,
        subjectId: taskToEdit.subjectId ?? '',
        dueDate: taskToEdit.dueDate ?? '',
        dueTime: taskToEdit.dueTime ?? '',
        priority: taskToEdit.priority,
      });
    } else {
      setForm({ ...EMPTY_FORM, dueDate: defaultDueDate ?? '' });
    }
  }, [open, taskToEdit, defaultDueDate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      subjectId: form.subjectId || null,
      dueDate: form.dueDate || null,
      dueTime: form.dueTime || null,
      priority: form.priority,
      completed: taskToEdit?.completed ?? false,
    };

    if (taskToEdit) {
      await editTask(taskToEdit.id, payload);
    } else {
      await addTask(payload);
    }
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={taskToEdit ? 'Editar tarefa' : 'Nova tarefa'}>
      <form id="task-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          id="title"
          label="Título"
          placeholder="Ex: Revisar capítulo 3"
          value={form.title}
          onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          required
          autoFocus
        />
        <Textarea
          id="description"
          label="Descrição (opcional)"
          placeholder="Detalhes da tarefa"
          value={form.description}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
        />
        <div className="grid grid-cols-2 gap-3">
          <Select
            id="subjectId"
            label="Matéria"
            value={form.subjectId}
            onChange={(e) => setForm((f) => ({ ...f, subjectId: e.target.value }))}
          >
            <option value="">Nenhuma</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </Select>
          <Select
            id="priority"
            label="Prioridade"
            value={form.priority}
            onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value as Priority }))}
          >
            <option value="baixa">Baixa</option>
            <option value="media">Média</option>
            <option value="alta">Alta</option>
          </Select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Input
            id="dueDate"
            type="date"
            label="Data"
            value={form.dueDate}
            onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))}
          />
          <Input
            id="dueTime"
            type="time"
            label="Horário (opcional)"
            value={form.dueTime}
            onChange={(e) => setForm((f) => ({ ...f, dueTime: e.target.value }))}
          />
        </div>
      </form>
      <div className="mt-5 flex items-center justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" form="task-form">
          {taskToEdit ? 'Salvar alterações' : 'Criar tarefa'}
        </Button>
      </div>
    </Modal>
  );
}
