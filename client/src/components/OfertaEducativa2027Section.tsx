import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ACTIVE_PROGRAMS,
  AREA_META,
  INSTITUTIONAL_INFO,
  OFFICIAL_AREA_KEYS,
  SEDE_FILTERS,
  filterProgramsCatalog,
  matchesProgramSede,
  type AreaKey,
  type PlanStatus,
  type ProgramCurriculum,
  type ProgramFormationField,
  type ProgramProfile,
  type ProgramSede,
  type SedeFilter,
  type TurnoCursado,
} from "@shared/vocational";
import { getAreaVisuals } from "@/lib/areaVisuals";
import {
  AlertCircle,
  Award,
  BookOpen,
  Building2,
  Calendar,
  Check,
  ClipboardCheck,
  Clock,
  ExternalLink,
  GraduationCap,
  Info,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Sun,
  Sunset,
  Users,
  X,
} from "lucide-react";

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

const TURNO_CONFIG: Record<
  TurnoCursado,
  {
    Icon: typeof Sun;
    label: string;
    badgeClass: string;
  }
> = {
  Mañana: {
    Icon: Sun,
    label: "Turno Mañana",
    badgeClass:
      "border-amber-200/90 bg-amber-50 text-amber-900 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-200",
  },
  Tarde: {
    Icon: Sunset,
    label: "Turno Tarde",
    badgeClass:
      "border-orange-200/90 bg-orange-50 text-orange-900 dark:border-orange-400/30 dark:bg-orange-500/15 dark:text-orange-200",
  },
  "Mañana y Tarde": {
    Icon: Sun,
    label: "Mañana y Tarde",
    badgeClass:
      "border-amber-300/80 bg-amber-50/90 text-amber-950 dark:border-amber-400/35 dark:bg-amber-500/18 dark:text-amber-200",
  },
  "A confirmar": {
    Icon: Clock,
    label: "Turno a confirmar",
    badgeClass:
      "border-zinc-200/90 bg-zinc-100 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-300",
  },
};

export function TurnoBadge({
  turno,
  variant = "default",
  size = "sm",
}: {
  turno: TurnoCursado;
  variant?: "default" | "onDark";
  size?: "xs" | "sm";
}) {
  const { Icon, label, badgeClass } = TURNO_CONFIG[turno];
  const colorClasses =
    variant === "onDark"
      ? "border-white/25 bg-white/14 text-amber-100"
      : badgeClass;
  const sizeClasses =
    size === "xs"
      ? "px-2 py-0.5 text-[11px] gap-1"
      : "px-2.5 py-1 text-xs gap-1.5";

  return (
    <span
      className={`inline-flex items-center rounded-lg border font-bold print:border-slate-300 print:bg-slate-100 print:text-slate-900 ${colorClasses} ${sizeClasses}`}
    >
      <Icon size={size === "xs" ? 11 : 13} aria-hidden="true" />
      {label}
    </span>
  );
}

export function SedeBadge({
  sede,
  sedeLabel,
  variant = "default",
  size = "sm",
}: {
  sede: ProgramSede;
  sedeLabel?: string;
  variant?: "default" | "onDark";
  size?: "xs" | "sm";
}) {
  const isSusquesOnly = sede === "Unidad de Extensión Susques";
  const isDual = sede === "Sede Central y Unidad de Extensión Susques";

  const colorClasses =
    variant === "onDark"
      ? "border-amber-300/40 bg-amber-400/20 text-amber-100"
      : isSusquesOnly
      ? "border-amber-300/80 bg-amber-50 text-amber-900 dark:border-amber-400/35 dark:bg-amber-500/18 dark:text-amber-200"
      : isDual
      ? "border-rose-200/90 bg-rose-50 text-rose-900 dark:border-rose-400/35 dark:bg-rose-500/18 dark:text-rose-200"
      : "border-red-200/80 bg-red-50/90 text-[#991B1B] dark:border-red-400/30 dark:bg-red-500/15 dark:text-red-200";

  const sizeClasses =
    size === "xs"
      ? "px-2 py-0.5 text-[11px] gap-1"
      : "px-2.5 py-1 text-xs gap-1.5";

  const compactLabel =
    sedeLabel ??
    (sede === "Sede Central"
      ? size === "xs"
        ? "Sede Central"
        : "Sede Central (San Salvador de Jujuy)"
      : sede === "Unidad de Extensión Susques"
      ? size === "xs"
        ? "Extensión Susques"
        : "Unidad de Extensión Susques"
      : size === "xs"
      ? "Sede Central y Extensión Susques"
      : "Sede Central y Unidad de Extensión Susques");

  return (
    <span
      className={`inline-flex items-center rounded-lg border font-bold print:border-slate-300 print:bg-slate-100 print:text-slate-900 ${colorClasses} ${sizeClasses}`}
    >
      <MapPin size={size === "xs" ? 11 : 13} aria-hidden="true" className="shrink-0" />
      <span>{compactLabel}</span>
    </span>
  );
}

function getFormationFieldColor(label: string): string {
  if (label.includes("Práctica")) return "#D97706";
  if (label.includes("Específica")) return "#B91C1C";
  if (label.includes("Fundamento")) return "#7F1D1D";
  if (label.includes("Definición")) return "#92400E";
  return "#52525B";
}

export function FormationFieldsBar({
  fields,
}: {
  fields: ProgramFormationField[];
}) {
  return (
    <div className="ies-surface-subtle rounded-2xl p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-black uppercase tracking-wider text-[#991B1B] dark:text-red-300">
          Distribución por campos de formación
        </p>
        <span className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
          Equilibrio entre teoría y práctica
        </span>
      </div>
      <div
        className="mt-3 flex h-3 w-full overflow-hidden rounded-full bg-zinc-200/80 dark:bg-[#171A21]"
        role="img"
        aria-label={fields.map((f) => `${f.label}: ${f.displayPercentage}`).join(", ")}
      >
        {fields.map((field) => (
          <div
            key={field.label}
            style={{
              width: `${field.percentage}%`,
              backgroundColor: getFormationFieldColor(field.label),
            }}
            title={`${field.label}: ${field.displayPercentage}`}
            className="h-full border-r border-white/60 last:border-r-0 dark:border-zinc-900/60"
          />
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {fields.map((field) => (
          <span
            key={field.label}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200/80 bg-white px-2.5 py-1 text-[11px] font-bold text-zinc-700 dark:border-zinc-700/70 dark:bg-[#171A21] dark:text-zinc-200"
          >
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: getFormationFieldColor(field.label) }}
            />
            <span>{field.label}</span>
            <span className="font-black text-[#111827] dark:text-white">
              {field.displayPercentage}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

export function CurriculumTabs({
  curriculum,
  planStatus = "completo",
  accentColor = "#B91C1C",
}: {
  curriculum: ProgramCurriculum;
  planStatus?: PlanStatus;
  accentColor?: string;
}) {
  const [activeYear, setActiveYear] = useState<"year1" | "year2" | "year3" | "year4">("year1");
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    setActiveYear("year1");
  }, [curriculum]);

  void planStatus;

  const years = [
    { key: "year1" as const, label: "1.° año", items: curriculum.year1 },
    { key: "year2" as const, label: "2.° año", items: curriculum.year2 },
    { key: "year3" as const, label: "3.° año", items: curriculum.year3 },
    { key: "year4" as const, label: "4.° año", items: curriculum.year4 },
  ].filter((yr) => yr.items.length > 0);

  const safeActiveYear = years.some((yr) => yr.key === activeYear) ? activeYear : "year1";
  const currentItems = curriculum[safeActiveYear] ?? [];
  const totalUnits = curriculum.officialUnitsCount;
  const showWorkshop = safeActiveYear === "year4" && Boolean(curriculum.residencyWorkshop);

  return (
    <div className="ies-surface-subtle rounded-2xl p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
        <div>
          <p className="font-display text-sm font-extrabold text-[#111827] dark:text-zinc-100">
            Plan de estudios oficial ({totalUnits} {curriculum.unitTerm})
          </p>
          {curriculum.totalUnitsLabel && (
            <p className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">
              {curriculum.totalUnitsLabel}
            </p>
          )}
        </div>
        <div className="inline-flex flex-wrap rounded-xl border border-zinc-200/90 bg-white p-1 shadow-2xs dark:border-zinc-700/80 dark:bg-[#171A21]">
          {years.map((yr) => {
            const isSelected = safeActiveYear === yr.key;
            const countTag =
              yr.key === "year4" && curriculum.residencyWorkshop
                ? `${yr.items.length} + Taller`
                : String(yr.items.length);
            return (
              <button
                key={yr.key}
                type="button"
                onClick={() => setActiveYear(yr.key)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-extrabold transition-all duration-150 ${
                  isSelected
                    ? "text-white shadow-xs"
                    : "text-zinc-600 hover:bg-zinc-100 hover:text-[#111827] dark:text-zinc-300 dark:hover:bg-[#232732] dark:hover:text-white"
                }`}
                style={isSelected ? { backgroundColor: accentColor } : undefined}
              >
                {yr.label} ({countTag})
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={safeActiveYear}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.18, ease: EASE_OUT_EXPO }}
        >
          <ol className="mt-2 grid gap-2 sm:grid-cols-2">
            {currentItems.map((subject, idx) => (
              <li
                key={`${safeActiveYear}-${subject}-${idx}`}
                className="flex items-start gap-2.5 rounded-xl border border-zinc-200/80 bg-white px-3 py-2 text-xs font-bold leading-snug text-[#111827] shadow-2xs dark:border-zinc-700/70 dark:bg-[#171A21] dark:text-zinc-200"
              >
                <span
                  className="mt-0.5 inline-grid h-5 w-5 shrink-0 place-items-center rounded-md text-[10px] font-black text-white shadow-2xs"
                  style={{ backgroundColor: accentColor }}
                >
                  {idx + 1}
                </span>
                <span>{subject}</span>
              </li>
            ))}
          </ol>

          {showWorkshop && curriculum.residencyWorkshop && (
            <div className="mt-3 rounded-xl border border-amber-300/75 bg-amber-50/85 px-3.5 py-2.5 dark:border-amber-400/30 dark:bg-amber-500/12">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-[#B45309] px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-white">
                  {curriculum.residencyWorkshop.roleLabel}
                </span>
                <span className="text-xs font-extrabold text-[#111827] dark:text-zinc-100">
                  {curriculum.residencyWorkshop.name}
                </span>
              </div>
              <p className="mt-1 text-[11px] font-medium leading-relaxed text-amber-950 dark:text-amber-200">
                {curriculum.residencyWorkshop.note}
              </p>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export function Mayores25Modal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const info = INSTITUTIONAL_INFO.ingresoMayores25;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="mayores25-modal-backdrop"
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#090A0D]/75 p-3 backdrop-blur-md sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={info.titulo}
          onClick={onClose}
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.22, ease: EASE_OUT_EXPO }}
            className="ies-card relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[2rem] p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#991B1B] via-[#B91C1C] to-[#D97706]" />
            <div className="flex items-start justify-between gap-4 pt-1">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/70 bg-amber-50 px-3 py-1 text-xs font-extrabold text-[#92400E] dark:border-amber-400/35 dark:bg-amber-500/18 dark:text-amber-200">
                  <GraduationCap size={14} /> {info.normativa}
                </span>
                <h3 className="mt-2.5 font-display text-2xl font-black leading-tight text-[#111827] dark:text-zinc-100">
                  {info.titulo}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar información para mayores de 25 años"
                className="inline-grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-zinc-200 bg-white text-zinc-600 transition hover:bg-zinc-100 hover:text-[#111827] dark:border-zinc-700 dark:bg-[#1F242F] dark:text-zinc-300 dark:hover:bg-[#282E3C] dark:hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
              {info.descripcion}
            </p>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="ies-surface-subtle rounded-2xl p-4">
                <p className="mb-2 text-xs font-black uppercase tracking-wider text-[#991B1B] dark:text-red-300">
                  Instancias de evaluación
                </p>
                <ul className="space-y-2">
                  {info.instancias.map((item) => (
                    <li
                      key={item}
                      className="flex gap-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300"
                    >
                      <Check
                        size={14}
                        className="mt-0.5 shrink-0 text-[#B45309] dark:text-amber-400"
                        strokeWidth={3}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="ies-surface-subtle rounded-2xl p-4">
                <p className="mb-2 text-xs font-black uppercase tracking-wider text-[#991B1B] dark:text-red-300">
                  Documentación orientativa
                </p>
                <ul className="space-y-2">
                  {info.documentacionOrientativa.map((docItem) => (
                    <li
                      key={docItem}
                      className="flex gap-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300"
                    >
                      <Check
                        size={14}
                        className="mt-0.5 shrink-0 text-[#B91C1C] dark:text-red-400"
                        strokeWidth={3}
                      />
                      <span>{docItem}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-5 rounded-2xl border border-amber-300/70 bg-amber-50/80 p-4 text-xs leading-relaxed text-amber-950 dark:border-amber-400/30 dark:bg-amber-500/12 dark:text-amber-200 sm:text-sm">
              <strong className="font-extrabold">Cronograma vigente:</strong> {info.cronogramaAviso}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200/80 pt-4 dark:border-zinc-800">
              <a
                href={INSTITUTIONAL_INFO.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#B91C1C]/30 bg-[#FEF2F2] px-4 py-2 font-display text-xs font-extrabold text-[#991B1B] transition hover:bg-[#FEE2E2] dark:border-red-400/35 dark:bg-red-500/15 dark:text-red-200 dark:hover:bg-red-500/25"
              >
                <ExternalLink size={15} />
                Sitio web oficial del IES N.° 3
              </a>
              <button
                type="button"
                onClick={onClose}
                className="ies-btn-primary inline-flex min-h-[42px] items-center justify-center rounded-xl px-5 py-2 font-display text-xs font-extrabold"
              >
                Entendido
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ProgramDetailModal({
  program,
  onClose,
}: {
  program: ProgramProfile | null;
  onClose: () => void;
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {program && (
        <motion.div
          key="program-modal-backdrop"
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#090A0D]/75 p-3 backdrop-blur-md sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`Plan de estudios de ${program.name}`}
          onClick={onClose}
        >
          {(() => {
            const visuals = getAreaVisuals(program.area);
            return (
              <motion.div
                key={program.id}
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.97, y: 8 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.22, ease: EASE_OUT_EXPO }}
                className="ies-card relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[2rem] p-6 shadow-2xl sm:p-8"
                onClick={(e) => e.stopPropagation()}
              >
                <div
                  className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${visuals.barGradient}`}
                />
                <div className="flex items-start justify-between gap-4 pt-1">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold ${visuals.badgeClass}`}
                      >
                        <span>{visuals.icon}</span>
                        {program.area}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200/90 bg-emerald-50 px-2.5 py-1 text-xs font-extrabold text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-200">
                        <Award size={13} aria-hidden="true" /> Título Oficial
                      </span>
                      {program.professionalFamily && (
                        <span className="inline-flex items-center rounded-full border border-zinc-200/90 bg-zinc-100 px-2.5 py-1 text-xs font-bold text-zinc-700 dark:border-zinc-700 dark:bg-[#232732] dark:text-zinc-200">
                          Familia: {program.professionalFamily}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-2.5 font-display text-xl font-black leading-tight text-[#111827] dark:text-zinc-100 sm:text-2xl">
                      {program.name}
                    </h3>
                    <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs font-bold text-zinc-600 dark:text-zinc-300">
                      <SedeBadge sede={program.sede} sedeLabel={program.sedeLabel} />
                      <TurnoBadge turno={program.turno} />
                      <span className="inline-flex items-center gap-1 rounded-lg bg-zinc-100 px-2.5 py-1 text-zinc-800 dark:bg-[#232732] dark:text-zinc-200">
                        <Clock size={13} /> {program.duration} · {program.modality}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Cerrar detalle de la carrera"
                    className="inline-grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-zinc-200 bg-white text-zinc-600 transition hover:bg-zinc-100 hover:text-[#111827] dark:border-zinc-700 dark:bg-[#1F242F] dark:text-zinc-300 dark:hover:bg-[#282E3C] dark:hover:text-white"
                  >
                    <X size={20} />
                  </button>
                </div>

                {/* Bloque resumen limpio y escaneable */}
                <dl className="mt-5 grid gap-3 rounded-2xl border border-zinc-200/80 bg-zinc-50/80 p-4 text-xs dark:border-zinc-800 dark:bg-[#161922] sm:grid-cols-2">
                  <div>
                    <dt className="font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      Título oficial
                    </dt>
                    <dd className="mt-0.5 font-bold text-[#111827] dark:text-zinc-100">
                      {program.officialTitle}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      Duración y modalidad
                    </dt>
                    <dd className="mt-0.5 font-bold text-[#111827] dark:text-zinc-100">
                      {program.duration} · Modalidad {program.modality}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      Carga horaria oficial
                    </dt>
                    <dd className="mt-0.5 font-bold text-[#111827] dark:text-zinc-100">
                      {program.workload.label}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      Sede y turno
                    </dt>
                    <dd className="mt-0.5 font-bold text-[#111827] dark:text-zinc-100">
                      {program.sedeLabel} · {program.turnoDetalle}
                    </dd>
                  </div>
                </dl>

                {program.sedeNote && (
                  <p className="mt-3 rounded-xl border border-amber-200/80 bg-amber-50/80 px-3.5 py-2 text-xs font-semibold text-[#92400E] dark:border-amber-400/25 dark:bg-amber-500/12 dark:text-amber-200">
                    Nota de cursado y alcance: {program.sedeNote}.
                  </p>
                )}

                {/* Distribución por campos de formación */}
                <div className="mt-4">
                  <FormationFieldsBar fields={program.formationFields} />
                </div>

                {/* Realidad del cursado y la profesión */}
                <div className="mt-4 rounded-2xl border border-[#B91C1C]/20 bg-[#FEF2F2]/80 p-4 dark:border-red-400/25 dark:bg-red-500/10">
                  <p className="mb-1.5 flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#991B1B] dark:text-red-300">
                    <Info size={14} /> Realidad del cursado y de la práctica profesional
                  </p>
                  <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-200 sm:text-sm">
                    {program.realityCheck}
                  </p>
                </div>

                {(program.id === "prof-primaria-epja" || program.id === "prof-primaria-eib") && (
                  <div className="mt-4 rounded-2xl border border-amber-200/90 bg-amber-50/75 px-4 py-3 text-xs leading-relaxed text-amber-950 dark:border-amber-400/25 dark:bg-amber-500/10 dark:text-amber-200">
                    <strong className="font-extrabold">Comparativa EPJA vs. EIB:</strong> Ambos
                    profesorados comparten la base oficial de Nivel Primario (34 UC + taller anual
                    de acompañamiento · 4.096 h cátedra) en Sede Central. Se diferencian en{" "}
                    <strong>Turno Mañana · Jóvenes y Adultos (EPJA)</strong> frente a{" "}
                    <strong>Turno Tarde · Educación Intercultural Bilingüe (EIB)</strong>.
                  </div>
                )}

                <div className="ies-surface-subtle mt-4 rounded-2xl p-4">
                  <p className="mb-1.5 text-xs font-black uppercase tracking-wider text-[#991B1B] dark:text-red-300">
                    ¿Qué vas a hacer al egresar?
                  </p>
                  <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-200 sm:text-sm">
                    {program.graduateRole}
                  </p>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div className="ies-surface-subtle rounded-2xl p-4">
                    <p className="mb-2 text-xs font-black uppercase tracking-wider text-[#991B1B] dark:text-red-300">
                      Principales tareas del perfil
                    </p>
                    <ul className="space-y-2">
                      {program.tasks.map((task) => (
                        <li
                          key={task}
                          className="flex gap-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300"
                        >
                          <Check
                            size={14}
                            className="mt-0.5 shrink-0 text-[#B45309] dark:text-amber-400"
                            strokeWidth={3}
                          />
                          <span>{task}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="ies-surface-subtle rounded-2xl p-4">
                    <p className="mb-2 flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#991B1B] dark:text-red-300">
                      <MapPin size={14} /> Ámbito laboral en Jujuy
                    </p>
                    <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
                      {program.occupationalField}
                    </p>
                    {program.occupationalNote && (
                      <p className="mt-2.5 rounded-xl border border-amber-200/80 bg-amber-50/70 px-3 py-2 text-[11px] font-semibold leading-relaxed text-amber-950 dark:border-amber-400/25 dark:bg-amber-500/10 dark:text-amber-200">
                        {program.occupationalNote}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-5">
                  <CurriculumTabs
                    curriculum={program.curriculum}
                    planStatus={program.planStatus}
                    accentColor={visuals.color}
                  />
                </div>

                {/* Respaldo normativo discreto al pie del modal */}
                <p className="mt-4 flex items-center gap-1.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                  <ShieldCheck size={13} className="shrink-0 text-zinc-400 dark:text-zinc-500" aria-hidden="true" />
                  <span>{program.legalFootnote}</span>
                </p>

                <div className="mt-6 flex flex-col gap-3 border-t border-zinc-200/80 pt-5 dark:border-zinc-800 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap gap-2.5">
                    <a
                      href={INSTITUTIONAL_INFO.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ies-btn-primary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 font-display text-xs font-extrabold sm:text-sm"
                    >
                      <ExternalLink size={15} />
                      Sitio web oficial del IES N.° 3
                    </a>
                    <a
                      href={INSTITUTIONAL_INFO.emailUrl}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-zinc-200/90 bg-white px-4 py-2.5 font-display text-xs font-extrabold text-[#991B1B] transition hover:border-[#B91C1C]/40 hover:bg-[#FEF2F2] dark:border-zinc-700 dark:bg-[#1F242F] dark:text-red-300 dark:hover:border-red-400/50 dark:hover:bg-[#282E3C] sm:text-sm"
                    >
                      <Mail size={15} />
                      Consultar por correo
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-xl px-4 py-2 text-xs font-bold text-zinc-600 transition hover:bg-zinc-100 hover:text-[#111827] dark:text-zinc-300 dark:hover:bg-[#1F242F] dark:hover:text-white"
                  >
                    Cerrar
                  </button>
                </div>
              </motion.div>
            );
          })()}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function InstitutionalContactBanner({
  onOpenMayores25,
}: {
  onOpenMayores25?: () => void;
}) {
  return (
    <div className="ies-hero-panel relative overflow-hidden rounded-[1.85rem] p-6 text-white sm:p-8">
      <div className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-amber-400/15 blur-2xl" />
      <div className="relative flex flex-col gap-6">
        <div className="max-w-3xl">
          <p className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/30 bg-white/10 px-3 py-1 text-[11px] font-black uppercase tracking-[0.14em] text-amber-200">
            <Calendar size={13} aria-hidden="true" /> PREINSCRIPCIÓN CICLO 2027 · DEL 14 AL 29 DE
            DICIEMBRE
          </p>
          <h3 className="mt-3 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Preinscripción por Plataforma Nexo y canales oficiales
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-white/90 sm:text-base">
            La preinscripción a 1.° año para institutos de gestión estatal se realiza por Plataforma
            Nexo (procedimiento detallado a confirmar por los canales oficiales del IES N.° 3).
          </p>
          <p className="mt-2 text-xs leading-relaxed text-white/80 sm:text-sm">
            Sede Central:{" "}
            <a
              href={INSTITUTIONAL_INFO.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Abrir ubicación del IES N.° 3 en Google Maps"
              className="font-semibold text-amber-200 underline decoration-amber-300/70 underline-offset-2 transition-colors hover:text-white hover:decoration-white"
            >
              {INSTITUTIONAL_INFO.direccion}
            </a>{" "}
            · Secretaría Académica: mañana de 8:30 a 12:00 hs y tarde de 14:00 a 17:30 hs.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-center">
          <a
            href={INSTITUTIONAL_INFO.website}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 font-display text-xs font-black text-[#7F1D1D] shadow-[0_8px_20px_-6px_rgba(0,0,0,0.3)] transition hover:-translate-y-0.5 hover:bg-amber-50 active:scale-[0.985] sm:text-sm"
          >
            <ExternalLink size={16} aria-hidden="true" />
            Web oficial IES N.° 3
          </a>
          <a
            href={INSTITUTIONAL_INFO.telefonoUrl}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#B45309] to-[#D97706] px-4 py-2.5 font-display text-xs font-black text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_8px_20px_-6px_rgba(180,83,9,0.5)] transition hover:-translate-y-0.5 hover:brightness-105 active:scale-[0.985] sm:text-sm"
          >
            <Phone size={16} aria-hidden="true" />
            Tel. {INSTITUTIONAL_INFO.telefono}
          </a>
          <a
            href={INSTITUTIONAL_INFO.emailUrl}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 font-display text-xs font-black text-white transition hover:-translate-y-0.5 hover:bg-white/20 active:scale-[0.985] sm:text-sm"
          >
            <Mail size={16} aria-hidden="true" />
            {INSTITUTIONAL_INFO.email}
          </a>
          {onOpenMayores25 && (
            <button
              type="button"
              onClick={onOpenMayores25}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-amber-300/40 bg-amber-400/15 px-4 py-2.5 font-display text-xs font-black text-amber-100 transition hover:bg-amber-400/25 sm:text-sm"
            >
              <GraduationCap size={16} aria-hidden="true" />
              Mayores de 25 años
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function OfertaEducativa2027Section({
  onStartTestClick,
}: {
  onStartTestClick?: () => void;
}) {
  const [activeTab, setActiveTab] = useState<"careers" | "admission" | "institution">("careers");
  const [selectedSede, setSelectedSede] = useState<SedeFilter>("ALL");
  const [selectedArea, setSelectedArea] = useState<AreaKey | "ALL">("ALL");
  const [modalProgram, setModalProgram] = useState<ProgramProfile | null>(null);
  const [showMayores25, setShowMayores25] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const sedeCounts = useMemo(() => {
    return {
      ALL: ACTIVE_PROGRAMS.length,
      "Sede Central": ACTIVE_PROGRAMS.filter((p) =>
        matchesProgramSede(p.sede, "Sede Central")
      ).length,
      "Unidad de Extensión Susques": ACTIVE_PROGRAMS.filter((p) =>
        matchesProgramSede(p.sede, "Unidad de Extensión Susques")
      ).length,
    } as Record<SedeFilter, number>;
  }, []);

  const areaCounts = useMemo(() => {
    const base = ACTIVE_PROGRAMS.filter((p) => matchesProgramSede(p.sede, selectedSede));
    const counts: Record<string, number> = { ALL: base.length };
    OFFICIAL_AREA_KEYS.forEach((area) => {
      counts[area] = base.filter((p) => p.area === area).length;
    });
    return counts;
  }, [selectedSede]);

  const filteredPrograms = useMemo(
    () =>
      filterProgramsCatalog(ACTIVE_PROGRAMS, {
        sede: selectedSede,
        area: selectedArea,
      }),
    [selectedSede, selectedArea]
  );

  return (
    <section
      id="oferta-2027"
      aria-labelledby="oferta-2027-heading"
      className="mt-14 scroll-mt-24 border-t border-zinc-200/80 pt-12 dark:border-zinc-800/80"
    >
      {/* Banner Institucional Oferta Académica 2027 */}
      <div className="ies-hero-panel relative overflow-hidden rounded-[2rem] p-6 text-white sm:p-9">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-amber-400/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-red-500/15 blur-3xl" />
        <div className="relative grid gap-6 lg:grid-cols-[1.35fr_0.85fr] lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/30 bg-white/10 px-3 py-1 text-xs font-black uppercase tracking-[0.15em] text-amber-200">
                <GraduationCap size={15} /> Oferta Académica 2027
              </span>
              <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-extrabold text-white">
                Sede Central + Unidad de Extensión Susques
              </span>
            </div>
            <h2
              id="oferta-2027-heading"
              className="mt-3 font-display text-3xl font-black tracking-[-0.04em] sm:text-4xl"
            >
              3 Profesorados y 2 Tecnicaturas Superiores
            </h2>
            <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-stone-100/90 sm:text-base">
              Educación Superior pública de <strong>gestión estatal</strong> en el{" "}
              <strong>{INSTITUTIONAL_INFO.fullName}</strong>. Filtrá por sede, revisá la realidad
              del cursado y explorá las unidades curriculares oficiales año por año.
            </p>
          </div>

          <div className="rounded-2xl border border-amber-200/25 bg-white/10 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-md">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-amber-300 text-[#450A0E] shadow-xs">
                <Calendar size={22} />
              </span>
              <div>
                <p className="font-display text-sm font-black text-white">
                  {INSTITUTIONAL_INFO.preinscripcion.titulo}
                </p>
                <p className="text-xs font-bold text-amber-200">
                  {INSTITUTIONAL_INFO.preinscripcion.periodo} · Vía Plataforma Nexo
                </p>
              </div>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-stone-100/90">
              Inscripción a 1.° año por Plataforma Nexo (procedimiento detallado a confirmar por
              canales oficiales del IES).
            </p>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row lg:flex-col xl:flex-row">
              <button
                type="button"
                onClick={() => setActiveTab("admission")}
                className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-xl bg-white px-3.5 py-2 font-display text-xs font-black text-[#7F1D1D] shadow-xs transition hover:bg-amber-50 active:scale-[0.985]"
              >
                <ClipboardCheck size={15} />
                Requisitos de ingreso
              </button>
              <button
                type="button"
                onClick={() => setShowMayores25(true)}
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-amber-300/40 bg-amber-400/15 px-3.5 py-2 font-display text-xs font-bold text-amber-100 transition hover:bg-amber-400/25 active:scale-[0.985]"
              >
                <GraduationCap size={14} />
                Mayores de 25 años
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Pestañas */}
      <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
        <div className="ies-card inline-flex flex-wrap rounded-2xl p-1.5">
          <button
            type="button"
            onClick={() => setActiveTab("careers")}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 py-2 font-display text-xs font-extrabold transition-all duration-150 sm:text-sm ${
              activeTab === "careers"
                ? "bg-[#991B1B] text-white shadow-xs dark:bg-[#DC2626]"
                : "text-zinc-600 hover:bg-zinc-100 hover:text-[#111827] dark:text-zinc-300 dark:hover:bg-[#232732] dark:hover:text-white"
            }`}
          >
            <BookOpen size={16} />
            5 carreras y planes
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("admission")}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 py-2 font-display text-xs font-extrabold transition-all duration-150 sm:text-sm ${
              activeTab === "admission"
                ? "bg-[#991B1B] text-white shadow-xs dark:bg-[#DC2626]"
                : "text-zinc-600 hover:bg-zinc-100 hover:text-[#111827] dark:text-zinc-300 dark:hover:bg-[#232732] dark:hover:text-white"
            }`}
          >
            <ClipboardCheck size={16} />
            Inscripción 2027 y mayores de 25
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("institution")}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 py-2 font-display text-xs font-extrabold transition-all duration-150 sm:text-sm ${
              activeTab === "institution"
                ? "bg-[#991B1B] text-white shadow-xs dark:bg-[#DC2626]"
                : "text-zinc-600 hover:bg-zinc-100 hover:text-[#111827] dark:text-zinc-300 dark:hover:bg-[#232732] dark:hover:text-white"
            }`}
          >
            <Building2 size={16} />
            Institución y autoridades
          </button>
        </div>

        {onStartTestClick && (
          <button
            type="button"
            onClick={onStartTestClick}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#B91C1C]/25 bg-[#FEF2F2] px-4 py-2 text-xs font-extrabold text-[#991B1B] transition hover:bg-[#FEE2E2] dark:border-red-400/25 dark:bg-red-500/15 dark:text-red-300 dark:hover:bg-red-500/25 sm:text-sm"
          >
            <Sparkles size={15} />
            ¿No sabés cuál elegir? Hacé el test en 2 a 3 minutos
          </button>
        )}
      </div>

      {activeTab === "careers" && (
        <>
          {/* Filtro Principal por Sede */}
          <div
            className="mt-5 flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Filtrar carreras por sede"
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              <MapPin size={13} aria-hidden="true" />
              Sede:
            </span>
            {SEDE_FILTERS.map((item) => {
              const isSelected = selectedSede === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedSede(item.id)}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-extrabold transition-all duration-150 ${
                    isSelected
                      ? "border-[#991B1B] bg-[#991B1B] text-white shadow-xs dark:border-red-400 dark:bg-[#DC2626]"
                      : "border-zinc-200/90 bg-white text-zinc-700 hover:border-[#B91C1C]/45 hover:text-[#111827] dark:border-zinc-700/80 dark:bg-[#171A21] dark:text-zinc-300 dark:hover:border-red-400/50 dark:hover:text-white"
                  }`}
                >
                  <span>{item.shortLabel}</span>
                  <span className="opacity-85">({sedeCounts[item.id]})</span>
                </button>
              );
            })}
          </div>

          {/* Filtro por Tipo de Formación */}
          <div
            className="mt-3 flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Filtrar por tipo de formación"
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              <GraduationCap size={13} aria-hidden="true" />
              Formación:
            </span>
            <button
              type="button"
              onClick={() => setSelectedArea("ALL")}
              aria-pressed={selectedArea === "ALL"}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-extrabold transition-all duration-150 ${
                selectedArea === "ALL"
                  ? "border-[#111827] bg-[#111827] text-white shadow-xs dark:border-amber-400 dark:bg-amber-500 dark:text-zinc-950"
                  : "border-zinc-200/90 bg-white text-zinc-600 hover:border-[#B91C1C]/45 hover:text-[#111827] dark:border-zinc-700/80 dark:bg-[#171A21] dark:text-zinc-300 dark:hover:border-amber-400/50 dark:hover:text-white"
              }`}
            >
              Todas ({areaCounts.ALL})
            </button>
            {OFFICIAL_AREA_KEYS.map((area) => {
              const meta = AREA_META[area];
              const isSelected = selectedArea === area;
              return (
                <button
                  key={area}
                  type="button"
                  onClick={() => setSelectedArea(area)}
                  aria-pressed={isSelected}
                  className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-extrabold transition-all duration-150 ${
                    isSelected
                      ? "text-white shadow-xs"
                      : "border-zinc-200/90 bg-white text-zinc-600 hover:border-[#B91C1C]/45 hover:text-[#111827] dark:border-zinc-700/80 dark:bg-[#171A21] dark:text-zinc-300 dark:hover:border-amber-400/50 dark:hover:text-white"
                  }`}
                  style={
                    isSelected
                      ? { backgroundColor: meta.color, borderColor: meta.color }
                      : undefined
                  }
                >
                  <span>{meta.icon}</span>
                  <span>{area}</span>
                  <span className="opacity-85">({areaCounts[area]})</span>
                </button>
              );
            })}
          </div>

          {/* Grilla de las 5 Carreras */}
          {filteredPrograms.length === 0 ? (
            <div className="ies-card mt-6 flex flex-col items-center justify-center rounded-[1.75rem] px-6 py-10 text-center">
              <p className="font-display text-base font-extrabold text-[#111827] dark:text-zinc-100">
                No hay carreras que combinen esa sede y tipo de formación
              </p>
              <p className="mt-1.5 max-w-md text-xs leading-relaxed text-zinc-600 dark:text-zinc-300 sm:text-sm">
                En la Unidad de Extensión Susques se dictan carreras de Formación Técnica, mientras
                que los 3 Profesorados se dictan en la Sede Central (San Salvador de Jujuy).
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedSede("ALL");
                  setSelectedArea("ALL");
                }}
                className="ies-btn-primary mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 py-2 font-display text-xs font-extrabold"
              >
                <RotateCcw size={14} />
                Ver las 5 carreras
              </button>
            </div>
          ) : (
            <>
              <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {filteredPrograms.map((prog, index) => {
                  const visuals = getAreaVisuals(prog.area);
                  const yearRangeLabel =
                    prog.curriculum.year4.length > 0 ? "1.° a 4.° año" : "1.° a 3.° año";
                  const shortUnitsChip = prog.curriculum.residencyWorkshop
                    ? `${prog.curriculum.officialUnitsCount} UC + Taller (${yearRangeLabel})`
                    : `${prog.curriculum.officialUnitsCount} espacios (${yearRangeLabel})`;

                  return (
                    <motion.article
                      key={prog.id}
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: prefersReducedMotion ? 0 : 0.28,
                        delay: prefersReducedMotion ? 0 : Math.min(index * 0.04, 0.24),
                        ease: EASE_OUT_EXPO,
                      }}
                      className="ies-card-interactive relative flex flex-col justify-between overflow-hidden rounded-[1.75rem] p-6"
                    >
                      <div
                        className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${visuals.barGradient}`}
                      />
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-extrabold ${visuals.badgeClass}`}
                          >
                            <span>{visuals.icon}</span>
                            {prog.area}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-200/80 bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-800 dark:border-emerald-400/25 dark:bg-emerald-500/15 dark:text-emerald-200">
                            <Award size={11} aria-hidden="true" />
                            Título Oficial
                          </span>
                        </div>

                        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                          <SedeBadge sede={prog.sede} size="xs" />
                          <TurnoBadge turno={prog.turno} size="xs" />
                        </div>

                        <h3 className="mt-3.5 font-display text-lg font-black leading-snug text-[#111827] dark:text-zinc-100">
                          {prog.name}
                        </h3>
                        <p className="mt-1 text-[11px] font-bold uppercase tracking-wider text-[#991B1B] dark:text-amber-300">
                          {prog.duration} · Modalidad {prog.modality} · {prog.workload.hoursCatedra}
                        </p>

                        <p className="mt-3 line-clamp-4 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300 sm:text-sm">
                          {prog.realityCheck}
                        </p>

                        {prog.sedeNote && (
                          <p className="mt-2.5 rounded-lg border border-amber-200/80 bg-amber-50/75 px-2.5 py-1.5 text-[11px] font-semibold text-amber-900 dark:border-amber-400/25 dark:bg-amber-500/12 dark:text-amber-200">
                            {prog.sedeNote}.
                          </p>
                        )}

                        <div className="mt-4 flex flex-wrap gap-1.5">
                          <span className="rounded-lg bg-[#FEF2F2] px-2.5 py-1 text-[11px] font-bold text-[#991B1B] dark:bg-red-500/15 dark:text-red-200">
                            {shortUnitsChip}
                          </span>
                          {prog.coreSubjects.slice(0, 1).map((subj) => (
                            <span
                              key={subj}
                              className="rounded-lg bg-zinc-100 px-2.5 py-1 text-[11px] font-bold text-zinc-700 dark:bg-[#232732] dark:text-zinc-300"
                            >
                              {subj}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="mt-5 border-t border-zinc-200/75 pt-4 dark:border-zinc-800">
                        <button
                          type="button"
                          onClick={() => setModalProgram(prog)}
                          className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-[#FEF2F2] px-3.5 py-2 font-display text-xs font-extrabold text-[#991B1B] transition hover:bg-[#991B1B] hover:text-white active:scale-[0.985] dark:bg-red-500/15 dark:text-red-200 dark:hover:bg-[#DC2626] dark:hover:text-white"
                        >
                          <BookOpen size={15} />
                          Ver ficha y plan ({yearRangeLabel})
                        </button>
                      </div>
                    </motion.article>
                  );
                })}
              </div>

              {filteredPrograms.some((p) => p.id === "prof-primaria-epja") &&
                filteredPrograms.some((p) => p.id === "prof-primaria-eib") && (
                  <div className="ies-card mt-6 rounded-[1.5rem] p-5 sm:p-6">
                    <div className="flex flex-col gap-4">
                      <div className="max-w-3xl">
                        <p className="text-xs font-black uppercase tracking-wider text-[#991B1B] dark:text-amber-300">
                          Guía rápida · Dos Profesorados de Educación Primaria
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300 sm:text-sm">
                          Ambos se cursan en <strong>Sede Central</strong>, duran{" "}
                          <strong>4 años</strong> y comparten la base oficial de Nivel Primario (
                          <strong>34 unidades curriculares + Taller de acompañamiento</strong> ·
                          4.096 h cátedra). Elegí según tu turno y enfoque:
                        </p>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="ies-surface-subtle rounded-xl px-3.5 py-2.5 text-xs">
                          <p className="font-extrabold text-[#111827] dark:text-zinc-100">
                            Turno Mañana · Orientación EPJA
                          </p>
                          <p className="mt-0.5 text-zinc-600 dark:text-zinc-300">
                            7:15 a 12:20 hs · Jóvenes y Adultos (desde 14 años), escuelas nocturnas
                            y centros de alfabetización.
                          </p>
                        </div>
                        <div className="ies-surface-subtle rounded-xl px-3.5 py-2.5 text-xs">
                          <p className="font-extrabold text-[#111827] dark:text-zinc-100">
                            Turno Tarde · Orientación EIB
                          </p>
                          <p className="mt-0.5 text-zinc-600 dark:text-zinc-300">
                            13:30 a 18:30 hs · Educación Intercultural Bilingüe en escuelas urbanas,
                            rurales y comunidades.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
            </>
          )}
        </>
      )}

      {activeTab === "admission" && (
        <div className="mt-6 space-y-6">
          <div className="grid gap-5 lg:grid-cols-2">
            {/* Preinscripción 2027 */}
            <div className="ies-card rounded-[1.85rem] p-6 sm:p-7">
              <span className="inline-flex items-center gap-2 rounded-xl bg-[#991B1B] px-3 py-1 text-xs font-black uppercase tracking-wider text-white dark:bg-[#DC2626]">
                <Calendar size={14} /> {INSTITUTIONAL_INFO.preinscripcion.titulo}
              </span>
              <h3 className="mt-3 font-display text-xl font-black text-[#111827] dark:text-zinc-100">
                {INSTITUTIONAL_INFO.preinscripcion.periodo}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                {INSTITUTIONAL_INFO.preinscripcion.modalidad}
              </p>
              <div className="ies-surface-subtle mt-4 space-y-2 rounded-2xl p-4 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                <p>
                  <strong className="text-[#111827] dark:text-zinc-100">Normativa:</strong>{" "}
                  {INSTITUTIONAL_INFO.preinscripcion.normativa}.
                </p>
                <p>
                  <strong className="text-[#111827] dark:text-zinc-100">
                    Inscripción definitiva:
                  </strong>{" "}
                  {INSTITUTIONAL_INFO.preinscripcion.inscripcionDefinitiva}
                </p>
                <p>
                  <strong className="text-[#111827] dark:text-zinc-100">
                    Atención Secretaría Académica:
                  </strong>{" "}
                  {INSTITUTIONAL_INFO.horarioSecretaria}.
                </p>
              </div>
            </div>

            {/* Ingreso Mayores de 25 años */}
            <div className="ies-card rounded-[1.85rem] p-6 sm:p-7">
              <span className="inline-flex items-center gap-2 rounded-xl border border-amber-300/70 bg-amber-50 px-3 py-1 text-xs font-black uppercase tracking-wider text-[#92400E] dark:border-amber-400/35 dark:bg-amber-500/18 dark:text-amber-200">
                <GraduationCap size={14} /> Acceso sin secundario completo
              </span>
              <h3 className="mt-3 font-display text-xl font-black text-[#111827] dark:text-zinc-100">
                {INSTITUTIONAL_INFO.ingresoMayores25.titulo}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                {INSTITUTIONAL_INFO.ingresoMayores25.descripcion}
              </p>
              <p className="mt-3 text-xs font-semibold text-[#B45309] dark:text-amber-300">
                {INSTITUTIONAL_INFO.ingresoMayores25.cronogramaAviso}
              </p>
              <button
                type="button"
                onClick={() => setShowMayores25(true)}
                className="ies-btn-primary mt-4 inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 font-display text-xs font-extrabold sm:text-sm"
              >
                <Info size={16} />
                Ver instancias y documentación orientativa
              </button>
            </div>
          </div>

          {/* Requisitos de Ingreso (Referencia 2026) */}
          <div className="ies-card rounded-[1.85rem] p-6 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-black text-[#111827] dark:text-zinc-100 sm:text-xl">
                  Requisitos de ingreso
                </h3>
                <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-bold text-[#B45309] dark:text-amber-300">
                  <AlertCircle size={14} /> {INSTITUTIONAL_INFO.requisitosIngreso.avisoReferencia}
                </p>
              </div>
            </div>

            <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {INSTITUTIONAL_INFO.requisitosIngreso.generales.map((req) => (
                <li
                  key={req}
                  className="ies-surface-subtle flex items-start gap-2.5 rounded-xl px-3.5 py-3 text-xs leading-relaxed text-zinc-700 dark:text-zinc-200 sm:text-sm"
                >
                  <Check
                    size={15}
                    className="mt-0.5 shrink-0 text-[#B91C1C] dark:text-red-400"
                    strokeWidth={3}
                  />
                  <span>{req}</span>
                </li>
              ))}
            </ul>

            <div className="mt-4 rounded-2xl border border-amber-300/70 bg-amber-50/80 p-4 text-xs leading-relaxed text-amber-950 dark:border-amber-400/30 dark:bg-amber-500/12 dark:text-amber-200 sm:text-sm">
              <strong className="font-extrabold">Documentación sanitaria y aptitud:</strong>{" "}
              {INSTITUTIONAL_INFO.requisitosIngreso.especificosDocente}
            </div>
          </div>

          <InstitutionalContactBanner onOpenMayores25={() => setShowMayores25(true)} />
        </div>
      )}

      {activeTab === "institution" && (
        <div className="mt-6 space-y-6">
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="ies-card rounded-[1.85rem] p-6 sm:p-7">
              <span className="inline-flex items-center gap-2 rounded-xl bg-[#991B1B] px-3 py-1 text-xs font-black uppercase tracking-wider text-white dark:bg-[#DC2626]">
                <Building2 size={15} /> Sede Central y Extensión
              </span>
              <h3 className="mt-3 font-display text-lg font-black text-[#111827] dark:text-zinc-100">
                {INSTITUTIONAL_INFO.fullName}
              </h3>
              <p className="mt-1.5 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                {INSTITUTIONAL_INFO.dependency}
              </p>
              <dl className="mt-4 space-y-2.5 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300 sm:text-sm">
                <div>
                  <dt className="font-extrabold text-[#111827] dark:text-zinc-100">
                    Sede Central:
                  </dt>
                  <dd>
                    <a
                      href={INSTITUTIONAL_INFO.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#991B1B] underline-offset-2 hover:underline dark:text-red-300"
                    >
                      {INSTITUTIONAL_INFO.direccion}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="font-extrabold text-[#111827] dark:text-zinc-100">
                    Unidad de Extensión:
                  </dt>
                  <dd>{INSTITUTIONAL_INFO.unidadExtension}</dd>
                </div>
                <div>
                  <dt className="font-extrabold text-[#111827] dark:text-zinc-100">
                    Horario de funcionamiento:
                  </dt>
                  <dd>{INSTITUTIONAL_INFO.horarioInstituto}</dd>
                </div>
                <div>
                  <dt className="font-extrabold text-[#111827] dark:text-zinc-100">
                    Atención Secretaría Académica:
                  </dt>
                  <dd>{INSTITUTIONAL_INFO.horarioSecretaria}</dd>
                </div>
              </dl>
            </div>

            <div className="ies-card rounded-[1.85rem] p-6 sm:p-7">
              <div className="mb-4 flex items-center gap-2.5">
                <Users className="text-[#991B1B] dark:text-red-400" size={20} />
                <h3 className="font-display text-lg font-black text-[#111827] dark:text-zinc-100">
                  Autoridades institucionales
                </h3>
              </div>
              <ul className="space-y-2.5">
                {INSTITUTIONAL_INFO.autoridades.map((member) => (
                  <li
                    key={member.role}
                    className="ies-surface-subtle flex flex-col rounded-2xl px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                  >
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#991B1B] dark:text-amber-300">
                      {member.role}
                    </span>
                    <span className="font-display text-sm font-black text-[#111827] dark:text-zinc-100 sm:text-right">
                      {member.name}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold">
                <a
                  href={INSTITUTIONAL_INFO.telefonoUrl}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-[#111827] transition hover:border-[#B91C1C]/40 dark:border-zinc-700 dark:bg-[#1F242F] dark:text-zinc-100"
                >
                  <Phone size={13} className="text-[#B91C1C] dark:text-red-400" />
                  {INSTITUTIONAL_INFO.telefono}
                </a>
                <a
                  href={INSTITUTIONAL_INFO.emailUrl}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-[#111827] transition hover:border-[#B91C1C]/40 dark:border-zinc-700 dark:bg-[#1F242F] dark:text-zinc-100"
                >
                  <Mail size={13} className="text-[#B91C1C] dark:text-red-400" />
                  {INSTITUTIONAL_INFO.email}
                </a>
              </div>
            </div>
          </div>

          {/* Marco normativo y validez oficial */}
          <div className="ies-card rounded-[1.85rem] p-6 sm:p-7">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="text-[#991B1B] dark:text-red-400" size={20} />
              <h3 className="font-display text-lg font-black text-[#111827] dark:text-zinc-100">
                Marco normativo y validez oficial
              </h3>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300 sm:text-sm">
              Todas las carreras del IES N.° 3 son públicas de gestión estatal y otorgan títulos
              oficiales aprobados conforme a los Diseños Curriculares vigentes del Ministerio de
              Educación de la Provincia de Jujuy.
            </p>
            <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {ACTIVE_PROGRAMS.map((prog) => (
                <li
                  key={prog.id}
                  className="ies-surface-subtle flex flex-col justify-between gap-1 rounded-xl px-4 py-3 text-xs"
                >
                  <span className="font-extrabold text-[#111827] dark:text-zinc-100">
                    {prog.name}
                  </span>
                  <span className="text-zinc-600 dark:text-zinc-300">
                    Título: {prog.officialTitle} · {prog.duration} · {prog.workload.label}
                  </span>
                  <span className="font-semibold text-zinc-500 dark:text-zinc-400">
                    {prog.legalFootnote}
                  </span>
                </li>
              ))}
              <li className="ies-surface-subtle flex flex-col justify-between gap-1 rounded-xl px-4 py-3 text-xs">
                <span className="font-extrabold text-[#111827] dark:text-zinc-100">
                  {INSTITUTIONAL_INFO.ingresoMayores25.titulo}
                </span>
                <span className="text-zinc-600 dark:text-zinc-300">
                  Vía institucional de acceso para aspirantes mayores de 25 años con primario
                  completo y antecedentes laborales afines.
                </span>
                <span className="font-semibold text-zinc-500 dark:text-zinc-400">
                  Normativa vigente — {INSTITUTIONAL_INFO.ingresoMayores25.normativa}
                </span>
              </li>
            </ul>
          </div>

          <InstitutionalContactBanner onOpenMayores25={() => setShowMayores25(true)} />
        </div>
      )}

      <ProgramDetailModal program={modalProgram} onClose={() => setModalProgram(null)} />
      <Mayores25Modal open={showMayores25} onClose={() => setShowMayores25(false)} />
    </section>
  );
}
