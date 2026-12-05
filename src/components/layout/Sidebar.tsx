import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarDays,
  ListChecks,
  BookOpen,
  Timer,
  BarChart3,
  Settings,
  GraduationCap,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/planner', label: 'Planner', icon: CalendarDays },
  { to: '/tarefas', label: 'Tarefas', icon: ListChecks },
  { to: '/materias', label: 'Matérias', icon: BookOpen },
  { to: '/pomodoro', label: 'Pomodoro', icon: Timer },
  { to: '/estatisticas', label: 'Estatísticas', icon: BarChart3 },
  { to: '/configuracoes', label: 'Configurações', icon: Settings },
];

export function Sidebar() {
  return (
    <aside className="sidebar-surface hidden w-60 shrink-0 flex-col border-r border-slate-800/80 px-4 py-6 md:flex">
      <div className="mb-10 flex items-center gap-2.5 px-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-400">
          <GraduationCap size={20} />
        </div>
        <span className="text-lg font-semibold tracking-tight text-slate-100">StudyOS</span>
      </div>

      <nav aria-label="Navegação principal" className="flex flex-1 flex-col gap-1">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-indigo-500/10 text-indigo-300'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
              }`
            }
          >
            <item.icon size={18} />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-slate-700 px-2 pt-4 text-xs text-slate-500">
        Todos os dados ficam salvos apenas neste dispositivo.
      </div>
    </aside>
  );
}
