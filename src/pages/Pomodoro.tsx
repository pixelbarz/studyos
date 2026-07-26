import { Play, Pause, RotateCcw, SkipForward } from 'lucide-react';
import { usePomodoro } from '../contexts/PomodoroContext';
import { useAppData } from '../contexts/AppDataContext';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Select } from '../components/ui/Select';

const MODE_LABELS = {
  foco: 'Foco',
  pausaCurta: 'Pausa curta',
  pausaLonga: 'Pausa longa',
};

const MODE_COLORS = {
  foco: '#818cf8',
  pausaCurta: '#34d399',
  pausaLonga: '#38bdf8',
};

function formatTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function Pomodoro() {
  const { subjects } = useAppData();
  const {
    mode,
    isRunning,
    secondsLeft,
    sessionsCompleted,
    subjectId,
    progressPercent,
    start,
    pause,
    reset,
    skip,
    setSubjectId,
  } = usePomodoro();

  const color = MODE_COLORS[mode];
  const radius = 120;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (progressPercent / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-8 py-4">
      <div className="flex items-center gap-2">
        {(['foco', 'pausaCurta', 'pausaLonga'] as const).map((m) => (
          <span
            key={m}
            className={`rounded-full px-3 py-1 text-xs font-medium transition ${
              mode === m ? 'text-white' : 'text-slate-500'
            }`}
            style={{ backgroundColor: mode === m ? MODE_COLORS[m] : 'transparent' }}
          >
            {MODE_LABELS[m]}
          </span>
        ))}
      </div>

      <div className="relative flex h-72 w-72 items-center justify-center sm:h-80 sm:w-80">
        <svg viewBox="0 0 260 260" className="h-full w-full -rotate-90">
          <circle cx="130" cy="130" r={radius} fill="none" stroke="#1e293b" strokeWidth="10" />
          <circle
            cx="130"
            cy="130"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            style={{ transition: 'stroke-dashoffset 1s linear' }}
          />
        </svg>
        <div className="absolute flex flex-col items-center gap-1">
          <span className="text-5xl font-semibold tabular-nums text-slate-100 sm:text-6xl">
            {formatTime(secondsLeft)}
          </span>
          <span className="text-xs text-slate-500">Sessão {sessionsCompleted + 1}</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Button variant="secondary" size="lg" onClick={reset} aria-label="Reiniciar">
          <RotateCcw size={20} />
        </Button>
        <Button
          size="lg"
          className="h-16 w-16 rounded-full !p-0"
          onClick={isRunning ? pause : start}
          aria-label={isRunning ? 'Pausar' : 'Iniciar'}
        >
          {isRunning ? <Pause size={24} /> : <Play size={24} className="ml-0.5" />}
        </Button>
        <Button variant="secondary" size="lg" onClick={skip} aria-label="Pular sessão">
          <SkipForward size={20} />
        </Button>
      </div>

      <Card className="w-full max-w-xs">
        <Select
          label="Matéria em foco"
          value={subjectId ?? ''}
          onChange={(e) => setSubjectId(e.target.value || null)}
          disabled={mode !== 'foco'}
        >
          <option value="">Nenhuma</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </Select>
      </Card>
    </div>
  );
}
