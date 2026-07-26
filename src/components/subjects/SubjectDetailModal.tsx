import type { Subject } from '../../types';
import { Modal } from '../ui/Modal';
import { ProgressBar } from '../ui/ProgressBar';
import { useAppData } from '../../contexts/AppDataContext';
import { minutesToLabel, formatShortDate } from '../../utils/date';
import { TaskItem } from '../tasks/TaskItem';

interface SubjectDetailModalProps {
  subject: Subject | null;
  onClose: () => void;
}

export function SubjectDetailModal({ subject, onClose }: SubjectDetailModalProps) {
  const { tasks, studySessions, toggleTaskCompleted } = useAppData();

  if (!subject) return null;

  const relatedTasks = tasks.filter((t) => t.subjectId === subject.id);
  const relatedSessions = studySessions
    .filter((s) => s.subjectId === subject.id)
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 8);

  return (
    <Modal open={!!subject} onClose={onClose} title={subject.name}>
      <div className="flex flex-col gap-5">
        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs text-slate-500">
            <span>Progresso</span>
            <span>{subject.progress}%</span>
          </div>
          <ProgressBar value={subject.progress} color={subject.color} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-slate-800 bg-slate-800/30 p-3">
            <p className="text-lg font-semibold text-slate-100">{minutesToLabel(subject.totalStudyTime)}</p>
            <p className="text-xs text-slate-500">Tempo total estudado</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-800/30 p-3">
            <p className="text-lg font-semibold text-slate-100">{relatedTasks.length}</p>
            <p className="text-xs text-slate-500">Tarefas relacionadas</p>
          </div>
        </div>

        <div>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Tarefas</h3>
          {relatedTasks.length === 0 ? (
            <p className="text-xs text-slate-500">Nenhuma tarefa associada.</p>
          ) : (
            <div className="flex flex-col gap-2">
              {relatedTasks.map((task) => (
                <TaskItem key={task.id} task={task} onToggle={toggleTaskCompleted} compact />
              ))}
            </div>
          )}
        </div>

        <div>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Histórico de sessões</h3>
          {relatedSessions.length === 0 ? (
            <p className="text-xs text-slate-500">Nenhuma sessão registrada ainda.</p>
          ) : (
            <div className="flex flex-col gap-1.5">
              {relatedSessions.map((session) => (
                <div key={session.id} className="flex items-center justify-between rounded-lg bg-slate-800/30 px-3 py-2 text-xs">
                  <span className="text-slate-400">{formatShortDate(session.date)}</span>
                  <span className="text-slate-300">{minutesToLabel(session.duration)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
