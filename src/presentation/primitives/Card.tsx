import type { HTMLAttributes, ReactNode } from 'react';

export type CardVariant = 'bordered' | 'elevated' | 'interactive';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  readonly variant?: CardVariant;
  readonly children: ReactNode;
}

const CARD_CLASSES: Record<CardVariant, string> = {
  bordered: 'border border-[#E5E7EB] bg-white',
  elevated: 'border border-[#E5E7EB] bg-white shadow-[0_4px_14px_rgba(10,10,10,0.06)]',
  interactive:
    'border border-[#E5E7EB] bg-white transition-colors hover:border-[var(--rakit-brand-200)] hover:bg-[var(--rakit-brand-50)]/30',
};

export function Card({ variant = 'bordered', className = '', children, ...rest }: CardProps) {
  return (
    <div
      style={{ borderRadius: 'calc(var(--rakit-radius-md) + 4px)' }}
      className={`p-5 ${CARD_CLASSES[variant]} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
