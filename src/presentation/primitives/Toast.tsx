export type ToastTone = 'pass' | 'warn' | 'fail';

export interface ToastMessage {
  readonly id: string;
  readonly tone: ToastTone;
  readonly title: string;
  readonly description: string;
}

export interface ToastProps {
  readonly toast: ToastMessage | null;
  readonly onDismiss: () => void;
}

const TOAST_STYLES: Record<
  ToastTone,
  { readonly box: string; readonly fg: string; readonly sym: string }
> = {
  pass: { box: 'bg-[#ECFDF5] border-[#A7F3D0]', fg: 'text-[#166534]', sym: '✓' },
  warn: { box: 'bg-[#FFFBEB] border-[#FDE68A]', fg: 'text-[#B45309]', sym: '!' },
  fail: { box: 'bg-[#FEF2F2] border-[#FECACA]', fg: 'text-[#B91C1C]', sym: '×' },
};

export function Toast({ toast, onDismiss }: ToastProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="fixed right-4 bottom-4 z-50 w-[calc(100%-2rem)] max-w-sm"
    >
      {toast !== null ? (
        <div
          style={{ borderRadius: 'var(--rakit-radius-md)' }}
          className={`flex items-start justify-between gap-3 border p-3.5 shadow-lg ${TOAST_STYLES[toast.tone].box}`}
        >
          <div className="flex items-start gap-2.5">
            <span
              aria-hidden="true"
              className={`mt-0.5 text-sm font-bold ${TOAST_STYLES[toast.tone].fg}`}
            >
              {TOAST_STYLES[toast.tone].sym}
            </span>
            <div>
              <p className={`font-display text-xs font-bold ${TOAST_STYLES[toast.tone].fg}`}>
                {toast.title}
              </p>
              <p className="mt-0.5 text-xs text-[#52525B]">{toast.description}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Tutup notifikasi"
            className="shrink-0 rounded px-1.5 py-0.5 text-xs font-semibold text-[#52525B] hover:text-[#0A0A0A]"
          >
            ×
          </button>
        </div>
      ) : null}
    </div>
  );
}
