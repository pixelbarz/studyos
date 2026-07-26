import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-800 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-800/60 text-slate-500">
        <Icon size={22} />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-medium text-slate-300">{title}</p>
        {description && <p className="max-w-xs text-xs text-slate-500">{description}</p>}
      </div>
      {action}
    </div>
  );
}
