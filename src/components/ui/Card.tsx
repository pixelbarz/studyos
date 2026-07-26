import type { HTMLAttributes, ReactNode } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  hoverable?: boolean;
}

export function Card({ children, className = '', hoverable = false, ...rest }: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5 shadow-sm backdrop-blur-sm ${hoverable ? 'transition-colors duration-150 hover:border-slate-700' : ''} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
