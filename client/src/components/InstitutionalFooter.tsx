import React from "react";
import { INSTITUTIONAL_INFO } from "@shared/vocational";
import { ExternalLink, Mail, MapPin, Phone } from "lucide-react";

export function InstitutionalFooter() {
  return (
    <footer className="institutional-footer relative mt-auto border-t border-amber-300/30 bg-gradient-to-b from-[#450A0E] via-[#31070A] to-[#1C0406] px-4 py-6 text-center text-white dark:border-zinc-800/80 dark:from-[#1A0D10] dark:via-[#140A0C] dark:to-[#0C0708] sm:py-7">
      <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#FBBF24] to-transparent opacity-75" />
      <div className="relative mx-auto flex max-w-4xl flex-col items-center justify-center gap-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-grid h-8 w-8 place-items-center rounded-xl bg-white/95 p-1 shadow-xs ring-2 ring-amber-300/30">
            <img
              src={INSTITUTIONAL_INFO.logoUrl}
              alt="Escudo oficial IES N.° 3 Jujuy"
              className="h-full w-full object-contain"
            />
          </span>
          <span className="text-xs font-black tracking-wider text-amber-200 uppercase">
            IES N.° 3 "Escuela Normal Juan Ignacio Gorriti" · Sede Central y Unidad de Extensión Susques
          </span>
        </div>

        {/* Datos y canales oficiales */}
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-stone-200">
          <a
            href={INSTITUTIONAL_INFO.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Abrir ubicación del IES N.° 3 en Google Maps"
            className="inline-flex items-center gap-1.5 text-stone-200 underline-offset-4 transition-colors hover:text-white hover:underline"
          >
            <MapPin size={13} className="shrink-0 text-amber-300/90" aria-hidden="true" />
            {INSTITUTIONAL_INFO.direccion}
          </a>
          <a
            href={INSTITUTIONAL_INFO.telefonoUrl}
            className="inline-flex items-center gap-1.5 text-stone-200 underline-offset-4 transition-colors hover:text-white hover:underline"
          >
            <Phone size={13} className="shrink-0 text-amber-300/90" aria-hidden="true" />
            Tel. {INSTITUTIONAL_INFO.telefono}
          </a>
          <a
            href={INSTITUTIONAL_INFO.emailUrl}
            className="inline-flex items-center gap-1.5 text-stone-200 underline-offset-4 transition-colors hover:text-white hover:underline"
          >
            <Mail size={13} className="shrink-0 text-amber-300/90" aria-hidden="true" />
            {INSTITUTIONAL_INFO.email}
          </a>
          <a
            href={INSTITUTIONAL_INFO.website}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-stone-200 underline-offset-4 transition-colors hover:text-white hover:underline"
          >
            <ExternalLink size={13} className="shrink-0 text-amber-300/90" aria-hidden="true" />
            Sitio web oficial
          </a>
        </div>

        {/* Separación visual entre datos institucionales y firma de desarrollo */}
        <div className="mt-1 flex w-full max-w-2xl flex-col items-center gap-1 border-t border-white/10 pt-3">
          <p className="text-xs font-medium tracking-wide text-stone-300">
            Desarrollo:{" "}
            <a
              href={INSTITUTIONAL_INFO.developerCredit.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold text-amber-200 underline-offset-4 transition-colors hover:text-white hover:underline"
            >
              {INSTITUTIONAL_INFO.developerCredit.name}
            </a>{" "}
            · {INSTITUTIONAL_INFO.developerCredit.projectLabel}
          </p>
          <p className="text-[11px] font-medium text-stone-400">
            Plataforma de Orientación Vocacional y Oferta Académica · Ciclo 2027
          </p>
        </div>
      </div>
    </footer>
  );
}

export default InstitutionalFooter;
