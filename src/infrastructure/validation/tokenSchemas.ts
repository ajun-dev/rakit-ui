import { z } from 'zod';
import { isValidHexColor, normalizeHexColor } from '../../domain/tokens/colorMath';
import type {
  BaseFontSize,
  ModularRatio,
  StudioSection,
  TokenWorkspace,
} from '../../domain/tokens/types';

export const hexColorSchema = z
  .string()
  .trim()
  .refine((val) => isValidHexColor(val), {
    message: 'Format warna hex harus 6 karakter valid (contoh: #1D4ED8).',
  })
  .transform((val) => normalizeHexColor(val));

export const baseFontSizeSchema: z.ZodType<BaseFontSize> = z.union([z.literal(14), z.literal(16)]);

export const modularRatioSchema: z.ZodType<ModularRatio> = z.union([
  z.literal(1.125),
  z.literal(1.2),
  z.literal(1.25),
]);

export const studioSectionSchema = z.enum([
  'fondasi',
  'playground',
  'warna',
  'tipografi',
  'aksesibilitas',
  'formulir',
]) satisfies z.ZodType<StudioSection>;

export const tokenPresetSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  tagline: z.string().min(1),
  brandHex: hexColorSchema,
  radiusMd: z.number().int().min(0).max(24),
  baseFontSize: baseFontSizeSchema,
  modularRatio: modularRatioSchema,
});

export const tokenPresetCatalogSchema = z.object({
  version: z.string().min(1),
  updatedAt: z.string().min(1),
  presets: z.array(tokenPresetSchema).min(1),
});

export const tokenWorkspaceSchema = z.object({
  presetId: z.string().min(1),
  brandHex: hexColorSchema,
  radiusMd: z.number().int().min(0).max(24),
  baseFontSize: baseFontSizeSchema,
  modularRatio: modularRatioSchema,
});

const dimensionPxSchema = z
  .string()
  .trim()
  .regex(/^\d+px$/, 'Dimensi wajib berformat angka diikuti px (misal: 8px).')
  .transform((v) => Number.parseInt(v.replace('px', ''), 10));

const importedW3cFileSchema = z.object({
  color: z.object({
    brand: z.object({
      '700': z.object({
        $value: hexColorSchema,
        $type: z.literal('color'),
      }),
    }),
  }),
  radius: z
    .object({
      md: z.object({
        $value: dimensionPxSchema.refine((n) => n >= 0 && n <= 24, {
          message: 'Radius md harus antara 0px hingga 24px.',
        }),
        $type: z.literal('dimension'),
      }),
    })
    .optional(),
  typography: z
    .object({
      baseFontSize: z
        .object({
          $value: dimensionPxSchema.pipe(baseFontSizeSchema),
          $type: z.literal('dimension'),
        })
        .optional(),
      modularRatio: z
        .object({
          $value: modularRatioSchema,
          $type: z.literal('number'),
        })
        .optional(),
    })
    .optional(),
});

export type TokenImportResult =
  | { readonly ok: true; readonly workspace: TokenWorkspace }
  | { readonly ok: false; readonly errors: readonly string[] };

export function validateImportedW3cTokenJson(rawText: string): TokenImportResult {
  let json: unknown;
  try {
    json = JSON.parse(rawText);
  } catch {
    return {
      ok: false,
      errors: ['Berkas bukan JSON yang valid. Unggah file .json hasil ekspor W3C RakitUI.'],
    };
  }

  const parsed = importedW3cFileSchema.safeParse(json);
  if (!parsed.success) {
    const errors = parsed.error.issues.slice(0, 4).map((issue) => {
      const path = issue.path.length > 0 ? issue.path.join('.') : 'berkas';
      return `${path}: ${issue.message}`;
    });
    return {
      ok: false,
      errors:
        errors.length > 0 ? errors : ['Struktur token W3C tidak sesuai format ($value / $type).'],
    };
  }

  return {
    ok: true,
    workspace: {
      presetId: 'custom-import',
      brandHex: parsed.data.color.brand['700'].$value,
      radiusMd: parsed.data.radius?.md.$value ?? 8,
      baseFontSize: parsed.data.typography?.baseFontSize?.$value ?? 16,
      modularRatio: parsed.data.typography?.modularRatio?.$value ?? 1.2,
    },
  };
}
