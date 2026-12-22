import { describe, expect, it } from 'vitest';
import {
  buildContrastMatrix,
  computeContrastRatio,
  computeRelativeLuminance,
  evaluateWcagLevel,
  generateTonalScale,
  isValidHexColor,
} from './colorMath';
import {
  serializeCssVariables,
  serializeTailwindTheme,
  serializeW3cDesignTokens,
} from './tokenSerializers';
import { buildModularTypographyScale } from './typographyMath';
import { validateImportedW3cTokenJson } from '../../infrastructure/validation/tokenSchemas';

describe('RakitUI Domain — W3C WCAG 2.2 Luminance & Contrast Math', () => {
  it('computes exact W3C luminance and 21:1 contrast for #000000 vs #FFFFFF', () => {
    expect(computeRelativeLuminance('#000000')).toBe(0);
    expect(computeRelativeLuminance('#FFFFFF')).toBe(1);
    expect(computeContrastRatio('#000000', '#FFFFFF')).toBe(21);
    expect(computeContrastRatio('#1D4ED8', '#FFFFFF')).toBeGreaterThanOrEqual(6.5);
  });

  it('classifies AAA, AA, AA_LARGE, and FAIL thresholds deterministically', () => {
    expect(evaluateWcagLevel(8.2).level).toBe('AAA');
    expect(evaluateWcagLevel(5.1).level).toBe('AA');
    expect(evaluateWcagLevel(3.5).level).toBe('AA_LARGE');
    expect(evaluateWcagLevel(2.1).level).toBe('FAIL');
  });

  it('validates 6-digit hex colors and generates 11 tonal steps (50-950)', () => {
    expect(isValidHexColor('#1D4ED8')).toBe(true);
    expect(isValidHexColor('#1D4')).toBe(false);
    expect(isValidHexColor('javascript:alert(1)')).toBe(false);

    const scale = generateTonalScale('#1D4ED8');
    expect(scale).toHaveLength(11);
    expect(scale.find((s) => s.step === 700)?.hex).toBe('#1D4ED8');
    expect(buildContrastMatrix('#1D4ED8', scale)).toHaveLength(7);
  });

  it('calculates modular typography scale ratios cleanly', () => {
    const scale = buildModularTypographyScale(16, 1.25);
    expect(scale).toHaveLength(6);
    const body = scale.find((s) => s.id === 'body');
    const display = scale.find((s) => s.id === 'display');
    expect(body?.sizePx).toBe(16);
    expect(display?.sizePx).toBeCloseTo(39.1, 1);
  });
});

describe('RakitUI Domain — W3C Design Tokens Serializers & Zod Importer', () => {
  const sample = {
    presetId: 'cobalt-studio',
    brandHex: '#1D4ED8',
    radiusMd: 8,
    baseFontSize: 16 as const,
    modularRatio: 1.2 as const,
  };

  it('serializes W3C JSON ($value/$type), CSS Variables, and Tailwind v4 @theme', () => {
    const w3cJson = serializeW3cDesignTokens(sample);
    expect(w3cJson).toContain('"$value": "#1D4ED8"');
    expect(w3cJson).toContain('"$type": "color"');
    expect(serializeCssVariables(sample)).toContain('--color-brand-700: #1D4ED8;');
    expect(serializeTailwindTheme(sample)).toContain('@theme {');

    const roundTrip = validateImportedW3cTokenJson(w3cJson);
    expect(roundTrip.ok).toBe(true);
    if (roundTrip.ok) {
      expect(roundTrip.workspace.brandHex).toBe('#1D4ED8');
      expect(roundTrip.workspace.radiusMd).toBe(8);
    }
  });

  it('rejects malformed JSON and invalid hex tokens via Zod', () => {
    expect(validateImportedW3cTokenJson('{bad').ok).toBe(false);
    const badHex = JSON.stringify({
      color: { brand: { '700': { $value: 'not-a-hex', $type: 'color' } } },
    });
    expect(validateImportedW3cTokenJson(badHex).ok).toBe(false);
  });
});
