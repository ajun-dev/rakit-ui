import { useRef, useState } from 'react';
import { serializeTokensByFormat } from '../../domain/tokens/tokenSerializers';
import type { ExportFormat, TokenWorkspace } from '../../domain/tokens/types';
import { validateImportedW3cTokenJson } from '../../infrastructure/validation/tokenSchemas';
import { Button } from '../primitives/Button';
import { Dialog } from '../primitives/Dialog';
import type { ToastTone } from '../primitives/Toast';

interface ExportTokensModalProps {
  readonly open: boolean;
  readonly workspace: TokenWorkspace;
  readonly onClose: () => void;
  readonly onImportWorkspace: (next: TokenWorkspace) => void;
  readonly onResetWorkspace: () => void;
  readonly onFireToast: (tone: ToastTone, title: string, description: string) => void;
}

const FORMAT_TABS: readonly {
  readonly id: ExportFormat;
  readonly label: string;
  readonly ext: string;
}[] = [
  { id: 'w3c-json', label: 'W3C JSON', ext: 'json' },
  { id: 'css-vars', label: 'CSS Variables', ext: 'css' },
  { id: 'tailwind-v4', label: 'Tailwind v4 @theme', ext: 'css' },
];

export function ExportTokensModal({
  open,
  workspace,
  onClose,
  onImportWorkspace,
  onResetWorkspace,
  onFireToast,
}: ExportTokensModalProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [format, setFormat] = useState<ExportFormat>('w3c-json');
  const [importErrors, setImportErrors] = useState<readonly string[]>([]);
  const [confirmReset, setConfirmReset] = useState<boolean>(false);

  const output = serializeTokensByFormat(workspace, format);
  const activeTab = FORMAT_TABS.find((t) => t.id === format) ?? FORMAT_TABS[0];

  const handleCopy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(output);
      onFireToast(
        'pass',
        'Token disalin ke clipboard',
        `Format ${activeTab?.label ?? format} siap ditempel ke proyek Anda.`,
      );
    } catch {
      onFireToast('warn', 'Clipboard dibatasi', 'Salin manual dari kotak kode di dalam dialog.');
    }
  };

  const handleDownload = (): void => {
    const ext = activeTab?.ext ?? 'json';
    const blob = new Blob([output], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `rakitui-tokens.${ext}`;
    link.click();
    URL.revokeObjectURL(url);
    onFireToast('pass', 'Berkas token diunduh', `rakitui-tokens.${ext} berhasil disimpan.`);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>): void => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const result = validateImportedW3cTokenJson(content);
      if (result.ok) {
        setImportErrors([]);
        onImportWorkspace(result.workspace);
        onFireToast(
          'pass',
          'Token W3C berhasil diimpor',
          `Warna aksen ${result.workspace.brandHex} dan radius ${result.workspace.radiusMd}px diterapkan.`,
        );
      } else {
        setImportErrors(result.errors);
      }
    };
    reader.readAsText(file, 'utf-8');
    event.target.value = '';
  };

  return (
    <Dialog
      open={open}
      title="Ekspor & Impor W3C Design Tokens"
      description="Salin atau unduh token aktif dalam 3 format standar industri, atau pulihkan dari berkas W3C JSON tervalidasi Zod."
      onClose={() => {
        setConfirmReset(false);
        onClose();
      }}
    >
      <div className="space-y-4">
        <div
          role="tablist"
          aria-label="Format ekspor token"
          className="grid grid-cols-3 gap-1 rounded-lg bg-[#F4F4F5] p-1"
        >
          {FORMAT_TABS.map((tab) => {
            const selected = tab.id === format;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  setFormat(tab.id);
                }}
                className={`font-mono-code min-h-[36px] rounded-md px-2 text-[11.5px] font-semibold transition-colors ${
                  selected
                    ? 'bg-white text-[var(--rakit-brand-700)] shadow-xs'
                    : 'text-[#52525B] hover:text-[#0A0A0A]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <pre className="font-mono-code max-h-60 overflow-auto rounded-lg bg-[#18181B] p-4 text-[11.5px] leading-relaxed text-[#F4F4F5]">
          <code>{output}</code>
        </pre>

        {importErrors.length > 0 && (
          <div
            role="alert"
            className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs text-[#B91C1C]"
          >
            <p className="font-semibold">Berkas token W3C gagal validasi Zod:</p>
            <ul className="mt-1 list-disc space-y-0.5 pl-4">
              {importErrors.map((err) => (
                <li key={err}>{err}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              aria-label="Unggah berkas W3C Design Tokens JSON"
              onChange={handleFileChange}
              className="sr-only"
            />
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                fileRef.current?.click();
              }}
            >
              Impor W3C JSON
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                void handleCopy();
              }}
            >
              Salin
            </Button>
            <Button size="sm" onClick={handleDownload}>
              Unduh .{activeTab?.ext ?? 'json'}
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E7EB] pt-3">
          <span className="text-xs text-[#52525B]">
            {confirmReset
              ? 'Yakin kembalikan token ke preset Cobalt Studio?'
              : 'Ingin mengembalikan token bawaan?'}
          </span>
          {confirmReset ? (
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setConfirmReset(false);
                }}
              >
                Batal
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  setConfirmReset(false);
                  onResetWorkspace();
                  onClose();
                }}
              >
                Ya, Reset Token
              </Button>
            </div>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setConfirmReset(true);
              }}
            >
              Reset Bawaan
            </Button>
          )}
        </div>
      </div>
    </Dialog>
  );
}
