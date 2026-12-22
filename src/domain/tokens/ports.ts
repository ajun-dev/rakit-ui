import type { ProblemDetails, TokenPresetCatalog, TokenWorkspace } from './types';

export interface PresetFetchResult {
  readonly catalog: TokenPresetCatalog;
  readonly isOfflineFallback: boolean;
  readonly problem?: ProblemDetails;
}

export interface TokenPresetRepository {
  fetchPresets(signal?: AbortSignal): Promise<PresetFetchResult>;
}

export interface DesignTokenRepository {
  load(): TokenWorkspace | null;
  save(workspace: TokenWorkspace): void;
  clear(): void;
}
