import type { StudioSection } from '../../domain/tokens/types';
import { studioSectionSchema } from '../validation/tokenSchemas';

export interface StudioQueryState {
  readonly section: StudioSection | null;
  readonly presetId: string | null;
}

export function readStudioQueryParams(): StudioQueryState {
  if (typeof window === 'undefined') {
    return { section: null, presetId: null };
  }
  const params = new URLSearchParams(window.location.search);
  const rawSection = params.get('bagian');
  const parsedSection = rawSection !== null ? studioSectionSchema.safeParse(rawSection) : null;
  const presetId = params.get('preset');

  return {
    section: parsedSection?.success ? parsedSection.data : null,
    presetId: presetId !== null && presetId.trim().length > 0 ? presetId.trim() : null,
  };
}

export function writeStudioQueryParams(section: StudioSection, presetId: string): void {
  if (typeof window === 'undefined') {
    return;
  }
  const url = new URL(window.location.href);
  url.searchParams.set('bagian', section);
  url.searchParams.set('preset', presetId);
  window.history.replaceState(null, '', url.toString());
}
