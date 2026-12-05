import { NavLink } from 'react-router-dom';
import { LayoutDashboard, CalendarDays, ListChecks, Timer, BarChart3 } from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Início', icon: LayoutDashboard, end: true },
  { to: '/planner', label: 'Planner', icon: CalendarDays },
  { to: '/tarefas', label: 'Tarefas', icon: ListChecks },
  { to: '/pomodoro', label: 'Foco', icon: Timer },
  { to: '/estatisticas', label: 'Stats', icon: BarChart3 },
];

export function MobileNav() {
  return (
    <nav aria-label="Navegação rápida" className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-slate-800/80 bg-slate-900 px-1 py-2 md:hidden">
      {NAV_ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 rounded-lg px-3 py-1.5 text-[10px] font-medium transition-colors ${
              isActive ? 'text-indigo-400' : 'text-slate-500'
            }`
          }
        >
          <item.icon size={19} />
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}
