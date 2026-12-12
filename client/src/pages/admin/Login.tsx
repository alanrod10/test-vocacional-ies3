import React, { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Lock, User, ShieldCheck, ArrowLeft, Loader2 } from "lucide-react";
import { InstitutionalFooter } from "@/components/InstitutionalFooter";
import { ThemeToggle } from "@/components/ThemeToggle";
import { INSTITUTIONAL_INFO } from "@shared/vocational";

export default function AdminLogin() {
  const [, setLocation] = useLocation();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const utils = trpc.useUtils();

  const meQuery = trpc.adminAuth.me.useQuery();
  const loginMutation = trpc.adminAuth.login.useMutation({
    onSuccess: async (data) => {
      toast.success(`Sesión iniciada correctamente: ${data.user.username} (${data.user.role}).`);
      await utils.adminAuth.me.invalidate();
      setLocation("/admin");
    },
    onError: (err) => {
      toast.error(err.message || "Credenciales incorrectas.");
    },
  });

  // Si ya tiene sesión activa, redirigir directo al dashboard fuera de la fase de render
  useEffect(() => {
    if (meQuery.data) {
      setLocation("/admin");
    }
  }, [meQuery.data, setLocation]);

  if (meQuery.data) {
    return null;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      toast.error("Es obligatorio completar usuario y contraseña.");
      return;
    }
    loginMutation.mutate({ username: username.trim(), password });
  };

  return (
    <div className="ies-canvas flex min-h-screen flex-col text-[#111827] dark:text-zinc-100">
      <header className="ies-header sticky top-0 z-30">
        <div className="mx-auto flex h-[68px] max-w-5xl items-center justify-between px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setLocation("/")}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-2.5 text-xs font-extrabold text-zinc-600 transition hover:bg-zinc-100 hover:text-[#111827] dark:text-zinc-300 dark:hover:bg-[#1F242F] dark:hover:text-white"
          >
            <ArrowLeft size={15} /> Volver al test vocacional
          </button>
          <ThemeToggle />
        </div>
      </header>

      <main className="flex flex-1 flex-col justify-center px-4 py-10 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <div className="text-center">
            <span className="mx-auto inline-grid h-20 w-20 place-items-center rounded-2xl border-2 border-red-200/80 bg-white p-2 shadow-[0_10px_28px_-8px_rgba(153,27,27,0.3)] ring-4 ring-amber-400/15 dark:border-zinc-700 dark:bg-white/95 dark:shadow-[0_12px_30px_-8px_rgba(0,0,0,0.65)]">
              <img
                src={INSTITUTIONAL_INFO.logoUrl}
                alt="Escudo oficial IES N.° 3 Jujuy"
                className="h-full w-full object-contain"
              />
            </span>
            <h1 className="mt-5 font-display text-3xl font-black tracking-tight text-[#111827] dark:text-zinc-100">
              Panel de Coordinación
            </h1>
            <p className="mt-1 text-sm font-semibold text-[#991B1B] dark:text-amber-300">
              {INSTITUTIONAL_INFO.fullName}
            </p>
          </div>

          <div className="ies-card mt-8 rounded-3xl p-7 sm:p-9">
            <div className="ies-surface-subtle mb-6 flex items-center gap-2.5 rounded-2xl p-3.5 text-xs font-semibold text-[#991B1B] dark:text-amber-200">
              <ShieldCheck size={18} className="shrink-0 text-[#B91C1C] dark:text-amber-300" />
              <span>Acceso restringido para coordinadores y visualizadores.</span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="username"
                  className="block text-xs font-extrabold uppercase tracking-wider text-zinc-600 dark:text-zinc-300"
                >
                  Usuario
                </label>
                <div className="relative mt-1.5">
                  <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#B91C1C] dark:text-red-300">
                    <User size={18} />
                  </span>
                  <input
                    id="username"
                    name="username"
                    type="text"
                    autoComplete="username"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Ej.: admin"
                    className="ies-input w-full rounded-xl py-3 pl-11 pr-4 text-sm font-bold outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-xs font-extrabold uppercase tracking-wider text-zinc-600 dark:text-zinc-300"
                >
                  Contraseña
                </label>
                <div className="relative mt-1.5">
                  <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#B91C1C] dark:text-red-300">
                    <Lock size={18} />
                  </span>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="ies-input w-full rounded-xl py-3 pl-11 pr-4 text-sm font-bold outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loginMutation.isPending}
                className="ies-btn-primary inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 font-display text-base font-extrabold disabled:opacity-50"
              >
                {loginMutation.isPending ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Iniciando sesión…
                  </>
                ) : (
                  "Ingresar al panel"
                )}
              </button>
            </form>

            <div className="mt-6 border-t border-zinc-200/80 pt-5 text-center dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setLocation("/")}
                className="inline-flex min-h-[44px] items-center gap-1.5 px-3 py-2 text-xs font-bold text-zinc-500 transition hover:text-[#991B1B] dark:text-zinc-400 dark:hover:text-amber-300"
              >
                <ArrowLeft size={14} /> Volver al test vocacional
              </button>
            </div>
          </div>
        </div>
      </main>

      <InstitutionalFooter />
    </div>
  );
}
