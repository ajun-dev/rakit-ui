import type { TokenPresetCatalog } from '../../domain/tokens/types';

export const FALLBACK_TOKEN_CATALOG: TokenPresetCatalog = {
  version: '1.0.0-offline',
  updatedAt: '2026-12-21T16:00:00+07:00',
  presets: [
    {
      id: 'cobalt-studio',
      name: 'Cobalt Studio',
      tagline: 'Presisi teknis untuk SaaS B2B & developer tools',
      brandHex: '#1D4ED8',
      radiusMd: 8,
      baseFontSize: 16,
      modularRatio: 1.2,
    },
    {
      id: 'nusa-pine',
      name: 'Nusa Pine',
      tagline: 'Tenang & kredibel untuk kesehatan, edukasi, dan arsitektur',
      brandHex: '#166534',
      radiusMd: 10,
      baseFontSize: 16,
      modularRatio: 1.2,
    },
    {
      id: 'graphite-ink',
      name: 'Graphite Ink',
      tagline: 'Editorial monokrom kontras tinggi untuk publikasi & finansial',
      brandHex: '#18181B',
      radiusMd: 6,
      baseFontSize: 16,
      modularRatio: 1.125,
    },
    {
      id: 'terracotta-craft',
      name: 'Terracotta Craft',
      tagline: 'Hangat & humanis untuk kuliner, kriya, dan ritel modern',
      brandHex: '#B45309',
      radiusMd: 12,
      baseFontSize: 16,
      modularRatio: 1.25,
    },
  ],
};
