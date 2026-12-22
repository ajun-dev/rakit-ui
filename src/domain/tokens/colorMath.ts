import type { ContrastPairEvaluation, TonalStep, TonalSwatch, WcagLevel } from './types';

const HEX_6_PATTERN = /^#[0-9A-Fa-f]{6}$/;

const LIGHT_SURFACE_HEX = '#FFFFFF';
const MUTED_SURFACE_HEX = '#F4F4F5';
const DARK_INK_HEX = '#0A0A0A';
const SECONDARY_INK_HEX = '#52525B';

interface RgbColor {
  readonly r: number;
  readonly g: number;
  readonly b: number;
}

interface HslColor {
  readonly h: number;
  readonly s: number;
  readonly l: number;
}

export function isValidHexColor(value: string): boolean {
  return HEX_6_PATTERN.test(value.trim());
}

export function normalizeHexColor(value: string): string {
  const trimmed = value.trim().toUpperCase();
  return trimmed.startsWith('#') ? trimmed : `#${trimmed}`;
}

function hexToRgb(hex: string): RgbColor {
  const clean = normalizeHexColor(hex).slice(1);
  return {
    r: Number.parseInt(clean.slice(0, 2), 16),
    g: Number.parseInt(clean.slice(2, 4), 16),
    b: Number.parseInt(clean.slice(4, 6), 16),
  };
}

function channelToHex(channel: number): string {
  return Math.max(0, Math.min(255, Math.round(channel)))
    .toString(16)
    .padStart(2, '0')
    .toUpperCase();
}

function rgbToHex(rgb: RgbColor): string {
  return `#${channelToHex(rgb.r)}${channelToHex(rgb.g)}${channelToHex(rgb.b)}`;
}

function rgbToHsl({ r, g, b }: RgbColor): HslColor {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;
  const l = (max + min) / 2;

  if (delta === 0) {
    return { h: 0, s: 0, l };
  }

  const s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);
  let h = 0;
  if (max === rn) {
    h = ((gn - bn) / delta + (gn < bn ? 6 : 0)) / 6;
  } else if (max === gn) {
    h = ((bn - rn) / delta + 2) / 6;
  } else {
    h = ((rn - gn) / delta + 4) / 6;
  }

  return { h: h * 360, s, l };
}

function hueToRgb(p: number, q: number, tInput: number): number {
  let t = tInput;
  if (t < 0) t += 1;
  if (t > 1) t -= 1;
  if (t < 1 / 6) return p + (q - p) * 6 * t;
  if (t < 1 / 2) return q;
  if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
  return p;
}

function hslToRgb({ h, s, l }: HslColor): RgbColor {
  if (s === 0) {
    const v = Math.round(l * 255);
    return { r: v, g: v, b: v };
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const hk = h / 360;
  return {
    r: Math.round(hueToRgb(p, q, hk + 1 / 3) * 255),
    g: Math.round(hueToRgb(p, q, hk) * 255),
    b: Math.round(hueToRgb(p, q, hk - 1 / 3) * 255),
  };
}

function linearizeChannel(channel255: number): number {
  const sRgb = channel255 / 255;
  return sRgb <= 0.03928 ? sRgb / 12.92 : ((sRgb + 0.055) / 1.055) ** 2.4;
}

export function computeRelativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  return 0.2126 * linearizeChannel(r) + 0.7152 * linearizeChannel(g) + 0.0722 * linearizeChannel(b);
}

export function computeContrastRatio(foregroundHex: string, backgroundHex: string): number {
  const lum1 = computeRelativeLuminance(foregroundHex);
  const lum2 = computeRelativeLuminance(backgroundHex);
  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;
}

export function evaluateWcagLevel(ratio: number): {
  readonly level: WcagLevel;
  readonly levelLabel: string;
} {
  if (ratio >= 7.0) {
    return { level: 'AAA', levelLabel: 'AAA (Teks Normal)' };
  }
  if (ratio >= 4.5) {
    return { level: 'AA', levelLabel: 'AA (Teks Normal)' };
  }
  if (ratio >= 3.0) {
    return { level: 'AA_LARGE', levelLabel: 'AA Besar (>= 18pt)' };
  }
  return { level: 'FAIL', levelLabel: 'Gagal (< 3.0)' };
}

const STEP_LIGHTNESS_MAP: readonly { readonly step: TonalStep; readonly lightness: number }[] = [
  { step: 50, lightness: 0.96 },
  { step: 100, lightness: 0.91 },
  { step: 200, lightness: 0.83 },
  { step: 300, lightness: 0.72 },
  { step: 400, lightness: 0.6 },
  { step: 500, lightness: 0.5 },
  { step: 600, lightness: 0.43 },
  { step: 700, lightness: 0.36 },
  { step: 800, lightness: 0.28 },
  { step: 900, lightness: 0.21 },
  { step: 950, lightness: 0.13 },
];

export function generateTonalScale(seedHex: string): readonly TonalSwatch[] {
  const safeHex = isValidHexColor(seedHex) ? normalizeHexColor(seedHex) : '#1D4ED8';
  const baseHsl = rgbToHsl(hexToRgb(safeHex));

  return STEP_LIGHTNESS_MAP.map(({ step, lightness }) => {
    const hex =
      step === 700
        ? safeHex
        : rgbToHex(
            hslToRgb({
              h: baseHsl.h,
              s: step <= 100 ? Math.min(baseHsl.s, 0.85) : baseHsl.s,
              l: lightness,
            }),
          );

    return {
      step,
      hex,
      contrastOnWhite: computeContrastRatio(hex, LIGHT_SURFACE_HEX),
      contrastOnInk: computeContrastRatio(hex, DARK_INK_HEX),
    };
  });
}

export function buildContrastMatrix(
  brandHex: string,
  scale: readonly TonalSwatch[],
): readonly ContrastPairEvaluation[] {
  const step50 = scale.find((s) => s.step === 50)?.hex ?? '#EFF6FF';
  const step200 = scale.find((s) => s.step === 200)?.hex ?? '#BFDBFE';
  const step700 = isValidHexColor(brandHex) ? normalizeHexColor(brandHex) : '#1D4ED8';

  const pairs: readonly {
    readonly id: string;
    readonly label: string;
    readonly fg: string;
    readonly bg: string;
  }[] = [
    {
      id: 'ink-on-white',
      label: `Teks Utama (${DARK_INK_HEX}) di atas Stage (${LIGHT_SURFACE_HEX})`,
      fg: DARK_INK_HEX,
      bg: LIGHT_SURFACE_HEX,
    },
    {
      id: 'secondary-on-white',
      label: `Teks Sekunder (${SECONDARY_INK_HEX}) di atas Stage (${LIGHT_SURFACE_HEX})`,
      fg: SECONDARY_INK_HEX,
      bg: LIGHT_SURFACE_HEX,
    },
    {
      id: 'white-on-brand',
      label: `Teks Putih (${LIGHT_SURFACE_HEX}) di atas Brand Primary (${step700})`,
      fg: LIGHT_SURFACE_HEX,
      bg: step700,
    },
    {
      id: 'brand-on-white',
      label: `Teks Brand (${step700}) di atas Stage (${LIGHT_SURFACE_HEX})`,
      fg: step700,
      bg: LIGHT_SURFACE_HEX,
    },
    {
      id: 'brand-on-muted',
      label: `Teks Brand (${step700}) di atas Surface Subtle (${MUTED_SURFACE_HEX})`,
      fg: step700,
      bg: MUTED_SURFACE_HEX,
    },
    {
      id: 'brand-on-tint',
      label: `Teks Brand (${step700}) di atas Brand Tint 50 (${step50})`,
      fg: step700,
      bg: step50,
    },
    {
      id: 'tint200-on-white',
      label: `Warna Terang 200 (${step200}) di atas Stage (${LIGHT_SURFACE_HEX})`,
      fg: step200,
      bg: LIGHT_SURFACE_HEX,
    },
  ];

  return pairs.map((pair) => {
    const ratio = computeContrastRatio(pair.fg, pair.bg);
    const verdict = evaluateWcagLevel(ratio);
    return {
      id: pair.id,
      label: pair.label,
      foregroundHex: pair.fg,
      backgroundHex: pair.bg,
      ratio,
      level: verdict.level,
      levelLabel: verdict.levelLabel,
    };
  });
}
