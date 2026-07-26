import type { LucideIcon } from 'lucide-react';
import { Card } from '../ui/Card';

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: string;
  accent: string;
  hint?: string;
}

export function StatCard({ icon: Icon, label, value, accent, hint }: StatCardProps) {
  return (
    <Card hoverable className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div
          className="flex h-9 w-9 items-center justify-center rounded-xl"
          style={{ backgroundColor: `${accent}1a`, color: accent }}
        >
          <Icon size={18} />
        </div>
        {hint && <span className="text-xs text-slate-500">{hint}</span>}
      </div>
      <div>
        <p className="text-2xl font-semibold text-slate-100">{value}</p>
        <p className="text-xs text-slate-500">{label}</p>
      </div>
    </Card>
  );
}
