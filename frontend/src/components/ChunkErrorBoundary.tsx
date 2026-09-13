import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ChunkErrorBoundaryProps {
  children: ReactNode;
}

interface ChunkErrorBoundaryState {
  hasError: boolean;
  isChunkError: boolean;
}

function isDynamicImportError(error: Error) {
  return (
    error.message.includes('Failed to fetch dynamically imported module') ||
    error.message.includes('Importing a module script failed') ||
    error.message.includes('ChunkLoadError') ||
    error.name === 'ChunkLoadError'
  );
}

export class ChunkErrorBoundary extends Component<ChunkErrorBoundaryProps, ChunkErrorBoundaryState> {
  state: ChunkErrorBoundaryState = {
    hasError: false,
    isChunkError: false,
  };

  static getDerivedStateFromError(error: Error): ChunkErrorBoundaryState {
    return {
      hasError: true,
      isChunkError: isDynamicImportError(error),
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Keep a bounded diagnostic for support without exposing user data.
    console.error('Route render failed', { error: error.message, componentStack: info.componentStack });
  }

  private reloadPage = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center px-4">
        <div className="w-full max-w-md rounded-2xl border border-primary/10 bg-white p-8 text-center shadow-xl">
          <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <span className="text-2xl font-extrabold">!</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900">
            {this.state.isChunkError ? 'O sistema foi atualizado' : 'Erro inesperado'}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-500">
            {this.state.isChunkError
              ? 'Uma nova versão está disponível. Atualize a página para carregar os arquivos mais recentes.'
              : 'Não foi possível carregar esta tela. Atualize a página para tentar novamente.'}
          </p>
          <button
            type="button"
            onClick={this.reloadPage}
            className="mt-6 inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-text transition-all hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2"
          >
            Atualizar página
          </button>
        </div>
      </div>
    );
  }
}
