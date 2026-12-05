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
  foco: '#63856f',
  pausaCurta: '#738d72',
  pausaLonga: '#839a91',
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
    setMode,
  } = usePomodoro();

  const color = MODE_COLORS[mode];
  const radius = 120;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (progressPercent / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-6 py-2 sm:gap-8 sm:py-4">
      <div className="flex items-center gap-2">
        {(['foco', 'pausaCurta', 'pausaLonga'] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`rounded-full px-3 py-1 text-xs font-medium transition ${
              mode === m ? 'text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
            style={{ backgroundColor: mode === m ? MODE_COLORS[m] : 'transparent' }}
            title="Trocar modo"
          >
            {MODE_LABELS[m]}
          </button>
        ))}
      </div>

      <div className="relative flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72 lg:h-80 lg:w-80">
        <svg viewBox="0 0 260 260" className="h-full w-full -rotate-90">
          <circle cx="130" cy="130" r={radius} fill="none" stroke="var(--chart-grid)" strokeWidth="10" />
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
          <span className="text-4xl font-semibold tabular-nums text-slate-100 sm:text-5xl lg:text-6xl">
            {formatTime(secondsLeft)}
          </span>
          <span className="text-xs text-slate-500">Sessão {sessionsCompleted + 1}</span>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <Button variant="secondary" size="lg" onClick={reset} aria-label="Reiniciar">
          <RotateCcw size={18} className="sm:w-5 sm:h-5" />
        </Button>
        <Button
          size="lg"
          className="h-14 w-14 rounded-full !p-0 sm:h-16 sm:w-16"
          onClick={isRunning ? pause : start}
          aria-label={isRunning ? 'Pausar' : 'Iniciar'}
        >
          {isRunning ? <Pause size={22} className="sm:w-6 sm:h-6" /> : <Play size={22} className="ml-0.5 sm:w-6 sm:h-6" />}
        </Button>
        <Button variant="secondary" size="lg" onClick={skip} aria-label="Pular sessão">
          <SkipForward size={18} className="sm:w-5 sm:h-5" />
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
