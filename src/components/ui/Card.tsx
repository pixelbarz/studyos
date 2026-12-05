import type { HTMLAttributes, ReactNode } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  hoverable?: boolean;
}

export function Card({ children, className = '', hoverable = false, ...rest }: CardProps) {
  return (
    <div
      className={`rounded-xl border border-slate-800 bg-slate-900 p-5 shadow-sm ${hoverable ? 'transition-colors duration-150 hover:border-slate-700' : ''} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
