import { useCallback, useMemo, useState } from 'react';
import { useDesignStudio } from './application/useDesignStudio';
import { useTokenPresets } from './application/useTokenPresets';
import type { DesignTokenRepository, TokenPresetRepository } from './domain/tokens/ports';
import type { StudioSection } from './domain/tokens/types';
import { HttpTokenPresetRepository } from './infrastructure/presets/httpPresetRepository';
import { LocalStorageTokenRepository } from './infrastructure/storage/localTokenRepository';
import { ExportTokensModal } from './presentation/components/ExportTokensModal';
import { Button } from './presentation/primitives/Button';
import { Toast, type ToastMessage, type ToastTone } from './presentation/primitives/Toast';
import { AccessibilityView } from './presentation/views/AccessibilityView';
import { ColorStudioView } from './presentation/views/ColorStudioView';
import { FormStatusView } from './presentation/views/FormStatusView';
import { OverviewView } from './presentation/views/OverviewView';
import { PlaygroundView } from './presentation/views/PlaygroundView';
import { TypographyView } from './presentation/views/TypographyView';

interface AppProps {
  readonly presetRepository?: TokenPresetRepository;
  readonly tokenRepository?: DesignTokenRepository;
}

const NAV_ITEMS: readonly {
  readonly id: StudioSection;
  readonly label: string;
  readonly breadcrumb: string;
}[] = [
  { id: 'fondasi', label: 'Ringkasan & Fondasi', breadcrumb: 'Fondasi & Arsitektur' },
  { id: 'playground', label: 'Playground Komponen', breadcrumb: 'Playground Komponen' },
  { id: 'warna', label: 'Warna & Kontras WCAG', breadcrumb: 'Warna & Kontras WCAG' },
  { id: 'tipografi', label: 'Tipografi & Spasi', breadcrumb: 'Tipografi & Spasi' },
  { id: 'aksesibilitas', label: 'Uji Aksesibilitas', breadcrumb: 'Uji Aksesibilitas' },
  { id: 'formulir', label: 'Formulir & Status', breadcrumb: 'Formulir & Status' },
];

export function App({ presetRepository, tokenRepository }: AppProps) {
  const defaultPresetRepo = useMemo(
    () => presetRepository ?? new HttpTokenPresetRepository(),
    [presetRepository],
  );
  const defaultTokenRepo = useMemo(
    () => tokenRepository ?? new LocalStorageTokenRepository(),
    [tokenRepository],
  );

  const presetsState = useTokenPresets(defaultPresetRepo);
  const studio = useDesignStudio(defaultTokenRepo, presetsState.catalog.presets);

  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [exportModalOpen, setExportModalOpen] = useState<boolean>(false);
  const [activeToast, setActiveToast] = useState<ToastMessage | null>(null);

  const fireToast = useCallback((tone: ToastTone, title: string, description: string) => {
    setActiveToast({ id: `toast-${Date.now()}`, tone, title, description });
  }, []);

  const currentNav = NAV_ITEMS.find((item) => item.id === studio.section) ?? NAV_ITEMS[0];
  const activePresetName =
    presetsState.catalog.presets.find((p) => p.id === studio.workspace.presetId)?.name ?? 'Kustom';

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#0A0A0A] lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
      {/* Desktop Left Documentation Sidebar */}
      <aside
        aria-label="Navigasi dokumentasi RakitUI"
        className="hidden border-r border-[#E5E7EB] bg-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:justify-between lg:p-5"
      >
        <div className="space-y-6">
          <button
            type="button"
            onClick={() => {
              studio.setSection('fondasi');
            }}
            className="flex items-center gap-2.5 text-left"
          >
            <span
              aria-hidden="true"
              className="font-display flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--rakit-brand-700)] text-sm font-bold text-white"
            >
              R
            </span>
            <span className="leading-tight">
              <span className="font-display block text-[15px] font-bold text-[#0A0A0A]">
                RakitUI
              </span>
              <span className="font-mono-code block text-[10.5px] text-[#52525B]">
                Design System Studio
              </span>
            </span>
          </button>

          <nav aria-label="Bagian dokumentasi" className="space-y-1">
            <p className="font-mono-code px-2 pb-1.5 text-[10px] font-medium tracking-wider text-[#71717A] uppercase">
              Dokumentasi &amp; Studio
            </p>
            {NAV_ITEMS.map((item) => {
              const active = item.id === studio.section;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => {
                    studio.setSection(item.id);
                  }}
                  className={`font-display flex min-h-[40px] w-full items-center rounded-lg px-3 text-left text-[13px] transition-colors ${
                    active
                      ? 'border border-[var(--rakit-brand-200)] bg-[var(--rakit-brand-50)] font-semibold text-[var(--rakit-brand-700)]'
                      : 'font-medium text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#0A0A0A]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2.5 border-t border-[#E5E7EB] pt-4">
          <Button
            size="sm"
            className="w-full"
            onClick={() => {
              setExportModalOpen(true);
            }}
          >
            Ekspor W3C Tokens
          </Button>
          <p className="font-mono-code text-center text-[10px] text-[#71717A]">
            v1.0.0 · WCAG 2.2 AA · 72 Vars
          </p>
        </div>
      </aside>

      {/* Main Column: Top Bar + Mobile Drawer + Content */}
      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 border-b border-[#E5E7EB] bg-white">
          <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-7">
            <div className="flex min-w-0 items-center gap-2.5">
              <button
                type="button"
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-studio-drawer"
                aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
                onClick={() => {
                  setMobileMenuOpen((prev) => !prev);
                }}
                className="font-mono-code inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E5E7EB] bg-[#FAFAFA] text-sm font-bold text-[#0A0A0A] lg:hidden"
              >
                {mobileMenuOpen ? '×' : '≡'}
              </button>
              <span className="font-mono-code truncate text-xs font-medium text-[#52525B]">
                RakitUI / {currentNav?.breadcrumb ?? 'Fondasi'}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  studio.setSection('warna');
                }}
                className="font-mono-code hidden shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-[var(--rakit-brand-200)] bg-[var(--rakit-brand-50)] px-3 py-1.5 text-[11.5px] font-medium text-[var(--rakit-brand-700)] sm:inline-flex"
              >
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: studio.workspace.brandHex }}
                />
                <span>
                  {activePresetName} ({studio.workspace.brandHex})
                </span>
              </button>

              <Button
                size="sm"
                onClick={() => {
                  setExportModalOpen(true);
                }}
              >
                Ekspor Token
              </Button>
            </div>
          </div>

          {mobileMenuOpen && (
            <nav
              id="mobile-studio-drawer"
              aria-label="Navigasi seluler RakitUI"
              className="border-t border-[#E5E7EB] bg-white px-4 py-3 lg:hidden"
            >
              <div className="grid grid-cols-1 gap-1">
                {NAV_ITEMS.map((item) => {
                  const active = item.id === studio.section;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-current={active ? 'page' : undefined}
                      onClick={() => {
                        studio.setSection(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`font-display flex min-h-[42px] items-center rounded-lg px-3 text-left text-sm ${
                        active
                          ? 'bg-[var(--rakit-brand-50)] font-semibold text-[var(--rakit-brand-700)]'
                          : 'font-medium text-[#52525B]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </nav>
          )}
        </header>

        {presetsState.isOfflineFallback && presetsState.problem !== undefined && (
          <div
            role="status"
            className="border-b border-[#FDE68A] bg-[#FFFBEB] px-4 py-2 text-center text-xs font-medium text-[#B45309]"
          >
            {presetsState.problem.title}: {presetsState.problem.detail}
          </div>
        )}

        <main
          id="main-content"
          className="mx-auto w-full max-w-[1180px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-7"
        >
          {studio.section === 'fondasi' && <OverviewView onNavigate={studio.setSection} />}

          {studio.section === 'playground' && (
            <PlaygroundView
              workspace={studio.workspace}
              onChangeRadius={studio.setRadiusMd}
              onFireToast={fireToast}
            />
          )}

          {studio.section === 'warna' && (
            <ColorStudioView
              presets={presetsState.catalog.presets}
              isLoadingPresets={presetsState.isLoading}
              workspace={studio.workspace}
              tonalScale={studio.tonalScale}
              contrastMatrix={studio.contrastMatrix}
              onApplyPreset={studio.applyPreset}
              onApplyCustomHex={studio.setBrandHex}
            />
          )}

          {studio.section === 'tipografi' && (
            <TypographyView
              workspace={studio.workspace}
              typographyScale={studio.typographyScale}
              onChangeRatio={studio.setModularRatio}
              onChangeBaseSize={studio.setBaseFontSize}
            />
          )}

          {studio.section === 'aksesibilitas' && <AccessibilityView />}

          {studio.section === 'formulir' && <FormStatusView onFireToast={fireToast} />}
        </main>
      </div>

      <ExportTokensModal
        open={exportModalOpen}
        workspace={studio.workspace}
        onClose={() => {
          setExportModalOpen(false);
        }}
        onImportWorkspace={studio.replaceWorkspace}
        onResetWorkspace={() => {
          const first = presetsState.catalog.presets[0];
          if (first !== undefined) {
            studio.resetWorkspace(first);
            fireToast('pass', 'Token dikembalikan', `Preset ${first.name} aktif kembali.`);
          }
        }}
        onFireToast={fireToast}
      />

      <Toast
        toast={activeToast}
        onDismiss={() => {
          setActiveToast(null);
        }}
      />
    </div>
  );
}

export default App;
