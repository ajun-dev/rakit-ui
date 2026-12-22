import { Badge } from '../primitives/Badge';
import { Card } from '../primitives/Card';

const KEYBOARD_SPECS = [
  {
    component: 'Tabs (Roving tabIndex)',
    aria: 'role="tablist", role="tab", aria-selected, aria-controls, role="tabpanel"',
    keys: 'ArrowLeft · ArrowRight · Home · End',
  },
  {
    component: 'Dialog (Native <dialog>)',
    aria: 'showModal(), aria-labelledby, aria-describedby, focus restoration',
    keys: 'Tab · Shift+Tab · Escape',
  },
  {
    component: 'Toast (Live Region)',
    aria: 'role="status", aria-live="polite", aria-atomic="true"',
    keys: 'Tombol tutup aksesibel keyboard',
  },
  {
    component: 'TextField & SelectField',
    aria: 'label htmlFor, aria-invalid, aria-describedby, role="alert"',
    keys: 'Tab · Shift+Tab · ArrowUp / ArrowDown',
  },
  {
    component: 'Button (Loading / Disabled)',
    aria: 'aria-busy saat loading, atribut disabled native',
    keys: 'Enter · Space · Focus ring 2px',
  },
] as const;

export function AccessibilityView() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0A0A0A]">
          Daftar Uji Aksesibilitas Keyboard &amp; Pola W3C ARIA
        </h1>
        <p className="mt-1 text-sm text-[#52525B]">
          Spesifikasi interaksi keyboard dan semantik ARIA yang diverifikasi otomatis lewat Vitest +
          React Testing Library.
        </p>
      </div>

      <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
        <h2 className="font-display text-base font-bold text-[#0A0A0A]">
          Peta Pintasan Keyboard Standar W3C APG
        </h2>
        <ul className="mt-4 space-y-2.5">
          {KEYBOARD_SPECS.map((spec) => (
            <li
              key={spec.component}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E5E7EB] bg-[#FAFAFA] px-4 py-3"
            >
              <div>
                <p className="font-display text-sm font-semibold text-[#0A0A0A]">
                  {spec.component}
                </p>
                <p className="font-mono-code mt-0.5 text-[11px] text-[#52525B]">{spec.aria}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono-code rounded border border-[#D4D4D8] bg-white px-2.5 py-1 text-[11px] font-medium text-[#0A0A0A]">
                  {spec.keys}
                </span>
                <Badge tone="pass">Teruji RTL</Badge>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card variant="bordered" className="space-y-1.5">
          <p className="font-mono-code text-[11px] text-[var(--rakit-brand-700)]">
            WCAG 2.4.7 &amp; 2.4.11
          </p>
          <h3 className="font-display text-sm font-bold text-[#0A0A0A]">Focus Visible 2px</h3>
          <p className="text-xs leading-relaxed text-[#52525B]">
            Setiap tombol, tab, input, dan dialog menampilkan garis fokus kontras 2px dengan jarak
            offset jelas.
          </p>
        </Card>
        <Card variant="bordered" className="space-y-1.5">
          <p className="font-mono-code text-[11px] text-[var(--rakit-brand-700)]">
            WCAG 2.5.8 Level AA
          </p>
          <h3 className="font-display text-sm font-bold text-[#0A0A0A]">Target Sentuh Nyaman</h3>
          <p className="text-xs leading-relaxed text-[#52525B]">
            Kontrol interaktif primer dirancang dengan tinggi minimal 40–48px untuk akurasi sentuh
            dan klik.
          </p>
        </Card>
        <Card variant="bordered" className="space-y-1.5">
          <p className="font-mono-code text-[11px] text-[var(--rakit-brand-700)]">
            WCAG 1.4.1 Level A
          </p>
          <h3 className="font-display text-sm font-bold text-[#0A0A0A]">Non-Color Semantics</h3>
          <p className="text-xs leading-relaxed text-[#52525B]">
            Seluruh badge kontras dan toast menggabungkan simbol (✓ / ! / ×) dengan teks eksplisit.
          </p>
        </Card>
      </div>
    </div>
  );
}
