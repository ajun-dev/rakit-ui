import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from './App';
import type { PresetFetchResult, TokenPresetRepository } from './domain/tokens/ports';
import { FALLBACK_TOKEN_CATALOG } from './infrastructure/presets/fallbackPresets';
import { InMemoryTokenRepository } from './infrastructure/storage/localTokenRepository';

class StubTokenPresetRepository implements TokenPresetRepository {
  fetchPresets(): Promise<PresetFetchResult> {
    return Promise.resolve({
      catalog: FALLBACK_TOKEN_CATALOG,
      isOfflineFallback: false,
    });
  }
}

describe('RakitUI Studio — Keyboard A11y & Integration', () => {
  it('supports W3C ARIA ArrowRight keyboard navigation on Tabs primitive', async () => {
    const user = userEvent.setup();
    render(
      <App
        presetRepository={new StubTokenPresetRepository()}
        tokenRepository={new InMemoryTokenRepository()}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Playground Komponen' }));
    await user.click(screen.getByRole('tab', { name: 'Tabs' }));

    const firstTab = screen.getByRole('tab', { name: 'Ringkasan' });
    firstTab.focus();
    await user.keyboard('{ArrowRight}');

    expect(screen.getByRole('tab', { name: 'Token Warna' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  it('opens native Dialog and closes cleanly with Escape key', async () => {
    const user = userEvent.setup();
    render(
      <App
        presetRepository={new StubTokenPresetRepository()}
        tokenRepository={new InMemoryTokenRepository()}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Playground Komponen' }));
    await user.click(screen.getByRole('button', { name: 'Uji Dialog' }));
    expect(screen.getByText('Pratinjau Native Dialog Aksesibel')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByText('Pratinjau Native Dialog Aksesibel')).not.toBeInTheDocument();
  });

  it('announces live region Toast with aria-live="polite" and updates custom hex contrast', async () => {
    const user = userEvent.setup();
    render(
      <App
        presetRepository={new StubTokenPresetRepository()}
        tokenRepository={new InMemoryTokenRepository()}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Playground Komponen' }));
    await user.click(screen.getByRole('tab', { name: 'Toast' }));
    await user.click(screen.getByRole('button', { name: 'Picu Toast Sukses' }));

    const statusRegion = screen.getByRole('status');
    expect(statusRegion).toHaveAttribute('aria-live', 'polite');
    expect(statusRegion).toHaveTextContent('Token berhasil disimpan');

    // Switch to Warna & Kontras and apply custom hex
    await user.click(screen.getByRole('button', { name: 'Warna & Kontras WCAG' }));
    const hexField = screen.getByLabelText('Warna Hex Kustom (#RRGGBB)');
    await user.clear(hexField);
    await user.type(hexField, '#0F766E');
    await user.click(screen.getByRole('button', { name: 'Terapkan' }));

    expect(screen.getByText(/Seed: #0F766E/i)).toBeInTheDocument();
  });

  it('opens Export W3C Tokens modal and switches between W3C JSON, CSS, and Tailwind v4', async () => {
    const user = userEvent.setup();
    render(
      <App
        presetRepository={new StubTokenPresetRepository()}
        tokenRepository={new InMemoryTokenRepository()}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Ekspor Token' }));
    expect(screen.getByText('Ekspor & Impor W3C Design Tokens')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Tailwind v4 @theme' }));
    expect(screen.getByText(/@theme \{/)).toBeInTheDocument();
  });
});
