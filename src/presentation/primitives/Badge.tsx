import type { ReactNode } from 'react';

export type BadgeTone = 'pass' | 'warn' | 'fail' | 'brand' | 'neutral';

export interface BadgeProps {
  readonly tone?: BadgeTone;
  readonly children: ReactNode;
  readonly className?: string;
}

const TONE_MAP: Record<BadgeTone, { readonly classes: string; readonly symbol: string | null }> = {
  pass: { classes: 'bg-[#ECFDF5] text-[#166534] border-[#A7F3D0]', symbol: '✓' },
  warn: { classes: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]', symbol: '!' },
  fail: { classes: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]', symbol: '×' },
  brand: {
    classes:
      'bg-[var(--rakit-brand-50)] text-[var(--rakit-brand-700)] border-[var(--rakit-brand-200)]',
    symbol: null,
  },
  neutral: { classes: 'bg-[#F4F4F5] text-[#52525B] border-[#E5E7EB]', symbol: null },
};

export function Badge({ tone = 'neutral', children, className = '' }: BadgeProps) {
  const spec = TONE_MAP[tone];
  return (
    <span
      className={`font-mono-code inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${spec.classes} ${className}`}
    >
      {spec.symbol !== null ? <span aria-hidden="true">{spec.symbol}</span> : null}
      <span>{children}</span>
    </span>
  );
}
