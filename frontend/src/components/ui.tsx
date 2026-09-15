import React, { useEffect, useId, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, X } from 'lucide-react';

/* ------------------------------------------------------------------ */
/* Shared light-system primitives (Stitch-aligned)                     */
/* ------------------------------------------------------------------ */

export const cardCls =
  'card-surface rounded-2xl';

export const inputCls =
  'w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/15';

/** Compact variant of inputCls without `w-full` — for inline filters and toolbar controls. */
export const inputCompactCls =
  'px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/15';

export const labelCls =
  'block text-xs font-semibold text-slate-600 mb-1.5';

export const btnPrimary =
  'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-primary-text text-sm font-semibold hover:bg-primary-hover active:scale-[0.99] transition-all disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/70 focus-visible:ring-offset-2';

export const btnOutline =
  'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-400 active:scale-[0.99] transition-all disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50';

export const btnGhost =
  'inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50';

export const btnDanger =
  'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-red-600 text-white text-sm font-semibold hover:bg-red-700 active:scale-[0.99] transition-all disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/70 focus-visible:ring-offset-2';

/** Compact outline button for dense card actions (same vocabulary as btnOutline). */
export const btnOutlineSm =
  'inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-400 active:scale-[0.99] transition-all disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50';

/* ------------------------------------------------------------------ */
/* BackButton — standardized return navigation                         */
/* ------------------------------------------------------------------ */
export const btnLight =
  'inline-flex items-center justify-center gap-2 rounded-lg border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-white/20 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-primary';

export function PageHeader({ title, description, icon, action, className = '' }: { title: React.ReactNode; description?: React.ReactNode; icon?: React.ReactNode; action?: React.ReactNode; className?: string }) {
  return (
    <section className={`overflow-hidden rounded-2xl bg-slate-950 px-5 py-5 text-white shadow-[0_18px_35px_rgba(15,23,42,0.18)] sm:px-6 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          {icon && <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white">{icon}</span>}
          <div className="min-w-0">
            <h2 className="text-lg font-bold tracking-tight text-white sm:text-xl">{title}</h2>
            {description && <p className="mt-1 text-sm text-slate-300">{description}</p>}
          </div>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </section>
  );
}

export function BackButton({
  to,
  label = 'Voltar',
  className = '',
}: {
  to?: string;
  label?: string;
  className?: string;
}) {
  const navigate = useNavigate();

  return (
    <button
      type="button"
      onClick={() => (to ? navigate(to) : navigate(-1))}
      className={`inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 px-3 py-2 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${className}`}
    >
      <ArrowLeft size={16} />
      {label}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Card                                                                */
/* ------------------------------------------------------------------ */
export function Card({
  className = '',
  children,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`${cardCls} ${className}`} {...rest}>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Skeleton primitives — brand-aware loading placeholders              */
/* ------------------------------------------------------------------ */
export function SkeletonBlock({
  className = '',
}: {
  className?: string;
}) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-primary/[0.08] border border-primary/10 ${className}`}
      aria-hidden="true"
    />
  );
}

export function SkeletonCard({
  className = '',
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <Card className={`p-5 border-primary/15 bg-primary/[0.04] ${className}`}>
      {children ?? (
        <div className="space-y-3">
          <SkeletonBlock className="h-3 w-24" />
          <SkeletonBlock className="h-8 w-32" />
          <SkeletonBlock className="h-3 w-20" />
        </div>
      )}
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Semantic accent tones (brand blue + status hues)                    */
/* ------------------------------------------------------------------ */
export type AccentTone = 'blue' | 'emerald' | 'amber' | 'violet' | 'red' | 'slate';

/** Icon-chip / tint surface per tone. Blue uses the brand primary so it adapts to each empresa's palette. */
const ACCENT_CHIP: Record<AccentTone, string> = {
  blue: 'bg-primary/10 text-primary',
  emerald: 'bg-emerald-50 text-emerald-600',
  amber: 'bg-amber-50 text-amber-600',
  violet: 'bg-violet-50 text-violet-600',
  red: 'bg-red-50 text-red-600',
  slate: 'bg-slate-100 text-slate-500',
};

const ACCENT_BORDER: Record<AccentTone, string> = {
  blue: 'border-t-primary',
  emerald: 'border-t-emerald-500',
  amber: 'border-t-amber-500',
  violet: 'border-t-violet-500',
  red: 'border-t-red-500',
  slate: 'border-t-slate-400',
};

const ACCENT_SURFACE: Record<AccentTone, string> = {
  blue: 'bg-primary/[0.08] border-primary/25',
  emerald: 'bg-emerald-50/90 border-emerald-200',
  amber: 'bg-amber-50/90 border-amber-200',
  violet: 'bg-violet-50/90 border-violet-200',
  red: 'bg-red-50/90 border-red-200',
  slate: 'bg-slate-50/90 border-slate-200',
};

const ACCENT_VALUE: Record<AccentTone, string> = {
  blue: 'text-primary',
  emerald: 'text-emerald-700',
  amber: 'text-amber-700',
  violet: 'text-violet-700',
  red: 'text-red-700',
  slate: 'text-slate-700',
};

/** Colored icon chip used inside metric cards and quick actions. */
export function IconChip({
  tone = 'blue',
  className = '',
  children,
}: {
  tone?: AccentTone;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center justify-center size-8 rounded-lg flex-shrink-0 ${ACCENT_CHIP[tone]} ${className}`}
      aria-hidden="true"
    >
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* MetricCard — semantic-tone KPI card                                 */
/* ------------------------------------------------------------------ */
export function MetricCard({
  label,
  value,
  sub,
  icon,
  tone = 'blue',
  className = '',
}: {
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  icon: React.ReactNode;
  tone?: AccentTone;
  className?: string;
}) {
  return (
    <Card className={`p-5 border-t-4 ${ACCENT_BORDER[tone]} ${ACCENT_SURFACE[tone]} shadow-[0_14px_30px_rgba(15,23,42,0.08)] ${className}`}>
      <div className="flex items-center justify-between gap-2 mb-3">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{label}</p>
        <IconChip tone={tone}>{icon}</IconChip>
      </div>
      <p className={`text-3xl font-extrabold tracking-tight ${ACCENT_VALUE[tone]} capitalize truncate`}>{value}</p>
      {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* SectionHeading — scannable corporate section title + optional action */
/* ------------------------------------------------------------------ */
export function SectionHeading({
  title,
  description,
  action,
  className = '',
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex flex-wrap items-center justify-between gap-3 ${className}`}>
      <div>
        <h2 className="text-sm font-bold tracking-tight text-slate-900">{title}</h2>
        {description && <p className="mt-0.5 text-xs text-slate-500">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Table primitives — consistent corporate header styling              */
/* ------------------------------------------------------------------ */
export const theadCls = 'bg-slate-50/70 border-b border-slate-200';
export const thCls = 'px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 whitespace-nowrap';

/* ------------------------------------------------------------------ */
/* Quick action tiles                                                  */
/* ------------------------------------------------------------------ */
export const quickActionCls =
  'group p-5 card-surface border-primary/15 flex items-center justify-between cursor-pointer text-left hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md active:scale-[0.99] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50';

export const quickActionPrimaryCls =
  'group p-5 bg-primary text-primary-text rounded-xl flex items-center justify-between cursor-pointer text-left shadow-sm hover:bg-primary-hover active:scale-[0.99] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/70 focus-visible:ring-offset-2';

/* ------------------------------------------------------------------ */
/* StatusPill — clean enterprise status markers                        */
/* ------------------------------------------------------------------ */
type PillTone = 'primary' | 'green' | 'amber' | 'red' | 'neutral' | 'purple';

const PILL_TONES: Record<PillTone, string> = {
  primary: 'bg-primary/10 text-primary border-primary/25',
  green: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  amber: 'bg-amber-50 text-amber-700 border-amber-200',
  red: 'bg-red-50 text-red-700 border-red-200',
  neutral: 'bg-slate-100 text-slate-600 border-slate-200',
  purple: 'bg-violet-50 text-violet-700 border-violet-200',
};

export function StatusPill({
  tone = 'neutral',
  dot = false,
  className = '',
  children,
}: {
  tone?: PillTone;
  dot?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border whitespace-nowrap ${PILL_TONES[tone]} ${className}`}
    >
      {dot && <span className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Avatar — initials circle                                            */
/* ------------------------------------------------------------------ */
export function Avatar({
  name,
  className = '',
  style,
}: {
  name: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
  return (
    <div
      className={`size-9 rounded-full flex items-center justify-center text-xs font-bold bg-primary/10 text-primary flex-shrink-0 ${className}`}
      style={style}
      aria-hidden="true"
    >
      {initials || '?'}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Modal — compact white modal (Stitch "Add Employee Modal" language)  */
/* ------------------------------------------------------------------ */
export function Modal({
  title,
  onClose,
  children,
  maxWidth = 'max-w-md',
}: {
  title: React.ReactNode;
  onClose: () => void;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  const titleId = useId();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    previousFocusRef.current = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;

    const frame = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('keydown', handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className={`w-full ${maxWidth} bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 id={titleId} className="text-base font-semibold text-slate-900">{title}</h2>
          <button
            ref={closeButtonRef}
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            aria-label="Fechar"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Spinner                                                            */
/* ------------------------------------------------------------------ */
export function Spinner({ className = '' }: { className?: string }) {
  return (
    <div
      className={`size-8 border-2 border-primary border-t-transparent rounded-full animate-spin ${className}`}
      role="status"
      aria-label="Carregando"
    />
  );
}
