import { GraduationCap } from 'lucide-react';

export function LoadingScreen() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-950">
      <div className="flex h-14 w-14 animate-pulse items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-400">
        <GraduationCap size={28} />
      </div>
      <div className="flex flex-col items-center gap-1">
        <p className="text-sm font-medium text-slate-300">StudyOS</p>
        <p className="text-xs text-slate-500">Carregando seus dados...</p>
      </div>
      <div className="h-1 w-40 overflow-hidden rounded-full bg-slate-800">
        <div className="h-full w-1/3 animate-[loading_1.2s_ease-in-out_infinite] rounded-full bg-indigo-500" />
      </div>
    </div>
  );
}
