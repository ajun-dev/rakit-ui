import type { PresetFetchResult, TokenPresetRepository } from '../../domain/tokens/ports';
import type { ProblemDetails } from '../../domain/tokens/types';
import { tokenPresetCatalogSchema } from '../validation/tokenSchemas';
import { FALLBACK_TOKEN_CATALOG } from './fallbackPresets';

const PRESET_URL = '/api/v1/token-presets.json';

function makeProblem(status: number, title: string, detail: string): ProblemDetails {
  return {
    type: 'https://rakit-ui.vercel.app/problems/token-presets-unavailable',
    title,
    status,
    detail,
  };
}

export class HttpTokenPresetRepository implements TokenPresetRepository {
  async fetchPresets(signal?: AbortSignal): Promise<PresetFetchResult> {
    try {
      const response = await fetch(PRESET_URL, {
        headers: { Accept: 'application/json' },
        ...(signal !== undefined ? { signal } : {}),
      });

      if (!response.ok) {
        return {
          catalog: FALLBACK_TOKEN_CATALOG,
          isOfflineFallback: true,
          problem: makeProblem(
            response.status,
            'Katalog preset token sementara tidak terjangkau',
            `HTTP ${response.status}. Menggunakan preset bawaan lokal.`,
          ),
        };
      }

      const raw: unknown = await response.json();
      const parsed = tokenPresetCatalogSchema.safeParse(raw);
      if (!parsed.success) {
        return {
          catalog: FALLBACK_TOKEN_CATALOG,
          isOfflineFallback: true,
          problem: makeProblem(
            422,
            'Format katalog preset tidak valid',
            'Data gagal validasi skema Zod. Menggunakan preset bawaan lokal.',
          ),
        };
      }

      return { catalog: parsed.data, isOfflineFallback: false };
    } catch (error: unknown) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        throw error;
      }
      return {
        catalog: FALLBACK_TOKEN_CATALOG,
        isOfflineFallback: true,
        problem: makeProblem(
          503,
          'Mode offline aktif',
          'Tidak dapat memuat preset dari jaringan. Seluruh fitur studio tetap berjalan lokal.',
        ),
      };
    }
  }
}
