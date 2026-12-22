import { useEffect, useState } from 'react';
import type { TokenPresetRepository } from '../domain/tokens/ports';
import type { ProblemDetails, TokenPresetCatalog } from '../domain/tokens/types';
import { FALLBACK_TOKEN_CATALOG } from '../infrastructure/presets/fallbackPresets';

export interface TokenPresetsState {
  readonly catalog: TokenPresetCatalog;
  readonly isLoading: boolean;
  readonly isOfflineFallback: boolean;
  readonly problem?: ProblemDetails;
}

export function useTokenPresets(repository: TokenPresetRepository): TokenPresetsState {
  const [state, setState] = useState<TokenPresetsState>({
    catalog: FALLBACK_TOKEN_CATALOG,
    isLoading: true,
    isOfflineFallback: false,
  });

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    repository
      .fetchPresets(controller.signal)
      .then((result) => {
        if (!active) {
          return;
        }
        setState({
          catalog: result.catalog,
          isLoading: false,
          isOfflineFallback: result.isOfflineFallback,
          ...(result.problem !== undefined ? { problem: result.problem } : {}),
        });
      })
      .catch((error: unknown) => {
        if (!active || (error instanceof DOMException && error.name === 'AbortError')) {
          return;
        }
        setState({
          catalog: FALLBACK_TOKEN_CATALOG,
          isLoading: false,
          isOfflineFallback: true,
        });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [repository]);

  return state;
}
