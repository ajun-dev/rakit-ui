import { useState } from 'react';
import { computeContrastRatio } from '../../domain/tokens/colorMath';
import type { TokenWorkspace } from '../../domain/tokens/types';
import { Badge, type BadgeTone } from '../primitives/Badge';
import { Button, type ButtonSize, type ButtonVariant } from '../primitives/Button';
import { Card, type CardVariant } from '../primitives/Card';
import { Dialog } from '../primitives/Dialog';
import { SelectField } from '../primitives/SelectField';
import { Tabs } from '../primitives/Tabs';
import { TextField } from '../primitives/TextField';
import type { ToastTone } from '../primitives/Toast';

type PrimitiveKey =
  'Button' | 'TextField' | 'SelectField' | 'Tabs' | 'Dialog' | 'Badge' | 'Toast' | 'Card';

interface PlaygroundViewProps {
  readonly workspace: TokenWorkspace;
  readonly onChangeRadius: (radius: number) => void;
  readonly onFireToast: (tone: ToastTone, title: string, description: string) => void;
}

const PRIMITIVES: readonly PrimitiveKey[] = [
  'Button',
  'TextField',
  'SelectField',
  'Tabs',
  'Dialog',
  'Badge',
  'Toast',
  'Card',
];

const RADIUS_CHOICES = [4, 8, 12, 16] as const;

export function PlaygroundView({ workspace, onChangeRadius, onFireToast }: PlaygroundViewProps) {
  const [selected, setSelected] = useState<PrimitiveKey>('Button');
  const [btnVariant, setBtnVariant] = useState<ButtonVariant>('primary');
  const [btnSize, setBtnSize] = useState<ButtonSize>('md');
  const [btnLoading, setBtnLoading] = useState<boolean>(false);
  const [btnDisabled, setBtnDisabled] = useState<boolean>(false);

  const [textSample, setTextSample] = useState<string>('RakitUI Core');
  const [textShowError, setTextShowError] = useState<boolean>(false);

  const [selectValue, setSelectValue] = useState<string>('16');
  const [demoTabId, setDemoTabId] = useState<string>('ringkasan');
  const [demoDialogOpen, setDemoDialogOpen] = useState<boolean>(false);
  const [badgeTone, setBadgeTone] = useState<BadgeTone>('pass');
  const [cardVariant, setCardVariant] = useState<CardVariant>('elevated');
  const [copiedCode, setCopiedCode] = useState<boolean>(false);

  const primaryContrast = computeContrastRatio('#FFFFFF', workspace.brandHex);

  const codeSnippet = (() => {
    switch (selected) {
      case 'Button':
        return `import { Button } from "@/rakit-ui/primitives";\n\n<Button\n  variant="${btnVariant}"\n  size="${btnSize}"${btnLoading ? '\n  loading' : ''}${btnDisabled ? '\n  disabled' : ''}\n>\n  Simpan Perubahan\n</Button>`;
      case 'TextField':
        return `import { TextField } from "@/rakit-ui/primitives";\n\n<TextField\n  label="Nama Sistem Desain"\n  value="${textSample}"\n  required${textShowError ? '\n  errorText="Nama sistem minimal 3 karakter."' : '\n  helperText="Dipakai sebagai awalan variabel CSS."'}\n/>`;
      case 'SelectField':
        return `import { SelectField } from "@/rakit-ui/primitives";\n\n<SelectField\n  label="Ukuran Font Dasar"\n  value="${selectValue}"\n  options={[{ value: "14", label: "14px · Padat" }, { value: "16", label: "16px · Standar" }]}\n/>`;
      case 'Tabs':
        return `import { Tabs } from "@/rakit-ui/primitives";\n\n// Mendukung ArrowLeft, ArrowRight, Home, End + roving tabIndex\n<Tabs label="Spesifikasi" activeId="${demoTabId}" items={items} onChange={setActiveId} />`;
      case 'Dialog':
        return `import { Dialog, Button } from "@/rakit-ui/primitives";\n\n<Dialog open={open} title="Konfirmasi Perubahan" onClose={() => setOpen(false)}>\n  <p>Token baru akan diterapkan ke seluruh komponen.</p>\n</Dialog>`;
      case 'Badge':
        return `import { Badge } from "@/rakit-ui/primitives";\n\n<Badge tone="${badgeTone}">Kontras ${primaryContrast.toFixed(2)}:1</Badge>`;
      case 'Toast':
        return `import { Toast } from "@/rakit-ui/primitives";\n\n// Live region aksesibel (role="status", aria-live="polite")\n<Toast toast={activeToast} onDismiss={clearToast} />`;
      case 'Card':
        return `import { Card } from "@/rakit-ui/primitives";\n\n<Card variant="${cardVariant}">\n  <h3>Ringkasan Token</h3>\n</Card>`;
    }
  })();

  const handleCopyCode = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(codeSnippet);
      setCopiedCode(true);
      onFireToast('pass', 'Cuplikan kode disalin', `Kode React/TS <${selected} /> siap ditempel.`);
      window.setTimeout(() => {
        setCopiedCode(false);
      }, 2000);
    } catch {
      onFireToast('warn', 'Salin manual', 'Browser membatasi akses clipboard otomatis.');
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0A0A0A]">
          Playground 8 Primitif Aksesibel
        </h1>
        <p className="mt-1 text-sm text-[#52525B]">
          Setiap primitif bereaksi langsung terhadap warna aksen ({workspace.brandHex}) dan radius (
          {workspace.radiusMd}px) aktif.
        </p>
      </div>

      {/* 8 Primitives Selector Strip */}
      <div
        role="tablist"
        aria-label="Pilih primitif komponen"
        className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1"
      >
        {PRIMITIVES.map((item) => {
          const active = item === selected;
          return (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setSelected(item);
              }}
              className={`font-mono-code min-h-[38px] shrink-0 whitespace-nowrap rounded-lg px-3 text-xs font-semibold transition-colors ${
                active
                  ? 'bg-[var(--rakit-brand-700)] text-white'
                  : 'border border-[#E5E7EB] bg-white text-[#52525B] hover:border-[#D4D4D8] hover:text-[#0A0A0A]'
              }`}
            >
              {item}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Left: Live Interactive Stage + Code Snippet */}
        <div className="space-y-4 xl:col-span-8">
          <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono-code text-[11px] font-medium text-[#71717A] uppercase">
                Panggung Pratinjau Langsung · &lt;{selected} /&gt;
              </span>
              <span className="font-mono-code rounded bg-[#F4F4F5] px-2 py-0.5 text-[11px] text-[#52525B]">
                {selected === 'Tabs'
                  ? 'Keyboard: ArrowLeft · ArrowRight · Home · End'
                  : selected === 'Dialog'
                    ? 'Keyboard: Tab · Escape · Kembalikan Fokus'
                    : 'Keyboard: Tab · Enter · Space'}
              </span>
            </div>

            <div className="stage-grid flex min-h-[220px] items-center justify-center rounded-lg border border-[#E5E7EB] p-6">
              {selected === 'Button' && (
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <Button
                    variant={btnVariant}
                    size={btnSize}
                    loading={btnLoading}
                    disabled={btnDisabled}
                    onClick={() => {
                      onFireToast(
                        'pass',
                        'Aksi Button terpicu',
                        `Variant "${btnVariant}" (${btnSize}) aktif dan aksesibel.`,
                      );
                    }}
                  >
                    Simpan Perubahan
                  </Button>
                  <Button
                    variant="secondary"
                    size={btnSize}
                    onClick={() => {
                      setDemoDialogOpen(true);
                    }}
                  >
                    Uji Dialog
                  </Button>
                </div>
              )}

              {selected === 'TextField' && (
                <div className="w-full max-w-sm">
                  <TextField
                    label="Nama Sistem Desain"
                    required
                    value={textSample}
                    onChange={(e) => {
                      setTextSample(e.target.value);
                    }}
                    helperText="Digunakan sebagai prefix variabel CSS saat ekspor."
                    {...(textShowError
                      ? { errorText: 'Nama sistem minimal 3 karakter alfanumerik.' }
                      : {})}
                  />
                </div>
              )}

              {selected === 'SelectField' && (
                <div className="w-full max-w-sm">
                  <SelectField
                    label="Ukuran Font Dasar"
                    value={selectValue}
                    onChange={(e) => {
                      setSelectValue(e.target.value);
                    }}
                    helperText="Pilihan dapat diakses penuh menggunakan tombol panah keyboard."
                    options={[
                      { value: '14', label: '14px · Antarmuka Padat (0.875rem)' },
                      { value: '16', label: '16px · Standar Web WCAG (1.00rem)' },
                    ]}
                  />
                </div>
              )}

              {selected === 'Tabs' && (
                <div className="w-full max-w-lg">
                  <Tabs
                    label="Demo Tab Aksesibel"
                    activeId={demoTabId}
                    onChange={setDemoTabId}
                    items={[
                      {
                        id: 'ringkasan',
                        label: 'Ringkasan',
                        content:
                          'Tekan ArrowRight atau ArrowLeft saat fokus di tab untuk berpindah antar panel sesuai W3C APG.',
                      },
                      {
                        id: 'tokens',
                        label: 'Token Warna',
                        content: `Warna aksen aktif saat ini adalah ${workspace.brandHex} dengan rasio kontras ${primaryContrast.toFixed(2)}:1 terhadap putih.`,
                      },
                      {
                        id: 'keyboard',
                        label: 'Pintasan',
                        content:
                          'Tombol Home melompat ke tab pertama, tombol End melompat langsung ke tab terakhir.',
                      },
                    ]}
                  />
                </div>
              )}

              {selected === 'Dialog' && (
                <div className="text-center">
                  <Button
                    onClick={() => {
                      setDemoDialogOpen(true);
                    }}
                  >
                    Buka Native &lt;Dialog /&gt;
                  </Button>
                  <p className="mt-2 text-xs text-[#52525B]">
                    Tekan Escape untuk menutup dan lihat fokus kembali ke tombol pemicu.
                  </p>
                </div>
              )}

              {selected === 'Badge' && (
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <Badge tone={badgeTone}>
                    {badgeTone === 'pass'
                      ? 'AAA 8.60:1'
                      : badgeTone === 'warn'
                        ? 'AA Besar 3.40:1'
                        : badgeTone === 'fail'
                          ? 'Gagal 2.10:1'
                          : 'W3C Token v1.0'}
                  </Badge>
                  <Badge tone="brand">Brand {workspace.brandHex}</Badge>
                </div>
              )}

              {selected === 'Toast' && (
                <div className="flex flex-wrap justify-center gap-2.5">
                  <Button
                    variant="primary"
                    onClick={() => {
                      onFireToast(
                        'pass',
                        'Token berhasil disimpan',
                        'Live region aria-live="polite" mengumumkan status tanpa mencuri fokus.',
                      );
                    }}
                  >
                    Picu Toast Sukses
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => {
                      onFireToast(
                        'warn',
                        'Periksa kontras warna',
                        'Gunakan step 700 ke atas untuk teks ukuran normal.',
                      );
                    }}
                  >
                    Picu Toast Peringatan
                  </Button>
                  <Button
                    variant="danger"
                    onClick={() => {
                      onFireToast(
                        'fail',
                        'Validasi gagal',
                        'Format warna hex harus 6 digit (#RRGGBB).',
                      );
                    }}
                  >
                    Picu Toast Error
                  </Button>
                </div>
              )}

              {selected === 'Card' && (
                <Card variant={cardVariant} className="w-full max-w-md space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-sm font-bold text-[#0A0A0A]">
                      Kartu Permukaan ({cardVariant})
                    </h3>
                    <Badge tone="brand">r={workspace.radiusMd + 4}px</Badge>
                  </div>
                  <p className="text-xs leading-relaxed text-[#52525B]">
                    Wadah konten serbaguna dengan batas rambut 1px dan radius tersinkron ke token
                    studio.
                  </p>
                </Card>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono-code text-[#166534]">
                Kontras teks putih di atas {workspace.brandHex}: {primaryContrast.toFixed(2)}:1
              </span>
              <span className="font-mono-code text-[#71717A]">
                Radius aktif: {workspace.radiusMd}px
              </span>
            </div>
          </div>

          {/* Copyable Code Snippet */}
          <div className="rounded-xl bg-[#18181B] p-4 text-white">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <span className="font-mono-code text-[11px] font-medium text-[#A1A1AA] uppercase">
                Cuplikan Kode React + TypeScript
              </span>
              <button
                type="button"
                onClick={() => {
                  void handleCopyCode();
                }}
                className="font-display rounded-md bg-[var(--rakit-brand-700)] px-3 py-1 text-xs font-semibold text-white hover:bg-[var(--rakit-brand-800)]"
              >
                {copiedCode ? 'Tersalin ✓' : 'Salin Kode'}
              </button>
            </div>
            <pre className="font-mono-code overflow-x-auto text-xs leading-relaxed text-[#F4F4F5]">
              <code>{codeSnippet}</code>
            </pre>
          </div>
        </div>

        {/* Right: Property Inspector */}
        <aside className="rounded-xl border border-[#E5E7EB] bg-white p-5 xl:col-span-4">
          <h2 className="font-display text-base font-bold text-[#0A0A0A]">Inspector Properti</h2>
          <p className="mt-0.5 text-xs text-[#52525B]">
            Ubah properti komponen dan token radius secara langsung.
          </p>

          <div className="mt-5 space-y-5">
            {selected === 'Button' && (
              <>
                <div className="space-y-1.5">
                  <span className="block text-xs font-semibold text-[#52525B]">Variant</span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(['primary', 'secondary', 'ghost', 'danger'] as const).map((v) => (
                      <button
                        key={v}
                        type="button"
                        aria-pressed={btnVariant === v}
                        onClick={() => {
                          setBtnVariant(v);
                        }}
                        className={`font-mono-code min-h-[36px] rounded-md border text-xs font-medium ${
                          btnVariant === v
                            ? 'border-[var(--rakit-brand-200)] bg-[var(--rakit-brand-50)] text-[var(--rakit-brand-700)]'
                            : 'border-[#E5E7EB] bg-[#FAFAFA] text-[#52525B]'
                        }`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="block text-xs font-semibold text-[#52525B]">Ukuran (Size)</span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['sm', 'md', 'lg'] as const).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        aria-pressed={btnSize === sz}
                        onClick={() => {
                          setBtnSize(sz);
                        }}
                        className={`font-mono-code min-h-[36px] rounded-md border text-xs font-medium ${
                          btnSize === sz
                            ? 'border-[var(--rakit-brand-200)] bg-[var(--rakit-brand-50)] text-[var(--rakit-brand-700)]'
                            : 'border-[#E5E7EB] bg-[#FAFAFA] text-[#52525B]'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="flex items-center justify-between gap-2 text-xs font-medium text-[#0A0A0A]">
                  <span>Status Loading (aria-busy)</span>
                  <input
                    type="checkbox"
                    checked={btnLoading}
                    onChange={(e) => {
                      setBtnLoading(e.target.checked);
                    }}
                    className="h-4 w-4 accent-[var(--rakit-brand-700)]"
                  />
                </label>

                <label className="flex items-center justify-between gap-2 text-xs font-medium text-[#0A0A0A]">
                  <span>Status Disabled</span>
                  <input
                    type="checkbox"
                    checked={btnDisabled}
                    onChange={(e) => {
                      setBtnDisabled(e.target.checked);
                    }}
                    className="h-4 w-4 accent-[var(--rakit-brand-700)]"
                  />
                </label>
              </>
            )}

            {selected === 'TextField' && (
              <label className="flex items-center justify-between gap-2 text-xs font-medium text-[#0A0A0A]">
                <span>Simulasikan Status Error</span>
                <input
                  type="checkbox"
                  checked={textShowError}
                  onChange={(e) => {
                    setTextShowError(e.target.checked);
                  }}
                  className="h-4 w-4 accent-[var(--rakit-brand-700)]"
                />
              </label>
            )}

            {selected === 'Badge' && (
              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-[#52525B]">Tone Badge</span>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['pass', 'warn', 'fail', 'brand', 'neutral'] as const).map((tone) => (
                    <button
                      key={tone}
                      type="button"
                      aria-pressed={badgeTone === tone}
                      onClick={() => {
                        setBadgeTone(tone);
                      }}
                      className={`font-mono-code min-h-[36px] rounded-md border text-xs font-medium ${
                        badgeTone === tone
                          ? 'border-[var(--rakit-brand-200)] bg-[var(--rakit-brand-50)] text-[var(--rakit-brand-700)]'
                          : 'border-[#E5E7EB] bg-[#FAFAFA] text-[#52525B]'
                      }`}
                    >
                      {tone}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {selected === 'Card' && (
              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-[#52525B]">Variant Kartu</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['bordered', 'elevated', 'interactive'] as const).map((cv) => (
                    <button
                      key={cv}
                      type="button"
                      aria-pressed={cardVariant === cv}
                      onClick={() => {
                        setCardVariant(cv);
                      }}
                      className={`font-mono-code min-h-[36px] rounded-md border text-xs font-medium ${
                        cardVariant === cv
                          ? 'border-[var(--rakit-brand-200)] bg-[var(--rakit-brand-50)] text-[var(--rakit-brand-700)]'
                          : 'border-[#E5E7EB] bg-[#FAFAFA] text-[#52525B]'
                      }`}
                    >
                      {cv}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Shared Global Radius Token Control */}
            <div className="space-y-1.5 border-t border-[#E5E7EB] pt-4">
              <span className="block text-xs font-semibold text-[#52525B]">
                Token Radius Global (--radius-md)
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {RADIUS_CHOICES.map((r) => (
                  <button
                    key={r}
                    type="button"
                    aria-pressed={workspace.radiusMd === r}
                    onClick={() => {
                      onChangeRadius(r);
                    }}
                    className={`font-mono-code min-h-[36px] rounded-md border text-xs font-medium ${
                      workspace.radiusMd === r
                        ? 'border-[var(--rakit-brand-200)] bg-[var(--rakit-brand-50)] text-[var(--rakit-brand-700)]'
                        : 'border-[#E5E7EB] bg-[#FAFAFA] text-[#52525B]'
                    }`}
                  >
                    {r}px
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>
      </div>

      <Dialog
        open={demoDialogOpen}
        title="Pratinjau Native Dialog Aksesibel"
        description="Memakai elemen <dialog> bawaan browser dengan penutup Escape dan pemulihan fokus."
        onClose={() => {
          setDemoDialogOpen(false);
        }}
      >
        <p className="text-sm leading-relaxed text-[#52525B]">
          Dialog ini mengunci interaksi latar belakang tanpa pustaka eksternal. Tekan tombol{' '}
          <kbd className="font-mono-code rounded border border-[#D4D4D8] bg-[#F4F4F5] px-1.5 py-0.5 text-xs">
            Escape
          </kbd>{' '}
          atau klik tombol di bawah untuk menutup.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button
            variant="secondary"
            onClick={() => {
              setDemoDialogOpen(false);
            }}
          >
            Batal
          </Button>
          <Button
            onClick={() => {
              setDemoDialogOpen(false);
              onFireToast('pass', 'Dialog dikonfirmasi', 'Fokus dikembalikan ke tombol pemicu.');
            }}
          >
            Konfirmasi
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
