import { useEffect, useState } from 'react';
import type { Subject } from '../../types';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { useAppData } from '../../contexts/AppDataContext';

interface SubjectModalProps {
  open: boolean;
  onClose: () => void;
  subjectToEdit?: Subject | null;
}

const COLOR_OPTIONS = [
  '#818cf8', // indigo
  '#f472b6', // pink
  '#fb923c', // orange
  '#34d399', // emerald
  '#38bdf8', // sky
  '#facc15', // yellow
  '#a78bfa', // violet
  '#fb7185', // rose
];

export function SubjectModal({ open, onClose, subjectToEdit }: SubjectModalProps) {
  const { addSubject, editSubject } = useAppData();
  const [name, setName] = useState('');
  const [color, setColor] = useState(COLOR_OPTIONS[0]);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!open) return;
    if (subjectToEdit) {
      setName(subjectToEdit.name);
      setColor(subjectToEdit.color);
      setProgress(subjectToEdit.progress);
    } else {
      setName('');
      setColor(COLOR_OPTIONS[Math.floor(Math.random() * COLOR_OPTIONS.length)]);
      setProgress(0);
    }
  }, [open, subjectToEdit]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (subjectToEdit) {
      await editSubject(subjectToEdit.id, { name: name.trim(), color, progress });
    } else {
      await addSubject({ name: name.trim(), color, progress });
    }
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={subjectToEdit ? 'Editar matéria' : 'Nova matéria'}>
      <form id="subject-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          id="subject-name"
          label="Nome"
          placeholder="Ex: Química"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          autoFocus
        />
        <div>
          <p className="mb-1.5 text-xs font-medium text-slate-400">Cor</p>
          <div className="flex flex-wrap gap-2">
            {COLOR_OPTIONS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={`h-8 w-8 rounded-full transition ${color === c ? 'ring-2 ring-offset-2 ring-offset-slate-900' : ''}`}
                style={{ backgroundColor: c, ...(color === c ? { boxShadow: `0 0 0 2px ${c}` } : {}) }}
                aria-label={`Selecionar cor ${c}`}
              />
            ))}
          </div>
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-400">
            <span>Progresso inicial</span>
            <span>{progress}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={progress}
            onChange={(e) => setProgress(Number(e.target.value))}
            className="w-full accent-indigo-500"
          />
        </div>
      </form>
      <div className="mt-5 flex items-center justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" form="subject-form">
          {subjectToEdit ? 'Salvar alterações' : 'Criar matéria'}
        </Button>
      </div>
    </Modal>
  );
}
