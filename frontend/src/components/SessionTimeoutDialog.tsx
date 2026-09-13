import { useEffect, useRef } from 'react';

interface SessionTimeoutDialogProps {
  totalSeconds: number;
  secondsLeft: number;
  onStayActive: () => void;
  onTimeout: () => void;
}

const RADIUS = 28;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function SessionTimeoutDialog({
  totalSeconds,
  secondsLeft,
  onStayActive,
  onTimeout,
}: SessionTimeoutDialogProps) {
  const stayButtonRef = useRef<HTMLButtonElement>(null);
  const safeSecondsLeft = Math.max(0, Math.min(totalSeconds, secondsLeft));
  const ratio = totalSeconds > 0 ? safeSecondsLeft / totalSeconds : 0;
  const strokeDashoffset = CIRCUMFERENCE * (1 - ratio);

  useEffect(() => {
    stayButtonRef.current?.focus();
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4 backdrop-blur-sm"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="session-timeout-title"
      aria-describedby="session-timeout-description"
    >
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-2xl border border-primary/10">
        <div className="flex flex-col items-center gap-6 text-center">
          <div className="relative size-24">
            <svg
              width="96"
              height="96"
              viewBox="0 0 64 64"
              fill="none"
              className="rotate-[-90deg]"
              aria-hidden="true"
            >
              <circle cx="32" cy="32" r={RADIUS} stroke="#e2e8f0" strokeWidth="6" fill="none" />
              <circle
                cx="32"
                cy="32"
                r={RADIUS}
                stroke="var(--color-primary)"
                strokeWidth="6"
                fill="none"
                strokeDasharray={CIRCUMFERENCE}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                style={{ transition: 'stroke-dashoffset 1s linear' }}
              />
            </svg>
            <span
              className="absolute inset-0 flex items-center justify-center text-2xl font-extrabold tabular-nums"
              style={{ color: 'var(--color-primary)' }}
            >
              {safeSecondsLeft}
            </span>
          </div>

          <div className="space-y-2">
            <h2 id="session-timeout-title" className="text-lg font-bold text-slate-900">
              Sessão prestes a expirar
            </h2>
            <p id="session-timeout-description" className="text-sm leading-relaxed text-slate-500">
              Você ainda está aqui? Se não houver resposta, a sessão será encerrada automaticamente.
            </p>
          </div>

          <div className="grid w-full gap-3 sm:grid-cols-2">
            <button
              ref={stayButtonRef}
              type="button"
              onClick={onStayActive}
              className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-text transition-all hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2"
            >
              Continuar sessão
            </button>
            <button
              type="button"
              onClick={onTimeout}
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition-all hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300 focus-visible:ring-offset-2"
            >
              Sair agora
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
