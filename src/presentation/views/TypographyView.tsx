import { SPACING_SCALE } from '../../domain/tokens/typographyMath';
import type {
  BaseFontSize,
  ModularRatio,
  TokenWorkspace,
  TypographyStep,
} from '../../domain/tokens/types';

interface TypographyViewProps {
  readonly workspace: TokenWorkspace;
  readonly typographyScale: readonly TypographyStep[];
  readonly onChangeRatio: (ratio: ModularRatio) => void;
  readonly onChangeBaseSize: (size: BaseFontSize) => void;
}

const RATIOS: readonly { readonly value: ModularRatio; readonly label: string }[] = [
  { value: 1.125, label: '1.125 Major 2nd' },
  { value: 1.2, label: '1.200 Minor 3rd' },
  { value: 1.25, label: '1.250 Major 3rd' },
];

export function TypographyView({
  workspace,
  typographyScale,
  onChangeRatio,
  onChangeBaseSize,
}: TypographyViewProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0A0A0A]">
            Skala Tipografi Modular &amp; Ritme Spasi 4px / 8px
          </h1>
          <p className="mt-1 text-sm text-[#52525B]">
            Sesuaikan rasio skala dan ukuran font dasar untuk melihat hirarki editorial serta
            penggaris spasi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Pilih ukuran dasar" className="flex gap-1">
            {([14, 16] as const).map((sz) => (
              <button
                key={sz}
                type="button"
                aria-pressed={workspace.baseFontSize === sz}
                onClick={() => {
                  onChangeBaseSize(sz);
                }}
                className={`font-mono-code min-h-[38px] rounded-lg border px-3 text-xs font-semibold ${
                  workspace.baseFontSize === sz
                    ? 'border-[var(--rakit-brand-200)] bg-[var(--rakit-brand-50)] text-[var(--rakit-brand-700)]'
                    : 'border-[#E5E7EB] bg-white text-[#52525B]'
                }`}
              >
                Base {sz}px
              </button>
            ))}
          </div>

          <div role="group" aria-label="Pilih rasio modular" className="flex flex-wrap gap-1">
            {RATIOS.map((r) => (
              <button
                key={r.value}
                type="button"
                aria-pressed={workspace.modularRatio === r.value}
                onClick={() => {
                  onChangeRatio(r.value);
                }}
                className={`font-mono-code min-h-[38px] rounded-lg px-3 text-xs font-semibold ${
                  workspace.modularRatio === r.value
                    ? 'bg-[var(--rakit-brand-700)] text-white'
                    : 'border border-[#E5E7EB] bg-white text-[#52525B]'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Left: Typography Ladder */}
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 xl:col-span-7">
          <h2 className="font-display text-sm font-bold text-[#0A0A0A]">
            Hirarki Tipografi (Base {workspace.baseFontSize}px · Ratio{' '}
            {workspace.modularRatio.toFixed(3)})
          </h2>
          <div className="mt-4 divide-y divide-[#F4F4F5]">
            {typographyScale.map((step) => (
              <div key={step.id} className="py-3.5 first:pt-0 last:pb-0">
                <p className="font-mono-code tabular-nums text-[11px] font-medium text-[var(--rakit-brand-700)]">
                  {step.name} · {step.sizePx}px / {step.sizeRem}rem · LH {step.lineHeight} · W
                  {step.weight}
                </p>
                <p
                  style={{
                    fontSize: `${Math.min(step.sizePx, 38)}px`,
                    lineHeight: step.lineHeight,
                    fontWeight: step.weight,
                  }}
                  className={`mt-1 text-[#0A0A0A] ${
                    step.id === 'caption'
                      ? 'font-mono-code'
                      : step.id === 'body'
                        ? ''
                        : 'font-display tracking-tight'
                  }`}
                >
                  {step.sample}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Right: 4px-64px Spacing Ruler */}
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 xl:col-span-5">
          <h2 className="font-display text-sm font-bold text-[#0A0A0A]">
            Penggaris Spasi 4px – 64px
          </h2>
          <p className="mt-0.5 text-xs text-[#52525B]">
            Ritme spasial berbasis kelipatan 4px / 8px untuk konsistensi padding dan gap.
          </p>

          <ul className="mt-4 space-y-3">
            {SPACING_SCALE.map((sp) => (
              <li key={sp.token} className="flex items-center gap-3">
                <span className="font-mono-code tabular-nums w-36 shrink-0 text-xs text-[#52525B]">
                  {sp.token} ({sp.px}px)
                </span>
                <div className="flex-1">
                  <div
                    style={{
                      width: `${Math.min(100, (sp.px / 64) * 100)}%`,
                      minWidth: '8px',
                    }}
                    className="h-3 rounded-sm bg-[var(--rakit-brand-700)]"
                  />
                </div>
                <span className="font-mono-code tabular-nums w-14 text-right text-[11px] text-[#71717A]">
                  {sp.rem}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
