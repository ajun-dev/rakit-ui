import { useState } from 'react';
import { Badge } from '../primitives/Badge';
import { Button } from '../primitives/Button';
import { Card } from '../primitives/Card';
import { SelectField } from '../primitives/SelectField';
import { TextField } from '../primitives/TextField';
import type { ToastTone } from '../primitives/Toast';

interface FormStatusViewProps {
  readonly onFireToast: (tone: ToastTone, title: string, description: string) => void;
}

export function FormStatusView({ onFireToast }: FormStatusViewProps) {
  const [nameVal, setNameVal] = useState<string>('RakitUI Core');
  const [frameworkVal, setFrameworkVal] = useState<string>('react-19');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0A0A0A]">
          Matriks Status Formulir, Badge &amp; Live Region Toast
        </h1>
        <p className="mt-1 text-sm text-[#52525B]">
          Perbandingan status Default, Focus, Error, Disabled, dan notifikasi aksesibel.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card variant="bordered" className="space-y-4">
          <h2 className="font-display text-base font-bold text-[#0A0A0A]">
            TextField &amp; SelectField States
          </h2>

          <TextField
            label="Nama Sistem Desain (Default)"
            value={nameVal}
            onChange={(e) => {
              setNameVal(e.target.value);
            }}
            helperText="Digunakan sebagai prefix variabel CSS saat ekspor."
          />

          <TextField
            label="Kode Hex Kustom (Error — aria-invalid)"
            defaultValue="#1D4E"
            errorText="Format hex harus 6 karakter valid (#RRGGBB)."
          />

          <TextField
            label="Versi Skema W3C (Disabled)"
            value="1.0.0-draft"
            disabled
            helperText="Kolom hanya-baca otomatis mengikuti standar W3C Design Tokens."
          />

          <SelectField
            label="Target Framework (SelectField)"
            value={frameworkVal}
            onChange={(e) => {
              setFrameworkVal(e.target.value);
            }}
            options={[
              { value: 'react-19', label: 'React 19 + TypeScript Strict' },
              { value: 'nextjs-16', label: 'Next.js App Router + Tailwind v4' },
              { value: 'css-native', label: 'Pure CSS Custom Properties' },
            ]}
          />
        </Card>

        <div className="space-y-5">
          <Card variant="bordered" className="space-y-3">
            <h2 className="font-display text-base font-bold text-[#0A0A0A]">
              Semantic Badges (Ikon + Teks)
            </h2>
            <div className="flex flex-wrap gap-2">
              <Badge tone="pass">AAA 8.60:1</Badge>
              <Badge tone="warn">AA Besar 3.40:1</Badge>
              <Badge tone="fail">Gagal 2.10:1</Badge>
              <Badge tone="brand">W3C Token v1.0</Badge>
              <Badge tone="neutral">Neutral</Badge>
            </div>
          </Card>

          <Card variant="bordered" className="space-y-3">
            <h2 className="font-display text-base font-bold text-[#0A0A0A]">
              Live Region Toast Demo (aria-live=&quot;polite&quot;)
            </h2>
            <p className="text-xs leading-relaxed text-[#52525B]">
              Klik salah satu tombol di bawah untuk memicu notifikasi status aksesibel yang terbaca
              oleh screen reader tanpa memindahkan fokus keyboard.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <Button
                size="sm"
                onClick={() => {
                  onFireToast(
                    'pass',
                    'Ekspor token berhasil',
                    'Berkas rakitui-tokens.json siap digunakan.',
                  );
                }}
              >
                Toast Sukses
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  onFireToast(
                    'warn',
                    'Kontras mendekati batas AA',
                    'Naikkan kegelapan warna teks ke step 700.',
                  );
                }}
              >
                Toast Peringatan
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={() => {
                  onFireToast(
                    'fail',
                    'Impor JSON ditolak Zod',
                    'Field color.brand.700.$value bukan kode hex valid.',
                  );
                }}
              >
                Toast Error
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
