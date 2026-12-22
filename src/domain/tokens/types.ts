export type StudioSection =
  'fondasi' | 'playground' | 'warna' | 'tipografi' | 'aksesibilitas' | 'formulir';

export type ModularRatio = 1.125 | 1.2 | 1.25;

export type BaseFontSize = 14 | 16;

export type ExportFormat = 'w3c-json' | 'css-vars' | 'tailwind-v4';

export type TonalStep = 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 950;

export interface TokenPreset {
  readonly id: string;
  readonly name: string;
  readonly tagline: string;
  readonly brandHex: string;
  readonly radiusMd: number;
  readonly baseFontSize: BaseFontSize;
  readonly modularRatio: ModularRatio;
}

export interface TokenPresetCatalog {
  readonly version: string;
  readonly updatedAt: string;
  readonly presets: readonly TokenPreset[];
}

export interface TokenWorkspace {
  readonly presetId: string;
  readonly brandHex: string;
  readonly radiusMd: number;
  readonly baseFontSize: BaseFontSize;
  readonly modularRatio: ModularRatio;
}

export interface TonalSwatch {
  readonly step: TonalStep;
  readonly hex: string;
  readonly contrastOnWhite: number;
  readonly contrastOnInk: number;
}

export type WcagLevel = 'AAA' | 'AA' | 'AA_LARGE' | 'FAIL';

export interface ContrastPairEvaluation {
  readonly id: string;
  readonly label: string;
  readonly foregroundHex: string;
  readonly backgroundHex: string;
  readonly ratio: number;
  readonly level: WcagLevel;
  readonly levelLabel: string;
}

export interface TypographyStep {
  readonly id: string;
  readonly name: string;
  readonly sizePx: number;
  readonly sizeRem: number;
  readonly lineHeight: number;
  readonly weight: number;
  readonly sample: string;
}

export interface ProblemDetails {
  readonly type: string;
  readonly title: string;
  readonly status: number;
  readonly detail: string;
}
