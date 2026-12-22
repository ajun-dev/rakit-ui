import type { BaseFontSize, ModularRatio, TypographyStep } from './types';

export interface SpacingToken {
  readonly token: string;
  readonly px: number;
  readonly rem: string;
}

export const SPACING_SCALE: readonly SpacingToken[] = [
  { token: '--space-1', px: 4, rem: '0.25rem' },
  { token: '--space-2', px: 8, rem: '0.50rem' },
  { token: '--space-3', px: 12, rem: '0.75rem' },
  { token: '--space-4', px: 16, rem: '1.00rem' },
  { token: '--space-5', px: 20, rem: '1.25rem' },
  { token: '--space-6', px: 24, rem: '1.50rem' },
  { token: '--space-8', px: 32, rem: '2.00rem' },
  { token: '--space-10', px: 40, rem: '2.50rem' },
  { token: '--space-12', px: 48, rem: '3.00rem' },
  { token: '--space-16', px: 64, rem: '4.00rem' },
];

function roundOneDecimal(value: number): number {
  return Math.round(value * 10) / 10;
}

function roundTwoDecimals(value: number): number {
  return Math.round(value * 100) / 100;
}

export function buildModularTypographyScale(
  basePx: BaseFontSize,
  ratio: ModularRatio,
): readonly TypographyStep[] {
  const definitions: readonly {
    readonly id: string;
    readonly name: string;
    readonly power: number;
    readonly lineHeight: number;
    readonly weight: number;
    readonly sample: string;
  }[] = [
    {
      id: 'display',
      name: 'Display',
      power: 4,
      lineHeight: 1.18,
      weight: 700,
      sample: 'Sistem Desain Terukur',
    },
    {
      id: 'h1',
      name: 'Heading 1',
      power: 3,
      lineHeight: 1.24,
      weight: 700,
      sample: 'Komponen Aksesibel WCAG 2.2 AA',
    },
    {
      id: 'h2',
      name: 'Heading 2',
      power: 2,
      lineHeight: 1.3,
      weight: 600,
      sample: 'Konsistensi Token dari Figma ke Kode',
    },
    {
      id: 'h3',
      name: 'Heading 3',
      power: 1,
      lineHeight: 1.35,
      weight: 600,
      sample: 'Struktur Navigasi & Panggung Interaktif',
    },
    {
      id: 'body',
      name: 'Body',
      power: 0,
      lineHeight: 1.55,
      weight: 400,
      sample:
        'Teks paragraf dirancang untuk keterbacaan panjang dengan rasio kontras tinggi di atas 7:1.',
    },
    {
      id: 'caption',
      name: 'Caption',
      power: -1,
      lineHeight: 1.45,
      weight: 500,
      sample: 'TOKEN MONOSPACE · TABULAR-NUMS · W3C DESIGN TOKENS v1.0',
    },
  ];

  return definitions.map((def) => {
    const rawPx = basePx * ratio ** def.power;
    const sizePx = roundOneDecimal(rawPx);
    return {
      id: def.id,
      name: def.name,
      sizePx,
      sizeRem: roundTwoDecimals(sizePx / 16),
      lineHeight: def.lineHeight,
      weight: def.weight,
      sample: def.sample,
    };
  });
}
