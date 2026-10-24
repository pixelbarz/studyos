import { useState } from 'react';
import { Plus, BookOpen } from 'lucide-react';
import { useAppData } from '../contexts/AppDataContext';
import { SubjectCard } from '../components/subjects/SubjectCard';
import { SubjectModal } from '../components/subjects/SubjectModal';
import { SubjectDetailModal } from '../components/subjects/SubjectDetailModal';
import { EmptyState } from '../components/ui/EmptyState';
import { Button } from '../components/ui/Button';
import type { Subject } from '../types';

export function Subjects() {
  const { subjects, tasks, removeSubject } = useAppData();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [detailSubject, setDetailSubject] = useState<Subject | null>(null);

  const openEdit = (subject: Subject) => {
    setEditingSubject(subject);
    setModalOpen(true);
  };

  const openNew = () => {
    setEditingSubject(null);
    setModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Tem certeza que deseja excluir esta matéria? As tarefas associadas não serão excluídas.')) {
      removeSubject(id);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-400">{subjects.length} matéria{subjects.length === 1 ? '' : 's'} cadastrada{subjects.length === 1 ? '' : 's'}</p>
        <Button onClick={openNew} size="sm" className="w-full sm:w-auto">
          <Plus size={16} />
          Nova matéria
        </Button>
      </div>

      {subjects.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="Nenhuma matéria cadastrada"
          description="Crie suas matérias para organizar tarefas e sessões de estudo."
          action={
            <Button size="sm" variant="secondary" onClick={openNew}>
              <Plus size={14} />
              Nova matéria
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((subject) => (
            <SubjectCard
              key={subject.id}
              subject={subject}
              taskCount={tasks.filter((t) => t.subjectId === subject.id).length}
              onEdit={openEdit}
              onDelete={handleDelete}
              onClick={setDetailSubject}
            />
          ))}
        </div>
      )}

      <SubjectModal open={modalOpen} onClose={() => setModalOpen(false)} subjectToEdit={editingSubject} />
      <SubjectDetailModal subject={detailSubject} onClose={() => setDetailSubject(null)} />
    </div>
  );
}
