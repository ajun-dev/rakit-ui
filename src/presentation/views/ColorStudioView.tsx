import { useState } from 'react';
import { isValidHexColor, normalizeHexColor } from '../../domain/tokens/colorMath';
import type {
  ContrastPairEvaluation,
  TokenPreset,
  TokenWorkspace,
  TonalSwatch,
} from '../../domain/tokens/types';
import { Badge } from '../primitives/Badge';
import { Button } from '../primitives/Button';
import { TextField } from '../primitives/TextField';

interface ColorStudioViewProps {
  readonly presets: readonly TokenPreset[];
  readonly isLoadingPresets: boolean;
  readonly workspace: TokenWorkspace;
  readonly tonalScale: readonly TonalSwatch[];
  readonly contrastMatrix: readonly ContrastPairEvaluation[];
  readonly onApplyPreset: (preset: TokenPreset) => void;
  readonly onApplyCustomHex: (hex: string) => void;
}

export function ColorStudioView({
  presets,
  isLoadingPresets,
  workspace,
  tonalScale,
  contrastMatrix,
  onApplyPreset,
  onApplyCustomHex,
}: ColorStudioViewProps) {
  const [hexInput, setHexInput] = useState<string>(workspace.brandHex);
  const [hexError, setHexError] = useState<string | null>(null);

  const handleHexSubmit = (event: React.SyntheticEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const normalized = normalizeHexColor(hexInput);
    if (!isValidHexColor(normalized)) {
      setHexError('Masukkan warna hex 6 digit yang valid (contoh: #0F766E).');
      return;
    }
    setHexError(null);
    setHexInput(normalized);
    onApplyCustomHex(normalized);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0A0A0A]">
          Studio Warna &amp; Matriks Kontras WCAG 2.2
        </h1>
        <p className="mt-1 text-sm text-[#52525B]">
          Hitung luminansi relatif W3C secara deterministik dan bangkitkan tangga warna 50–950 siap
          ekspor.
        </p>
      </div>

      {/* Preset & Custom Hex Input Bar */}
      <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="mb-2 text-xs font-semibold text-[#0A0A0A]">Preset Sistem Desain</p>
            {isLoadingPresets ? (
              <div className="flex gap-2" aria-busy="true">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="h-10 w-36 animate-pulse rounded-lg bg-[#F4F4F5]" />
                ))}
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {presets.map((preset) => {
                  const active = workspace.presetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        onApplyPreset(preset);
                        setHexInput(preset.brandHex);
                        setHexError(null);
                      }}
                      className={`font-mono-code inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-3 text-xs font-medium transition-colors ${
                        active
                          ? 'border-[var(--rakit-brand-200)] bg-[var(--rakit-brand-50)] text-[var(--rakit-brand-700)]'
                          : 'border-[#E5E7EB] bg-[#FAFAFA] text-[#52525B] hover:border-[#D4D4D8] hover:text-[#0A0A0A]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="h-3.5 w-3.5 rounded-sm border border-black/10"
                        style={{ backgroundColor: preset.brandHex }}
                      />
                      <span>
                        {preset.name} · {preset.brandHex}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <form onSubmit={handleHexSubmit} className="flex items-start gap-2 lg:col-span-5">
            <TextField
              label="Warna Hex Kustom (#RRGGBB)"
              value={hexInput}
              onChange={(e) => {
                setHexInput(e.target.value);
                if (hexError !== null) {
                  setHexError(null);
                }
              }}
              placeholder="#0F766E"
              className="flex-1"
              {...(hexError !== null ? { errorText: hexError } : {})}
            />
            <div className="pt-[22px]">
              <Button type="submit" size="md">
                Terapkan
              </Button>
            </div>
          </form>
        </div>
      </div>

      {/* 50-950 Tonal Scale */}
      <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-sm font-bold text-[#0A0A0A]">
            Tangga Warna Tonal 50–950 (Seed: {workspace.brandHex})
          </h2>
          <span className="font-mono-code text-xs text-[#52525B]">
            Kontras dihitung terhadap #FFFFFF
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-11">
          {tonalScale.map((swatch) => {
            const useWhiteText = swatch.contrastOnWhite >= 4.5;
            return (
              <div
                key={swatch.step}
                style={{
                  backgroundColor: swatch.hex,
                  borderRadius: 'var(--rakit-radius-md)',
                }}
                className={`flex min-h-[96px] flex-col justify-between border border-black/10 p-2.5 ${
                  useWhiteText ? 'text-white' : 'text-[#0A0A0A]'
                }`}
              >
                <span className="font-mono-code text-xs font-bold">{swatch.step}</span>
                <div>
                  <span className="font-mono-code block text-[10.5px] opacity-90">
                    {swatch.hex}
                  </span>
                  <span className="font-mono-code tabular-nums block text-[10px] opacity-80">
                    {swatch.contrastOnWhite.toFixed(1)}:1
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* W3C WCAG 2.2 Contrast Matrix */}
      <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
        <h2 className="font-display text-base font-bold text-[#0A0A0A]">
          Matriks Rasio Kontras W3C WCAG 2.2
        </h2>
        <p className="mt-0.5 text-xs text-[#52525B]">
          Rumus luminansi relatif resmi: (L1 + 0.05) / (L2 + 0.05). Nilai minimal teks normal: 4.5:1
          (AA) dan 7.0:1 (AAA).
        </p>

        <ul className="mt-4 space-y-2.5">
          {contrastMatrix.map((row) => {
            const tone =
              row.level === 'AAA' || row.level === 'AA'
                ? 'pass'
                : row.level === 'AA_LARGE'
                  ? 'warn'
                  : 'fail';

            return (
              <li
                key={row.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E5E7EB] bg-[#FAFAFA] px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    style={{
                      backgroundColor: row.backgroundHex,
                      color: row.foregroundHex,
                    }}
                    className="font-display flex h-8 w-10 shrink-0 items-center justify-center rounded border border-[#D4D4D8] text-xs font-bold"
                  >
                    Aa
                  </span>
                  <span className="text-xs font-medium text-[#0A0A0A] sm:text-sm">{row.label}</span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-mono-code tabular-nums text-xs font-bold text-[#0A0A0A]">
                    {row.ratio.toFixed(2)} : 1
                  </span>
                  <Badge tone={tone}>{row.levelLabel}</Badge>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
