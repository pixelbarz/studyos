import type { ReactNode } from 'react';
import type { Priority } from '../../types';

interface BadgeProps {
  children: ReactNode;
  color?: string;
  className?: string;
}

export function Badge({ children, color, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}
      style={
        color
          ? { backgroundColor: `${color}22`, color, border: `1px solid ${color}44` }
          : undefined
      }
    >
      {children}
    </span>
  );
}

const PRIORITY_STYLES: Record<Priority, string> = {
  alta: 'bg-rose-500/10 text-rose-400 border border-rose-500/20',
  media: 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
  baixa: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
};

const PRIORITY_LABELS: Record<Priority, string> = {
  alta: 'Alta',
  media: 'Média',
  baixa: 'Baixa',
};

export function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${PRIORITY_STYLES[priority]}`}>
      {PRIORITY_LABELS[priority]}
    </span>
  );
}
