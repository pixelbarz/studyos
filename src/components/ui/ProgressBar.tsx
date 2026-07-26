interface ProgressBarProps {
  value: number; // 0-100
  color?: string;
  className?: string;
  trackClassName?: string;
}

export function ProgressBar({ value, color, className = '', trackClassName = '' }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <div className={`h-2 w-full overflow-hidden rounded-full bg-slate-800 ${trackClassName}`}>
      <div
        className={`h-full rounded-full transition-all duration-500 ease-out ${color ? '' : 'bg-indigo-500'} ${className}`}
        style={{ width: `${clamped}%`, backgroundColor: color }}
      />
    </div>
  );
}
