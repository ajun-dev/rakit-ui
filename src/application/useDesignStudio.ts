import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  buildContrastMatrix,
  generateTonalScale,
  isValidHexColor,
  normalizeHexColor,
} from '../domain/tokens/colorMath';
import type { DesignTokenRepository } from '../domain/tokens/ports';
import { buildModularTypographyScale } from '../domain/tokens/typographyMath';
import type {
  BaseFontSize,
  ContrastPairEvaluation,
  ModularRatio,
  StudioSection,
  TokenPreset,
  TokenWorkspace,
  TonalSwatch,
  TypographyStep,
} from '../domain/tokens/types';
import { FALLBACK_TOKEN_CATALOG } from '../infrastructure/presets/fallbackPresets';
import {
  readStudioQueryParams,
  writeStudioQueryParams,
} from '../infrastructure/routing/studioQueryAdapter';

export interface DesignStudioController {
  readonly section: StudioSection;
  readonly workspace: TokenWorkspace;
  readonly tonalScale: readonly TonalSwatch[];
  readonly contrastMatrix: readonly ContrastPairEvaluation[];
  readonly typographyScale: readonly TypographyStep[];
  readonly setSection: (next: StudioSection) => void;
  readonly applyPreset: (preset: TokenPreset) => void;
  readonly setBrandHex: (hex: string) => void;
  readonly setRadiusMd: (radius: number) => void;
  readonly setBaseFontSize: (size: BaseFontSize) => void;
  readonly setModularRatio: (ratio: ModularRatio) => void;
  readonly replaceWorkspace: (next: TokenWorkspace) => void;
  readonly resetWorkspace: (defaultPreset: TokenPreset) => void;
}

export function useDesignStudio(
  storage: DesignTokenRepository,
  presets: readonly TokenPreset[],
): DesignStudioController {
  const defaultPreset = presets[0] ?? FALLBACK_TOKEN_CATALOG.presets[0];
  if (defaultPreset === undefined) {
    throw new Error('Default token preset is missing.');
  }

  const initial = useMemo(() => {
    const query = readStudioQueryParams();
    const saved = storage.load();
    const matchedPreset =
      query.presetId !== null ? presets.find((p) => p.id === query.presetId) : undefined;

    const initialWorkspace: TokenWorkspace = matchedPreset
      ? {
          presetId: matchedPreset.id,
          brandHex: matchedPreset.brandHex,
          radiusMd: matchedPreset.radiusMd,
          baseFontSize: matchedPreset.baseFontSize,
          modularRatio: matchedPreset.modularRatio,
        }
      : (saved ?? {
          presetId: defaultPreset.id,
          brandHex: defaultPreset.brandHex,
          radiusMd: defaultPreset.radiusMd,
          baseFontSize: defaultPreset.baseFontSize,
          modularRatio: defaultPreset.modularRatio,
        });

    return {
      section: query.section ?? 'fondasi',
      workspace: initialWorkspace,
    };
  }, [storage, presets, defaultPreset]);

  const [section, setSectionState] = useState<StudioSection>(initial.section);
  const [workspace, setWorkspace] = useState<TokenWorkspace>(initial.workspace);

  const tonalScale = useMemo(() => generateTonalScale(workspace.brandHex), [workspace.brandHex]);
  const contrastMatrix = useMemo(
    () => buildContrastMatrix(workspace.brandHex, tonalScale),
    [workspace.brandHex, tonalScale],
  );
  const typographyScale = useMemo(
    () => buildModularTypographyScale(workspace.baseFontSize, workspace.modularRatio),
    [workspace.baseFontSize, workspace.modularRatio],
  );

  // Sync live brand & radius tokens onto :root CSS variables so all 8 primitives reflect live changes
  useEffect(() => {
    const root = document.documentElement;
    const step50 = tonalScale.find((s) => s.step === 50)?.hex ?? '#EFF6FF';
    const step200 = tonalScale.find((s) => s.step === 200)?.hex ?? '#BFDBFE';
    const step600 = tonalScale.find((s) => s.step === 600)?.hex ?? '#2563EB';
    const step700 = tonalScale.find((s) => s.step === 700)?.hex ?? workspace.brandHex;
    const step800 = tonalScale.find((s) => s.step === 800)?.hex ?? '#1E40AF';

    root.style.setProperty('--rakit-brand-50', step50);
    root.style.setProperty('--rakit-brand-200', step200);
    root.style.setProperty('--rakit-brand-600', step600);
    root.style.setProperty('--rakit-brand-700', step700);
    root.style.setProperty('--rakit-brand-800', step800);
    root.style.setProperty('--rakit-radius-md', `${workspace.radiusMd}px`);
  }, [tonalScale, workspace.brandHex, workspace.radiusMd]);

  // Persist workspace to localStorage
  useEffect(() => {
    storage.save(workspace);
  }, [storage, workspace]);

  const setSection = useCallback(
    (next: StudioSection) => {
      setSectionState(next);
      writeStudioQueryParams(next, workspace.presetId);
    },
    [workspace.presetId],
  );

  const applyPreset = useCallback(
    (preset: TokenPreset) => {
      const next: TokenWorkspace = {
        presetId: preset.id,
        brandHex: preset.brandHex,
        radiusMd: preset.radiusMd,
        baseFontSize: preset.baseFontSize,
        modularRatio: preset.modularRatio,
      };
      setWorkspace(next);
      writeStudioQueryParams(section, preset.id);
    },
    [section],
  );

  const setBrandHex = useCallback(
    (hex: string) => {
      if (!isValidHexColor(hex)) {
        return;
      }
      setWorkspace((prev) => ({
        ...prev,
        presetId: 'custom',
        brandHex: normalizeHexColor(hex),
      }));
      writeStudioQueryParams(section, 'custom');
    },
    [section],
  );

  const setRadiusMd = useCallback((radius: number) => {
    const clamped = Math.max(0, Math.min(24, Math.round(radius)));
    setWorkspace((prev) => ({ ...prev, radiusMd: clamped }));
  }, []);

  const setBaseFontSize = useCallback((size: BaseFontSize) => {
    setWorkspace((prev) => ({ ...prev, baseFontSize: size }));
  }, []);

  const setModularRatio = useCallback((ratio: ModularRatio) => {
    setWorkspace((prev) => ({ ...prev, modularRatio: ratio }));
  }, []);

  const replaceWorkspace = useCallback(
    (next: TokenWorkspace) => {
      setWorkspace(next);
      writeStudioQueryParams(section, next.presetId);
    },
    [section],
  );

  const resetWorkspace = useCallback(
    (preset: TokenPreset) => {
      storage.clear();
      const next: TokenWorkspace = {
        presetId: preset.id,
        brandHex: preset.brandHex,
        radiusMd: preset.radiusMd,
        baseFontSize: preset.baseFontSize,
        modularRatio: preset.modularRatio,
      };
      setWorkspace(next);
      writeStudioQueryParams(section, preset.id);
    },
    [storage, section],
  );

  return {
    section,
    workspace,
    tonalScale,
    contrastMatrix,
    typographyScale,
    setSection,
    applyPreset,
    setBrandHex,
    setRadiusMd,
    setBaseFontSize,
    setModularRatio,
    replaceWorkspace,
    resetWorkspace,
  };
}
