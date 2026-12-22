import type { StudioSection } from '../../domain/tokens/types';
import { Badge } from '../primitives/Badge';
import { Card } from '../primitives/Card';

interface OverviewViewProps {
  readonly onNavigate: (section: StudioSection) => void;
}

const PRINCIPLES = [
  {
    tag: 'WCAG 2.2 AA',
    title: 'Kontras & Navigasi Keyboard Murni',
    desc: 'Seluruh 8 primitif mematuhi W3C ARIA Authoring Practices: roving tabIndex pada Tabs, native <dialog>, dan live region Toast.',
  },
  {
    tag: 'W3C TOKENS',
    title: 'Satu Sumber Token dari Figma ke Kode',
    desc: 'Setiap warna, spasi 4/8px, dan radius tersinkron otomatis ke W3C JSON ($value/$type), CSS custom properties, dan Tailwind v4.',
  },
  {
    tag: 'ZERO BLOAT',
    title: '8 Primitif React + TypeScript Strict',
    desc: 'Dibangun dari nol tanpa MUI, Chakra, atau AntD. Validasi ketat Zod serta pengujian aksesibilitas keyboard Vitest + RTL.',
  },
] as const;

const JUMP_CARDS: readonly {
  readonly section: StudioSection;
  readonly title: string;
  readonly desc: string;
  readonly cta: string;
}[] = [
  {
    section: 'playground',
    title: '01 · Playground 8 Komponen Interaktif',
    desc: 'Uji Button, TextField, SelectField, Tabs, Dialog, Badge, Toast, dan Card langsung bersama Inspector Properti + cuplikan kode React/TS.',
    cta: 'Buka Playground →',
  },
  {
    section: 'warna',
    title: '02 · Studio Warna & Matriks Kontras WCAG 2.2',
    desc: 'Pilih preset atau masukkan kode hex kustom untuk membangkitkan tangga warna 50–950 lengkap dengan rasio luminansi AAA / AA / Gagal.',
    cta: 'Uji Kontras Warna →',
  },
  {
    section: 'tipografi',
    title: '03 · Skala Tipografi Modular & Ritme Spasi',
    desc: 'Bandingkan rasio 1.125, 1.200, dan 1.250 secara langsung beserta penggaris spasi 4px–64px siap pakai.',
    cta: 'Atur Tipografi →',
  },
  {
    section: 'aksesibilitas',
    title: '04 · Daftar Uji Keyboard & Spesifikasi ARIA',
    desc: 'Peta pintasan Tab, ArrowLeft/Right, Home/End, dan Escape serta matriks status formulir interaktif.',
    cta: 'Lihat Panduan A11y →',
  },
];

export function OverviewView({ onNavigate }: OverviewViewProps) {
  return (
    <div className="space-y-7">
      <div className="space-y-2">
        <p className="font-mono-code text-xs font-medium tracking-wider text-[var(--rakit-brand-700)] uppercase">
          RakitUI v1.0 · Studio Dokumentasi Sistem Desain
        </p>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#0A0A0A] sm:text-3xl">
          Fondasi Primitif Aksesibel, Matriks Kontras WCAG 2.2 &amp; Ekspor W3C Tokens
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-[#52525B]">
          Eksplorasi 8 komponen React tanpa dependensi framework UI, ukur kontras warna
          deterministik secara real-time, dan ekspor token ke W3C JSON, CSS Variables, maupun
          Tailwind CSS v4.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {PRINCIPLES.map((item) => (
          <Card key={item.tag} variant="bordered" className="space-y-2.5">
            <Badge tone="brand">{item.tag}</Badge>
            <h2 className="font-display text-base font-bold text-[#0A0A0A]">{item.title}</h2>
            <p className="text-xs leading-relaxed text-[#52525B]">{item.desc}</p>
          </Card>
        ))}
      </div>

      <div className="space-y-3">
        <h2 className="font-display text-base font-bold text-[#0A0A0A]">Mulai Eksplorasi Studio</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {JUMP_CARDS.map((card) => (
            <button
              key={card.section}
              type="button"
              onClick={() => {
                onNavigate(card.section);
              }}
              style={{ borderRadius: 'calc(var(--rakit-radius-md) + 4px)' }}
              className="flex flex-col justify-between gap-4 border border-[#E5E7EB] bg-white p-5 text-left transition-colors hover:border-[var(--rakit-brand-200)] hover:bg-[var(--rakit-brand-50)]/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--rakit-brand-700)]"
            >
              <div>
                <h3 className="font-display text-base font-bold text-[#0A0A0A]">{card.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#52525B]">{card.desc}</p>
              </div>
              <span className="font-display text-xs font-semibold text-[var(--rakit-brand-700)]">
                {card.cta}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
