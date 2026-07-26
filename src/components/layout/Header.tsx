import { useState } from 'react';
import { Menu, Plus } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { formatFriendlyDate } from '../../utils/date';
import { Button } from '../ui/Button';
import { MobileDrawer } from './MobileDrawer';
import { TaskModal } from '../tasks/TaskModal';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 5) return 'Boa madrugada';
  if (hour < 12) return 'Bom dia';
  if (hour < 18) return 'Boa tarde';
  return 'Boa noite';
}

export function Header() {
  const { settings } = useAppData();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-slate-800/80 bg-slate-950/80 px-4 py-4 backdrop-blur-md sm:px-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setDrawerOpen(true)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 md:hidden"
            aria-label="Abrir menu"
          >
            <Menu size={20} />
          </button>
          <div>
            <h1 className="text-base font-semibold text-slate-100 sm:text-lg">
              {getGreeting()}, {settings.userName}
            </h1>
            <p className="text-xs capitalize text-slate-500">{formatFriendlyDate(new Date())}</p>
          </div>
        </div>

        <Button size="sm" onClick={() => setTaskModalOpen(true)} className="shrink-0">
          <Plus size={16} />
          <span className="hidden sm:inline">Nova tarefa</span>
        </Button>
      </header>

      <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
      <TaskModal open={taskModalOpen} onClose={() => setTaskModalOpen(false)} />
    </>
  );
}
