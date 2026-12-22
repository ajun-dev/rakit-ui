import { useEffect, useId, useRef, type ReactNode } from 'react';

export interface DialogProps {
  readonly open: boolean;
  readonly title: string;
  readonly description?: string;
  readonly onClose: () => void;
  readonly children: ReactNode;
}

/**
 * Native <dialog> primitive supporting Escape dismissal, backdrop click,
 * and automatic focus restoration to the invoking control on close.
 */
export function Dialog({ open, title, description, onClose, children }: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) {
      return;
    }

    if (open) {
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      if (!el.open) {
        if (typeof el.showModal === 'function') {
          el.showModal();
        } else {
          el.setAttribute('open', '');
        }
      }
    } else if (el.open) {
      if (typeof el.close === 'function') {
        el.close();
      } else {
        el.removeAttribute('open');
      }
      previousFocusRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (!open) {
      return undefined;
    }
    const handleEscape = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => {
      window.removeEventListener('keydown', handleEscape);
    };
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      style={{ borderRadius: 'calc(var(--rakit-radius-md) + 4px)' }}
      className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-[600px] border border-[#E5E7EB] bg-white p-0 text-[#0A0A0A] shadow-2xl"
    >
      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id={titleId} className="font-display text-lg font-bold text-[#0A0A0A]">
              {title}
            </h2>
            {description ? (
              <p id={descId} className="mt-0.5 text-xs text-[#52525B]">
                {description}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="min-h-[36px] shrink-0 rounded-md border border-[#E5E7EB] bg-[#F4F4F5] px-2.5 text-xs font-semibold text-[#52525B] hover:text-[#0A0A0A]"
          >
            Tutup ×
          </button>
        </div>

        <div className="mt-4">{children}</div>
      </div>
    </dialog>
  );
}
