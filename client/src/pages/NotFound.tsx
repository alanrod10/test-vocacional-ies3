import { ThemeToggle } from "@/components/ThemeToggle";
import { InstitutionalFooter } from "@/components/InstitutionalFooter";
import { INSTITUTIONAL_INFO } from "@shared/vocational";
import { AlertCircle, Home } from "lucide-react";
import { useLocation } from "wouter";

export default function NotFound() {
  const [, setLocation] = useLocation();

  const handleGoHome = () => {
    setLocation("/");
  };

  return (
    <div className="ies-canvas flex min-h-screen w-full flex-col">
      <header className="ies-header sticky top-0 z-30">
        <div className="mx-auto flex h-[72px] max-w-5xl items-center justify-between px-4 sm:px-6">
          <button
            type="button"
            onClick={handleGoHome}
            className="flex items-center gap-2.5 text-left"
          >
            <span className="inline-grid h-10 w-10 place-items-center rounded-xl border border-red-200/80 bg-white p-1 shadow-xs dark:border-zinc-700 dark:bg-white/95">
              <img
                src={INSTITUTIONAL_INFO.logoUrl}
                alt="Escudo oficial IES N.° 3"
                className="h-full w-full object-contain"
              />
            </span>
            <span className="font-display text-base font-black tracking-tight text-[#111827] dark:text-zinc-100">
              {INSTITUTIONAL_INFO.shortName}
            </span>
          </button>
          <ThemeToggle />
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="ies-card w-full max-w-lg rounded-3xl p-8 text-center sm:p-10">
          <div className="mb-6 flex justify-center">
            <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-[#B91C1C] ring-1 ring-red-200/70 dark:bg-red-500/15 dark:text-red-400 dark:ring-red-400/25">
              <AlertCircle className="h-9 w-9" />
            </div>
          </div>

          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#B91C1C] dark:text-amber-300">
            Error 404
          </p>
          <h1 className="mt-2 font-display text-3xl font-black tracking-tight text-[#111827] dark:text-zinc-100">
            Página no encontrada
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            La dirección que buscás no existe o fue movida. Podés volver al inicio de la Plataforma
            de Orientación Vocacional y Oferta Académica 2027 del IES N.° 3.
          </p>

          <div
            id="not-found-button-group"
            className="mt-7 flex flex-col justify-center gap-3 sm:flex-row"
          >
            <button
              type="button"
              onClick={handleGoHome}
              className="ies-btn-primary inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-6 py-2.5 font-display text-sm font-extrabold"
            >
              <Home className="h-4 w-4" />
              Volver al inicio
            </button>
          </div>
        </div>
      </main>

      <InstitutionalFooter />
    </div>
  );
}
