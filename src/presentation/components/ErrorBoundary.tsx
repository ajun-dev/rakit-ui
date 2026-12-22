import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  readonly children: ReactNode;
}

interface ErrorBoundaryState {
  readonly hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('RakitUI ErrorBoundary:', error, info.componentStack);
  }

  override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <main className="flex min-h-screen items-center justify-center bg-[#FAFAFA] p-6">
          <section className="w-full max-w-md rounded-xl border border-[#E5E7EB] bg-white p-6 text-center">
            <h1 className="font-display text-lg font-bold text-[#0A0A0A]">
              Terjadi kendala saat menampilkan RakitUI
            </h1>
            <p className="mt-2 text-sm text-[#52525B]">
              Pengaturan token lokal Anda tetap aman. Muat ulang halaman untuk melanjutkan.
            </p>
            <button
              type="button"
              onClick={() => {
                window.location.reload();
              }}
              className="mt-5 rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white"
            >
              Muat Ulang Studio
            </button>
          </section>
        </main>
      );
    }
    return this.props.children;
  }
}
