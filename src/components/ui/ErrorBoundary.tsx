import React from "react";
import { isRouteErrorResponse, useRouteError } from "react-router-dom";

interface FallbackViewProps {
  isChunkError?: boolean;
  onRetry?: () => void;
}

const isDynamicImportError = (error: unknown): boolean => {
  if (!error) return false;
  const message =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : typeof error === "object" && "message" in error && typeof (error as { message?: unknown }).message === "string"
          ? (error as { message: string }).message
          : "";
  return /Failed to fetch dynamically imported module|Importing a module script failed|ChunkLoadError|Loading chunk/i.test(
    message,
  );
};

const ErrorRecoveryView: React.FC<FallbackViewProps> = ({ isChunkError = false, onRetry }) => {
  const handleReload = () => {
    if (onRetry) {
      onRetry();
    }
    window.location.reload();
  };

  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center min-h-[100svh] bg-[#03050a] px-6 py-16 text-slate-200"
    >
      <div className="max-w-lg w-full border-y border-white/[0.1] py-12 text-center space-y-6">
        <span className="typography-label text-cyan-400 block">
          {isChunkError ? "Обновление версии" : "Временный сбой экрана"}
        </span>
        <h1 className="typography-h2 text-white leading-tight text-balance">
          {isChunkError ? "Сайт обновился в фоне" : "Не удалось отобразить раздел"}
        </h1>
        <p className="typography-lead text-slate-400 text-pretty">
          {isChunkError
            ? "Пока вкладка была открыта, вышла свежая сборка. Обновите страницу — всё откроется корректно."
            : "Произошёл локальный сбой при отрисовке страницы. Перезагрузите экран или вернитесь на главную."}
        </p>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleReload}
            className="inline-flex items-center justify-center rounded-full bg-white text-[#03050a] px-7 py-3 text-sm font-semibold tracking-wide transition-transform duration-200 active:scale-[0.97] hover:bg-slate-100 cursor-pointer"
          >
            Обновить страницу
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-full border border-white/[0.16] bg-white/[0.03] text-slate-100 px-7 py-3 text-sm font-medium tracking-wide transition-colors duration-200 hover:border-white/30 hover:bg-white/[0.06]"
          >
            На главную
          </a>
        </div>
      </div>
    </div>
  );
};

export const RouteErrorFallback: React.FC = () => {
  const error = useRouteError();
  const chunkError = isDynamicImportError(error);

  if (isRouteErrorResponse(error) && error.status === 404) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[100svh] bg-[#03050a] px-6 text-slate-200">
        <div className="max-w-lg w-full border-y border-white/[0.1] py-12 text-center space-y-6">
          <span className="typography-label text-cyan-400 block">Ошибка навигации</span>
          <h1 className="typography-display text-white leading-none tabular-nums">404</h1>
          <p className="typography-lead text-slate-400">
            Страница не найдена. Возможно, ссылка устарела или в адресе допущена опечатка.
          </p>
          <div className="pt-2">
            <a
              href="/"
              className="inline-flex items-center justify-center rounded-full bg-white text-[#03050a] px-7 py-3 text-sm font-semibold tracking-wide transition-transform duration-200 active:scale-[0.97] hover:bg-slate-100"
            >
              Вернуться на главную
            </a>
          </div>
        </div>
      </div>
    );
  }

  return <ErrorRecoveryView isChunkError={chunkError} />;
};

interface AppErrorBoundaryState {
  hasError: boolean;
  isChunkError: boolean;
}

export class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  AppErrorBoundaryState
> {
  state: AppErrorBoundaryState = {
    hasError: false,
    isChunkError: false,
  };

  static getDerivedStateFromError(error: unknown): AppErrorBoundaryState {
    return {
      hasError: true,
      isChunkError: isDynamicImportError(error),
    };
  }

  componentDidCatch(_error: unknown) {
    // Error UI is handled declaratively by ErrorRecoveryView; dev errors still surface in devtools.
  }

  render() {
    if (this.state.hasError) {
      return (
        <ErrorRecoveryView
          isChunkError={this.state.isChunkError}
          onRetry={() => this.setState({ hasError: false, isChunkError: false })}
        />
      );
    }
    return this.props.children;
  }
}
