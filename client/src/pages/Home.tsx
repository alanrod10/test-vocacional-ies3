import {
  ALL_PROGRAMS,
  INSTITUTIONAL_INFO,
  PROGRAMS,
  QUESTIONS,
  VALID_OPTION_ID_SET,
  VALID_QUESTION_ID_SET,
  getAreaMeta,
  type ProgramProfile,
} from "@shared/vocational";
import { HISTORICAL_ARCHIVE } from "@shared/archive";
import { trpc } from "@/lib/trpc";
import { downloadVocationalReport } from "@/lib/reportPdf";
import { buildResultShareUrl } from "@/lib/resultShare";
import { downloadSocialCardPng } from "@/lib/socialCardDownload";
import { buildSocialCardSummary } from "@/lib/socialCardSummary";
import { buildTopAffinityComparison } from "@/lib/topAffinityComparison";
import { detectTies, getAffinityBand, hasWinnerTie } from "@/lib/affinityBands";
import {
  ANSWER_CONFIRMATION_MS,
  QUESTION_EXIT_MS,
  type AnswerTransitionState,
} from "@/lib/answerTransition";
import { resolveQuestionTransition } from "@/lib/questionFlow";
import { InstitutionalFooter } from "@/components/InstitutionalFooter";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  CurriculumTabs,
  InstitutionalContactBanner,
  Mayores25Modal,
  OfertaEducativa2027Section,
  ProgramDetailModal,
  SedeBadge,
  TurnoBadge,
} from "@/components/OfertaEducativa2027Section";
import { getAreaVisuals } from "@/lib/areaVisuals";
import { motion, AnimatePresence, useReducedMotion, type Variants } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  Check,
  ChevronRight,
  Clock,
  Download,
  ExternalLink,
  FileClock,
  FileText,
  GraduationCap,
  Info,
  Lightbulb,
  Loader2,
  MapPin,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import QRCode from "qrcode";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

type Sex = "Femenino" | "Masculino" | "Otro / Prefiero no decir";
type Stage = "register" | "test" | "result";
type ParticipantProfile = {
  firstName: string;
  lastName: string;
  age: string;
  sex: Sex | "";
  locality: string;
  educationStatus: string;
  dataConsent: boolean;
};

const SESSION_STORAGE_KEY = "ies3_vocational_v3_progress";

const sexOptions: Sex[] = ["Femenino", "Masculino", "Otro / Prefiero no decir"];
const localityOptions = [
  "San Salvador de Jujuy",
  "Departamento Susques",
  "Palpalá",
  "Perico / El Carmen (Valles)",
  "San Pedro / Ledesma (Yungas)",
  "Quebrada (Tilcara / Humahuaca)",
  "Otra localidad de la Puna",
  "Otra localidad de Jujuy",
  "Otra provincia o país",
  "Prefiero no indicarla",
];
const educationOptions = [
  "Secundario: 4.° o 5.° año",
  "Secundario: último año",
  "Egresé del secundario",
  "Mayor de 25 años sin secundario completo (Res. N.° 114-S.E.-2002)",
  "Estudio o trabajo actualmente",
  "Otra situación educativa",
];

const emptyParticipantProfile: ParticipantProfile = {
  firstName: "",
  lastName: "",
  age: "",
  sex: "",
  locality: "",
  educationStatus: "",
  dataConsent: false,
};

type PersistedSessionState = {
  stage: "register" | "test";
  profile: ParticipantProfile;
  selections: Record<string, string>;
  displayQuestionIndex: number;
};

function loadPersistedSession(): PersistedSessionState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedSessionState>;
    if (!parsed || (parsed.stage !== "register" && parsed.stage !== "test")) return null;
    const validSelections: Record<string, string> = {};
    if (parsed.selections && typeof parsed.selections === "object") {
      Object.entries(parsed.selections).forEach(([k, v]) => {
        if (VALID_QUESTION_ID_SET.has(k) && typeof v === "string" && VALID_OPTION_ID_SET.has(v)) {
          validSelections[k] = v;
        }
      });
    }
    const safeIndex =
      typeof parsed.displayQuestionIndex === "number" &&
      parsed.displayQuestionIndex >= 0 &&
      parsed.displayQuestionIndex < QUESTIONS.length
        ? parsed.displayQuestionIndex
        : 0;

    return {
      stage: parsed.stage,
      profile: { ...emptyParticipantProfile, ...(parsed.profile ?? {}) },
      selections: validSelections,
      displayQuestionIndex: safeIndex,
    };
  } catch {
    return null;
  }
}

function clearPersistedSession() {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Ignore storage quota / private mode errors
  }
}

function estimateRemainingLabel(questionIndex: number, total: number): string {
  const remaining = Math.max(0, total - questionIndex);
  const seconds = remaining * 9;
  if (seconds <= 55) return "Menos de 1 minuto restante";
  const minutes = Math.ceil(seconds / 60);
  return minutes === 1 ? "Aprox. 1 minuto restante" : `Aprox. ${minutes} minutos restantes`;
}

function roleLabel(role: (typeof QUESTIONS)[number]["itemRole"]): string {
  if (role === "practice") return "Práctica cotidiana";
  if (role === "context") return "Contexto y vínculo real";
  return "Realidad del cursado y precisión";
}

export default function Home() {
  const sharedProgram =
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search).get("resultado")
      : null;

  if (sharedProgram && ALL_PROGRAMS[sharedProgram]) {
    return (
      <SharedResultLanding programName={sharedProgram} profile={ALL_PROGRAMS[sharedProgram]} />
    );
  }

  return <VocationalTestExperience />;
}

function VocationalTestExperience() {
  const initialSaved = useMemo(() => loadPersistedSession(), []);
  const registrationCardRef = useRef<HTMLDivElement>(null);

  const [stage, setStage] = useState<Stage>(initialSaved?.stage ?? "register");
  const [profile, setProfile] = useState<ParticipantProfile>(
    initialSaved?.profile ?? emptyParticipantProfile
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [selections, setSelections] = useState<Record<string, string>>(
    initialSaved?.selections ?? {}
  );
  const [displayQuestionIndex, setDisplayQuestionIndex] = useState(
    initialSaved?.displayQuestionIndex ?? 0
  );
  const [result, setResult] = useState<{
    winner: { program: string; score: number; area: string };
    topThree: { program: string; score: number; area: string }[];
  } | null>(null);
  const [isAdvancing, setIsAdvancing] = useState(false);
  const [answerTransition, setAnswerTransition] = useState<AnswerTransitionState>("idle");
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [noSignalError, setNoSignalError] = useState(false);
  const [showMayores25, setShowMayores25] = useState(false);

  // Persistencia automática del avance en sessionStorage durante registro y cuestionario
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (stage === "result") {
      clearPersistedSession();
      return;
    }
    try {
      const payload: PersistedSessionState = {
        stage,
        profile,
        selections,
        displayQuestionIndex,
      };
      window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignorar errores de cuota de sessionStorage
    }
  }, [stage, profile, selections, displayQuestionIndex]);

  const submit = trpc.vocational.submit.useMutation({
    onSuccess: (data) => {
      clearPersistedSession();
      setResult({ winner: data.winner, topThree: data.topThree });
      setStage("result");
      setIsAdvancing(false);
      setAnswerTransition("idle");
      setSelectedAnswer(null);
      setNoSignalError(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
      toast.success("Resultado calculado y guardado con éxito.");
    },
    onError: (error) => {
      setIsAdvancing(false);
      setAnswerTransition("idle");
      setSelectedAnswer(null);
      const isNoSignal = error.data?.code === "BAD_REQUEST";
      setNoSignalError(isNoSignal);
      toast.error(
        isNoSignal
          ? "No detectamos señal vocacional suficiente: elegí al menos una situación que despierte tu interés."
          : error.data?.code === "FORBIDDEN"
          ? "El test no se encuentra disponible temporalmente."
          : "No se pudo guardar el resultado. Revisá tu conexión e intentá nuevamente."
      );
    },
  });

  const currentQuestion = QUESTIONS[displayQuestionIndex];
  const displayName = [profile.firstName, profile.lastName].filter(Boolean).join(" ");
  const winnerProfile = result ? PROGRAMS[result.winner.program] : null;

  const validateProfile = () => {
    const next: Record<string, string> = {};
    if (profile.firstName.trim().length < 2) next.firstName = "Ingresá al menos 2 letras.";
    if (profile.lastName.trim().length < 2) next.lastName = "Ingresá al menos 2 letras.";
    const age = Number(profile.age);
    if (!Number.isInteger(age) || age < 13 || age > 99)
      next.age = "Ingresá una edad válida (13 a 99 años).";
    if (!profile.sex) next.sex = "Elegí una opción para continuar.";
    if (!profile.locality) next.locality = "Seleccioná una localidad o la opción de preferencia.";
    if (!profile.educationStatus) next.educationStatus = "Seleccioná tu situación educativa actual.";
    if (!profile.dataConsent)
      next.dataConsent = "Necesitamos tu consentimiento para guardar el resultado.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const startTest = () => {
    if (validateProfile()) {
      setStage("test");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const chooseAnswer = (optionIndex: number) => {
    if (isAdvancing || submit.isPending || !currentQuestion) return;
    const option = currentQuestion.options[optionIndex];
    if (!option) return;
    setNoSignalError(false);
    setSelectedAnswer(optionIndex);
    setAnswerTransition("selected");
    setIsAdvancing(true);
    const nextSelections = { ...selections, [currentQuestion.id]: option.id };
    const answeredCount = Object.keys(nextSelections).length;
    window.setTimeout(() => {
      setAnswerTransition("leaving");
      window.setTimeout(() => {
        setSelections(nextSelections);
        const transition = resolveQuestionTransition(
          displayQuestionIndex,
          answeredCount,
          QUESTIONS.length
        );
        if (transition.isComplete) {
          submit.mutate({
            age: Number(profile.age),
            sex: profile.sex as Sex,
            studyIntent: "Explorar la Oferta Académica 2027 del IES N.° 3",
            locality: profile.locality,
            educationStatus: profile.educationStatus,
            dataConsent: profile.dataConsent,
            selections: nextSelections,
          });
        } else {
          setDisplayQuestionIndex(transition.nextQuestionIndex);
          setSelectedAnswer(null);
          setAnswerTransition("idle");
          setIsAdvancing(false);
        }
      }, QUESTION_EXIT_MS);
    }, ANSWER_CONFIRMATION_MS);
  };

  const resetAnswersOnly = () => {
    setSelections({});
    setDisplayQuestionIndex(0);
    setSelectedAnswer(null);
    setAnswerTransition("idle");
    setIsAdvancing(false);
    setNoSignalError(false);
  };

  const resetTest = () => {
    clearPersistedSession();
    setStage("register");
    setProfile(emptyParticipantProfile);
    setErrors({});
    setSelections({});
    setDisplayQuestionIndex(0);
    setResult(null);
    setAnswerTransition("idle");
    setSelectedAnswer(null);
    setIsAdvancing(false);
    setNoSignalError(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const scrollToOferta = () => {
    if (stage !== "register") {
      setStage("register");
      window.setTimeout(() => {
        document.getElementById("oferta-2027")?.scrollIntoView({ behavior: "smooth" });
      }, 80);
      return;
    }
    document.getElementById("oferta-2027")?.scrollIntoView({ behavior: "smooth" });
  };

  const scrollToRegistration = () => {
    registrationCardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <div className="ies-canvas flex min-h-screen flex-col overflow-x-hidden text-[#111827] dark:text-zinc-100">
      <Header
        onTestClick={resetTest}
        onExploreOferta={scrollToOferta}
        showExploreButton={!HISTORICAL_ARCHIVE.enabled}
      />
      <main className="relative mx-auto w-full max-w-7xl flex-1 px-4 pb-14 pt-6 sm:px-6 lg:px-8">
        <div className="pointer-events-none absolute -left-32 top-12 h-80 w-80 rounded-full bg-red-600/10 blur-3xl dark:bg-red-500/12" />
        <div className="pointer-events-none absolute -right-24 top-72 h-80 w-80 rounded-full bg-amber-500/10 blur-3xl dark:bg-amber-400/10" />

        {HISTORICAL_ARCHIVE.enabled ? (
          <HistoricalLanding />
        ) : (
          <>
            {stage === "register" && (
              <>
                <div className="relative mx-auto max-w-6xl">
                  <Registration
                    profile={profile}
                    setProfile={setProfile}
                    errors={errors}
                    onStart={startTest}
                    onExploreOferta={scrollToOferta}
                    onOpenMayores25={() => setShowMayores25(true)}
                    registrationCardRef={registrationCardRef}
                  />
                </div>
                <div className="relative mx-auto max-w-6xl">
                  <OfertaEducativa2027Section onStartTestClick={scrollToRegistration} />
                </div>
              </>
            )}

            {stage === "test" && currentQuestion && (
              <section className="relative mx-auto max-w-3xl">
                <QuestionStep
                  key={currentQuestion.id}
                  questionIndex={displayQuestionIndex}
                  question={currentQuestion}
                  transitionState={answerTransition}
                  selectedAnswer={selectedAnswer}
                  isSubmitting={submit.isPending}
                  noSignalError={noSignalError}
                  onResetAnswers={resetAnswersOnly}
                  onExploreOferta={scrollToOferta}
                  onChoose={chooseAnswer}
                  onBack={() => {
                    if (answerTransition !== "idle" || submit.isPending) return;
                    setNoSignalError(false);
                    if (displayQuestionIndex === 0) setStage("register");
                    else {
                      const prevIndex = displayQuestionIndex - 1;
                      const prevQuestion = QUESTIONS[prevIndex];
                      setSelections((current) => {
                        const next = { ...current };
                        if (prevQuestion) delete next[prevQuestion.id];
                        return next;
                      });
                      setDisplayQuestionIndex(prevIndex);
                    }
                  }}
                />
              </section>
            )}

            {stage === "result" && result && winnerProfile && (
              <section className="relative mx-auto max-w-5xl">
                <ResultStep
                  name={displayName}
                  participant={{ age: Number(profile.age) }}
                  result={result}
                  profile={winnerProfile}
                  onReset={resetTest}
                  onOpenMayores25={() => setShowMayores25(true)}
                />
              </section>
            )}
          </>
        )}
      </main>
      <InstitutionalFooter />
      <Mayores25Modal open={showMayores25} onClose={() => setShowMayores25(false)} />
    </div>
  );
}

function HistoricalLanding() {
  const prefersReducedMotion = useReducedMotion();
  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.36, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto max-w-3xl py-8 sm:py-14"
    >
      <div className="ies-card overflow-hidden rounded-[2rem]">
        <div className="ies-hero-panel border-0 px-7 py-9 text-white sm:px-10">
          <p className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-white/10 px-3 py-1.5 text-xs font-extrabold uppercase tracking-[0.12em] text-amber-200">
            <ShieldCheck size={14} /> Archivo Institucional
          </p>
          <h1 className="mt-5 font-display text-4xl font-black tracking-[-0.05em] sm:text-5xl">
            Orientación Vocacional <span className="text-amber-300">IES N.° 3</span>
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-stone-100/90">
            {INSTITUTIONAL_INFO.fullName}. Esta instancia preserva las estadísticas acumuladas de
            la Oferta Académica 2027 (3 Profesorados y 2 Tecnicaturas Superiores en Sede Central y
            Unidad de Extensión Susques).
          </p>
        </div>
        <div className="p-7 sm:p-10">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="ies-surface-subtle rounded-2xl p-4">
              <Award className="text-[#B91C1C] dark:text-red-400" size={22} />
              <p className="mt-3 font-display font-extrabold text-[#111827] dark:text-zinc-100">
                5 Carreras Oficiales
              </p>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                3 Profesorados y 2 Tecnicaturas Superiores.
              </p>
            </div>
            <div className="ies-surface-subtle rounded-2xl p-4">
              <BarChart3 className="text-[#B45309] dark:text-amber-400" size={22} />
              <p className="mt-3 font-display font-extrabold text-[#111827] dark:text-zinc-100">
                Métricas Anónimas
              </p>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                Monitoreo institucional Zero-PII con supresión N &lt; 3.
              </p>
            </div>
            <div className="ies-surface-subtle rounded-2xl p-4">
              <GraduationCap className="text-[#B91C1C] dark:text-red-400" size={22} />
              <p className="mt-3 font-display font-extrabold text-[#111827] dark:text-zinc-100">
                Dos Sedes en Jujuy
              </p>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                San Salvador de Jujuy y Unidad de Extensión Susques.
              </p>
            </div>
          </div>
          <a
            href="/admin"
            className="ies-btn-primary mt-7 inline-flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-4 font-display text-lg font-extrabold"
          >
            <BarChart3 size={20} /> Acceder al panel de estadísticas
          </a>
        </div>
      </div>
    </motion.div>
  );
}

function Header({
  onTestClick,
  onExploreOferta,
  showExploreButton,
}: {
  onTestClick: () => void;
  onExploreOferta: () => void;
  showExploreButton: boolean;
}) {
  return (
    <header className="ies-header sticky top-0 z-30">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
        <button
          onClick={onTestClick}
          className="group flex items-center gap-3 text-left"
          aria-label="Ir al inicio del test"
        >
          <span className="inline-grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-red-200/80 bg-white p-1.5 shadow-[0_4px_14px_rgba(153,27,27,0.14)] ring-2 ring-amber-400/15 transition-transform duration-200 group-hover:scale-105 dark:border-zinc-700 dark:bg-white/95 dark:shadow-[0_4px_16px_rgba(0,0,0,0.45)]">
            <img
              src={INSTITUTIONAL_INFO.logoUrl}
              alt="Escudo oficial IES N.° 3 Escuela Normal Juan Ignacio Gorriti"
              className="h-full w-full object-contain"
            />
          </span>
          <div className="leading-tight">
            <p className="text-[10px] font-black uppercase tracking-[0.14em] text-[#991B1B] dark:text-amber-300 sm:text-[11px]">
              Oferta Académica 2027 · Sede Central y Extensión Susques
            </p>
            <p className="font-display text-base font-black tracking-tight text-[#111827] dark:text-zinc-100 sm:text-lg">
              {INSTITUTIONAL_INFO.shortName}
            </p>
          </div>
        </button>
        <nav className="flex items-center gap-2 sm:gap-2.5">
          {showExploreButton && (
            <button
              type="button"
              onClick={onExploreOferta}
              className="hidden min-h-[40px] items-center gap-1.5 rounded-xl border border-[#B91C1C]/20 bg-[#FEF2F2] px-3.5 py-2 text-xs font-extrabold text-[#991B1B] transition hover:bg-[#FEE2E2] dark:border-red-400/25 dark:bg-red-500/15 dark:text-red-200 dark:hover:bg-red-500/25 md:inline-flex"
            >
              <BookOpen size={15} />
              Carreras y planes 2027
            </button>
          )}
          <a
            href="/admin"
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-zinc-200/90 bg-white/95 px-3.5 py-2 text-xs font-extrabold text-[#111827] shadow-2xs transition hover:border-[#991B1B]/45 hover:bg-[#991B1B] hover:text-white dark:border-zinc-700/80 dark:bg-[#171A21] dark:text-zinc-100 dark:hover:border-red-400/50 dark:hover:bg-[#DC2626] dark:hover:text-white sm:px-4 sm:text-sm"
          >
            Acceso institucional
          </a>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}

function Registration({
  profile,
  setProfile,
  errors,
  onStart,
  onExploreOferta,
  onOpenMayores25,
  registrationCardRef,
}: {
  profile: ParticipantProfile;
  setProfile: React.Dispatch<React.SetStateAction<ParticipantProfile>>;
  errors: Record<string, string>;
  onStart: () => void;
  onExploreOferta: () => void;
  onOpenMayores25: () => void;
  registrationCardRef: React.RefObject<HTMLDivElement | null>;
}) {
  const prefersReducedMotion = useReducedMotion();
  const inputClass =
    "ies-input mt-1.5 min-h-[46px] w-full rounded-xl px-4 py-3 text-base font-medium outline-none";

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.36, ease: [0.22, 1, 0.36, 1] }}
      className="grid gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:items-start"
    >
      <div className="pb-1">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B91C1C]/20 bg-[#FEF2F2] px-3.5 py-1.5 text-xs font-black uppercase tracking-[0.13em] text-[#991B1B] shadow-2xs dark:border-red-400/30 dark:bg-red-500/15 dark:text-red-200">
            <Sparkles size={14} className="text-[#B91C1C] dark:text-amber-300" /> Ciclo 2027 ·
            Prototipo v1.0
          </span>
          <span className="inline-flex items-center rounded-full bg-[#7F1D1D] px-3 py-1.5 text-xs font-extrabold tracking-wide text-amber-200 dark:border dark:border-amber-400/30 dark:bg-[#2A1B1E] dark:text-amber-300">
            Escuela Normal Juan Ignacio Gorriti
          </span>
        </div>

        <h1 className="font-display text-4xl font-black leading-[0.98] tracking-[-0.045em] text-[#111827] dark:text-zinc-100 sm:text-6xl">
          Elegí tu carrera en el{" "}
          <span className="bg-gradient-to-r from-[#7F1D1D] via-[#B91C1C] to-[#B45309] bg-clip-text text-transparent dark:from-red-400 dark:via-rose-400 dark:to-amber-300">
            IES N.° 3
          </span>{" "}
          con información real.
        </h1>

        <p className="mt-4 max-w-xl text-base leading-relaxed text-zinc-600 dark:text-zinc-300 sm:text-lg">
          Respondé{" "}
          <strong className="text-[#111827] dark:text-zinc-100">
            {QUESTIONS.length} situaciones cotidianas reales
          </strong>{" "}
          de la práctica docente y técnica para explorar tu afinidad con los{" "}
          <strong className="text-[#111827] dark:text-zinc-100">
            3 Profesorados y las 2 Tecnicaturas Superiores
          </strong>{" "}
          del <strong className="text-[#111827] dark:text-zinc-100">IES N.° 3</strong> (Sede
          Central y Unidad de Extensión Susques).
        </p>

        {/* Aviso oficial destacado de Preinscripción 2027 */}
        <div
          role="note"
          aria-label="Fechas de Preinscripción 2027"
          className="mt-5 flex max-w-xl items-start gap-3 rounded-2xl border border-[#B91C1C]/20 bg-[#FEF2F2]/90 px-4 py-3.5 shadow-2xs dark:border-amber-400/25 dark:bg-[#23191C]"
        >
          <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#B91C1C]/12 text-[#991B1B] dark:bg-amber-400/15 dark:text-amber-300">
            <Calendar size={18} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="font-display text-sm font-black leading-snug text-[#111827] dark:text-zinc-100 sm:text-[15px]">
              {INSTITUTIONAL_INFO.preinscripcion.titulo}:{" "}
              <span className="text-[#B91C1C] dark:text-amber-300">
                {INSTITUTIONAL_INFO.preinscripcion.periodo}
              </span>
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
              Preinscripción a 1.° año vía <strong>Plataforma Nexo</strong> (Nota Múltiple N.°
              48-DES-26, del 09/12/2026 · Resolución N.° 105-E-2026). Procedimiento detallado a
              confirmar por canales oficiales del IES N.° 3.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2.5 text-xs font-bold text-[#111827] dark:text-zinc-200">
          <span className="ies-card inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2">
            <GraduationCap size={16} className="text-[#B91C1C] dark:text-red-400" />
            3 Profesorados + 2 Tecnicaturas
          </span>
          <span className="ies-card inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2">
            <MapPin size={16} className="text-[#B45309] dark:text-amber-400" />
            Sede Central y Extensión Susques
          </span>
          <span className="ies-card inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2">
            <Clock size={16} className="text-[#B91C1C] dark:text-red-400" />
            {QUESTIONS.length} situaciones concretas · 2 a 3 minutos
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold text-zinc-600 dark:text-zinc-300">
          <span className="rounded-full border border-zinc-200/90 bg-white/90 px-3 py-1.5 shadow-2xs dark:border-zinc-700/80 dark:bg-[#171A21]">
            Sin respuestas correctas
          </span>
          <span className="rounded-full border border-zinc-200/90 bg-white/90 px-3 py-1.5 shadow-2xs dark:border-zinc-700/80 dark:bg-[#171A21]">
            100% anónimo y gratuito
          </span>
          <span className="rounded-full border border-zinc-200/90 bg-white/90 px-3 py-1.5 shadow-2xs dark:border-zinc-700/80 dark:bg-[#171A21]">
            Informe PDF + tarjeta compartible
          </span>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onExploreOferta}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#B91C1C]/30 bg-white px-5 py-3 font-display text-sm font-extrabold text-[#991B1B] shadow-xs transition hover:-translate-y-0.5 hover:border-[#B91C1C] hover:bg-[#FEF2F2] active:scale-[0.985] dark:border-red-400/35 dark:bg-[#171A21] dark:text-red-200 dark:hover:border-red-400/60 dark:hover:bg-[#232732]"
          >
            <BookOpen size={18} />
            Explorá las 5 carreras y planes 2027
          </button>
          <button
            type="button"
            onClick={onOpenMayores25}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-amber-300/80 bg-amber-50 px-4 py-3 font-display text-xs font-extrabold text-[#92400E] transition hover:bg-amber-100 active:scale-[0.985] dark:border-amber-400/35 dark:bg-amber-500/15 dark:text-amber-200 dark:hover:bg-amber-500/25 sm:text-sm"
          >
            <Info size={16} />
            Ingreso mayores de 25 años (Res. N.° 114-S.E.-2002)
          </button>
        </div>

        <QrAccessCard />
      </div>

      <div
        ref={registrationCardRef}
        className="ies-card relative overflow-hidden rounded-[2rem] p-6 sm:p-8"
      >
        <div className="pointer-events-none absolute right-[-35px] top-[-36px] h-36 w-36 rounded-full bg-gradient-to-br from-red-200/50 to-amber-200/40 blur-xl dark:from-red-500/18 dark:to-amber-400/10" />
        <div className="relative">
          <div className="mb-6 flex items-center gap-3">
            <span className="inline-grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-red-200/70 bg-white p-1.5 shadow-xs dark:border-zinc-700 dark:bg-white/95">
              <img
                src={INSTITUTIONAL_INFO.logoUrl}
                alt="IES N.° 3"
                className="h-full w-full object-contain"
              />
            </span>
            <div>
              <p className="font-display text-xl font-extrabold text-[#111827] dark:text-zinc-100">
                Ingresantes 2027 · IES N.° 3
              </p>
              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                Completá tus datos para iniciar el test vocacional
              </p>
            </div>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <Field label="Nombre" error={errors.firstName}>
              <input
                className={`${inputClass} ${errors.firstName ? "!border-red-500 dark:!border-red-400" : ""}`}
                value={profile.firstName}
                onChange={(e) => setProfile((p) => ({ ...p, firstName: e.target.value }))}
                placeholder="Tu nombre"
                autoComplete="given-name"
              />
            </Field>
            <Field label="Apellido" error={errors.lastName}>
              <input
                className={`${inputClass} ${errors.lastName ? "!border-red-500 dark:!border-red-400" : ""}`}
                value={profile.lastName}
                onChange={(e) => setProfile((p) => ({ ...p, lastName: e.target.value }))}
                placeholder="Tu apellido"
                autoComplete="family-name"
              />
            </Field>
          </div>

          <Field label="Edad" error={errors.age}>
            <input
              className={`${inputClass} ${errors.age ? "!border-red-500 dark:!border-red-400" : ""}`}
              value={profile.age}
              onChange={(e) =>
                setProfile((p) => ({ ...p, age: e.target.value.replace(/\D/g, "").slice(0, 2) }))
              }
              placeholder="Ej. 18"
              inputMode="numeric"
            />
          </Field>

          <Field label="Sexo" error={errors.sex}>
            <div className="mt-2 flex flex-wrap gap-2">
              {sexOptions.map((option) => (
                <motion.button
                  whileHover={prefersReducedMotion ? undefined : { scale: 1.015 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                  type="button"
                  key={option}
                  onClick={() => setProfile((p) => ({ ...p, sex: option }))}
                  className={`inline-flex min-h-[44px] items-center justify-center rounded-xl border px-3.5 py-2 text-sm font-bold transition-all ${
                    profile.sex === option
                      ? "border-[#991B1B] bg-[#991B1B] text-white shadow-xs dark:border-red-400 dark:bg-[#DC2626]"
                      : "border-zinc-200/90 bg-white text-zinc-700 hover:border-[#B91C1C]/45 hover:text-[#111827] dark:border-zinc-700/80 dark:bg-[#1F242F] dark:text-zinc-200 dark:hover:border-red-400/50"
                  }`}
                >
                  {option}
                </motion.button>
              ))}
            </div>
          </Field>

          <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
            <Field label="Localidad" error={errors.locality}>
              <select
                className={`${inputClass} ${errors.locality ? "!border-red-500 dark:!border-red-400" : ""}`}
                value={profile.locality}
                onChange={(e) => setProfile((p) => ({ ...p, locality: e.target.value }))}
              >
                <option value="">Seleccioná una opción</option>
                {localityOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Situación educativa" error={errors.educationStatus}>
              <select
                className={`${inputClass} ${errors.educationStatus ? "!border-red-500 dark:!border-red-400" : ""}`}
                value={profile.educationStatus}
                onChange={(e) => setProfile((p) => ({ ...p, educationStatus: e.target.value }))}
              >
                <option value="">Seleccioná una opción</option>
                {educationOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <div
            className={`consent-notice mt-5 rounded-2xl border p-4 transition-colors ${
              errors.dataConsent
                ? "border-red-400/80 bg-red-50/90 dark:border-red-400/50 dark:bg-red-500/10"
                : "border-[#B91C1C]/18 bg-[#FEF2F2]/80 dark:border-red-400/20 dark:bg-[#23191C]"
            }`}
          >
            <label className="flex min-h-[44px] cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                checked={profile.dataConsent}
                onChange={(e) => setProfile((p) => ({ ...p, dataConsent: e.target.checked }))}
                className="mt-0.5 h-5 w-5 shrink-0 rounded accent-[#B91C1C] dark:accent-[#EF4444]"
              />
              <span className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-300 sm:text-sm">
                <strong className="text-[#111827] dark:text-zinc-100">
                  Consentimiento informado.
                </strong>{" "}
                Entiendo que mis respuestas se usarán exclusivamente para fines estadísticos y de
                orientación anónima. Mis datos identificatorios NO se almacenan en la base de datos.
              </span>
            </label>
            {errors.dataConsent && (
              <span className="mt-2 block text-xs font-semibold text-red-600 dark:text-red-400">
                {errors.dataConsent}
              </span>
            )}
          </div>

          <motion.button
            whileHover={prefersReducedMotion ? undefined : { y: -1 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            onClick={onStart}
            className="ies-btn-primary mt-6 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl px-5 py-4 font-display text-lg font-black"
          >
            Comenzar mi test vocacional <ArrowRight size={20} />
          </motion.button>
          <p className="mt-3 text-center text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
            Tu nombre se utiliza únicamente en tu navegador para personalizar tu informe PDF y
            tarjeta compartible.
          </p>
        </div>
      </div>
    </motion.div>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="mt-3.5 block text-xs font-extrabold uppercase tracking-wide text-zinc-600 dark:text-zinc-300">
      {label}
      {children}
      {error && (
        <span className="mt-1 block text-xs font-semibold text-red-600 dark:text-red-400">
          {error}
        </span>
      )}
    </label>
  );
}

function QrAccessCard() {
  const [qrDataUrl, setQrDataUrl] = useState("");
  const publicTestUrl = typeof window !== "undefined" ? window.location.origin : "";

  useEffect(() => {
    if (!publicTestUrl) return;
    void QRCode.toDataURL(publicTestUrl, {
      width: 300,
      margin: 1,
      errorCorrectionLevel: "M",
      color: { dark: "#7F1D1D", light: "#FFFFFF" },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(""));
  }, [publicTestUrl]);

  return (
    <aside className="qr-access-card ies-card mt-6 flex max-w-md items-center gap-4 rounded-[1.5rem] p-4">
      <div className="grid h-[86px] w-[86px] shrink-0 place-items-center overflow-hidden rounded-xl border border-zinc-200 bg-white p-2 shadow-xs">
        {qrDataUrl ? (
          <img
            src={qrDataUrl}
            alt="Código QR para acceder al Test Vocacional del IES N.° 3"
            className="h-full w-full object-contain"
          />
        ) : (
          <QrCode className="text-[#991B1B]" aria-hidden="true" />
        )}
      </div>
      <div>
        <p className="font-display text-base font-extrabold text-[#111827] dark:text-zinc-100">
          Acceso rápido desde el celular
        </p>
        <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
          Escaneá este código QR para realizar o compartir el test y consultar la oferta 2027 del
          IES N.° 3.
        </p>
      </div>
    </aside>
  );
}

function QuestionStep({
  questionIndex,
  question,
  transitionState,
  selectedAnswer,
  isSubmitting,
  noSignalError,
  onResetAnswers,
  onExploreOferta,
  onChoose,
  onBack,
}: {
  questionIndex: number;
  question: (typeof QUESTIONS)[number];
  transitionState: AnswerTransitionState;
  selectedAnswer: number | null;
  isSubmitting: boolean;
  noSignalError: boolean;
  onResetAnswers: () => void;
  onExploreOferta: () => void;
  onChoose: (index: number) => void;
  onBack: () => void;
}) {
  const pct = ((questionIndex + 1) / QUESTIONS.length) * 100;
  const [sliderValue, setSliderValue] = useState(5);
  const prefersReducedMotion = useReducedMotion();
  const isLocked = transitionState !== "idle" || isSubmitting;
  const remainingLabel = estimateRemainingLabel(questionIndex, QUESTIONS.length);

  // Atajos de teclado 1, 2, 3, 4 en PC
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isLocked || question.mode === "slider") return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      const keyMap: Record<string, number> = { "1": 0, "2": 1, "3": 2, "4": 3 };
      const mappedIdx = keyMap[event.key];
      if (mappedIdx !== undefined && question.options[mappedIdx]) {
        event.preventDefault();
        onChoose(mappedIdx);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isLocked, onChoose, question]);

  const optionHints = [
    "Descartar esta actividad",
    "Baja afinidad personal",
    "Buena afinidad e interés",
    "Alta motivación vocacional",
  ];

  return (
    <div className="question-step">
      {/* Navegación y progreso */}
      <div className="mb-5 flex items-center justify-between gap-2">
        <motion.button
          whileHover={prefersReducedMotion ? undefined : { scale: 1.02 }}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
          onClick={onBack}
          disabled={isLocked}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-zinc-200/90 bg-white px-3.5 py-2 text-sm font-bold text-zinc-700 shadow-2xs transition hover:border-[#B91C1C]/40 hover:bg-[#FEF2F2] hover:text-[#111827] disabled:opacity-50 dark:border-zinc-700/80 dark:bg-[#171A21] dark:text-zinc-300 dark:hover:border-red-400/50 dark:hover:bg-[#232732] dark:hover:text-white"
        >
          <ArrowLeft size={18} /> Atrás
        </motion.button>
        <div className="text-right" aria-live="polite">
          <p className="font-display text-sm font-extrabold text-[#111827] dark:text-zinc-100">
            Situación{" "}
            <span className="font-black text-[#B91C1C] dark:text-amber-300">
              {questionIndex + 1}
            </span>{" "}
            de {QUESTIONS.length}
          </p>
          <p className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
            {remainingLabel}
          </p>
        </div>
      </div>

      {/* Barra de Progreso (15 situaciones) */}
      <div className="ies-card mb-7 rounded-2xl p-4">
        <div className="mb-2.5 flex items-center justify-between text-xs font-black uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
          <span>Tu avance</span>
          <span className="text-[#B91C1C] dark:text-amber-300">
            {Math.round(pct)}% completado
          </span>
        </div>
        <div
          className="h-2.5 overflow-hidden rounded-full bg-zinc-200/80 dark:bg-[#232732]"
          role="progressbar"
          aria-label="Progreso del test"
          aria-valuemin={0}
          aria-valuemax={QUESTIONS.length}
          aria-valuenow={questionIndex + 1}
        >
          <motion.div
            className="progress-fill h-full rounded-full bg-gradient-to-r from-[#7F1D1D] via-[#B91C1C] to-[#D97706] dark:from-[#DC2626] dark:via-[#EF4444] dark:to-[#FBBF24]"
            initial={false}
            animate={{ width: `${pct}%` }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
        <div className="progress-segments-grid mt-3" aria-hidden="true">
          {QUESTIONS.map((item, index) => (
            <span
              key={item.id}
              className={`h-1.5 rounded-full transition-colors duration-300 ${
                index < questionIndex
                  ? "bg-[#B91C1C] dark:bg-[#EF4444]"
                  : index === questionIndex
                  ? "bg-[#D97706] dark:bg-[#FBBF24]"
                  : "bg-zinc-200/80 dark:bg-[#282D3A]"
              }`}
            />
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={question.id}
          initial={prefersReducedMotion ? false : { opacity: 0, x: 18 }}
          animate={{ opacity: 1, x: 0 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, x: -18 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.21, ease: [0.22, 1, 0.36, 1] }}
        >
          <article className="question-card ies-hero-panel relative overflow-hidden rounded-[2rem] p-7 text-white sm:p-10">
            <div className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-amber-400/15 blur-2xl" />
            <div className="relative">
              <div className="mb-5 flex items-center justify-between gap-3">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-[#F59E0B] to-[#FDE68A] font-display text-3xl font-black text-[#450A0E] shadow-md">
                  {question.icon}
                </div>
                <span className="rounded-full border border-amber-300/30 bg-white/10 px-3 py-1 text-[11px] font-bold text-amber-200">
                  {roleLabel(question.itemRole)}
                </span>
              </div>
              <p className="mb-2 text-xs font-black uppercase tracking-[0.2em] text-amber-200">
                Situación {questionIndex + 1} de {QUESTIONS.length}
              </p>
              <h1 className="font-display text-2xl font-black leading-snug tracking-[-0.03em] sm:text-3xl">
                {question.prompt}
              </h1>
              <p className="mt-4 text-xs font-semibold leading-relaxed text-stone-100/90 sm:text-sm">
                ¿Cuánto te interesaría realizar o sostener esta actividad en tu futuro cursado o
                trabajo?{" "}
                <span className="hidden opacity-80 sm:inline">
                  (En PC podés presionar 1, 2, 3 o 4)
                </span>
              </p>
            </div>
          </article>

          {isSubmitting && (
            <div
              role="status"
              aria-live="polite"
              className="ies-card mt-5 flex items-center gap-4 rounded-2xl p-5"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#FEF2F2] text-[#B91C1C] dark:bg-red-500/15 dark:text-red-300">
                <Loader2 className="animate-spin" size={22} />
              </span>
              <div>
                <p className="font-display text-base font-extrabold text-[#111827] dark:text-zinc-100">
                  Calculando y guardando tu resultado...
                </p>
                <p className="mt-0.5 text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Estamos procesando tu perfil sobre las 5 carreras del IES N.° 3 (Sede Central y
                  Unidad de Extensión Susques).
                </p>
              </div>
            </div>
          )}

          {noSignalError && !isSubmitting && (
            <div
              role="alert"
              className="mt-5 rounded-2xl border border-amber-400/60 bg-amber-50 p-5 shadow-sm dark:border-amber-400/35 dark:bg-amber-500/10"
            >
              <div className="flex items-start gap-3.5">
                <AlertCircle
                  className="mt-0.5 shrink-0 text-[#B45309] dark:text-amber-400"
                  size={22}
                />
                <div className="flex-1">
                  <p className="font-display text-base font-extrabold text-[#111827] dark:text-zinc-100">
                    No se detectó señal vocacional suficiente
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300 sm:text-sm">
                    Elegiste "No es para mí" en las {QUESTIONS.length} situaciones. Para recomendarte
                    una carrera del IES N.° 3 necesitamos que elijas al menos una situación que
                    despierte tu interés, o podés explorar libremente el catálogo de las 5 carreras.
                  </p>
                  <div className="mt-3.5 flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={onResetAnswers}
                      className="ies-btn-primary inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold sm:text-sm"
                    >
                      <RefreshCw size={15} />
                      Reiniciar solo las respuestas
                    </button>
                    <button
                      type="button"
                      onClick={onExploreOferta}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-zinc-300 bg-white px-4 py-2 text-xs font-extrabold text-[#111827] transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-[#171A21] dark:text-zinc-100 sm:text-sm"
                    >
                      <BookOpen size={15} />
                      Explorar las 5 carreras
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {question.mode === "slider" ? (
            <div className="question-options ies-card mt-5 rounded-[1.85rem] p-6">
              <input
                aria-label="Escala de preferencia"
                type="range"
                min="0"
                max="10"
                value={sliderValue}
                onChange={(event) => setSliderValue(Number(event.target.value))}
                className="ies-slider w-full"
              />
            </div>
          ) : (
            <div className="question-options mt-5 grid gap-3 sm:grid-cols-2">
              {question.options.map((option, index) => {
                const isSelected = selectedAnswer === index;
                return (
                  <motion.button
                    key={option.id}
                    type="button"
                    disabled={isLocked}
                    onClick={() => onChoose(index)}
                    whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                    transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                    className={`group flex min-h-[76px] items-center gap-3.5 rounded-2xl border p-4 text-left transition-all duration-150 disabled:opacity-75 ${
                      isSelected
                        ? "border-[#B91C1C] bg-[#FEF2F2] ring-2 ring-[#B91C1C]/25 shadow-[0_8px_22px_-8px_rgba(185,28,28,0.28)] dark:border-red-400 dark:bg-[#2B181B] dark:ring-red-400/25"
                        : "ies-card hover:border-[#B91C1C]/45 hover:bg-[#FFFBFB] dark:hover:border-red-400/50 dark:hover:bg-[#1F242F]"
                    }`}
                  >
                    <kbd
                      className={`h-10 w-10 shrink-0 font-display text-sm font-black transition-all ${
                        isSelected
                          ? "inline-grid place-items-center rounded-xl bg-[#B91C1C] text-white shadow-xs dark:bg-[#EF4444]"
                          : "ies-kbd group-hover:border-[#B91C1C]/40 group-hover:text-[#991B1B] dark:group-hover:border-red-400/60 dark:group-hover:text-white"
                      }`}
                    >
                      {isSelected ? <Check size={18} strokeWidth={3} /> : index + 1}
                    </kbd>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] font-extrabold leading-snug text-[#111827] dark:text-zinc-100">
                        {option.label}
                      </span>
                      <span className="mt-0.5 block text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                        {optionHints[index] ?? ""}
                      </span>
                    </span>
                    <ChevronRight
                      className={`shrink-0 transition-transform duration-150 ${
                        isSelected
                          ? "translate-x-0.5 text-[#B91C1C] dark:text-red-300"
                          : "text-zinc-400 group-hover:translate-x-1 group-hover:text-[#B91C1C] dark:text-zinc-500 dark:group-hover:text-amber-300"
                      }`}
                      size={19}
                    />
                  </motion.button>
                );
              })}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function ResultStep({
  name,
  participant,
  result,
  profile,
  onReset,
  onOpenMayores25,
}: {
  name: string;
  participant: { age: number };
  result: {
    winner: { program: string; score: number; area: string };
    topThree: { program: string; score: number; area: string }[];
  };
  profile: ProgramProfile;
  onReset: () => void;
  onOpenMayores25: () => void;
}) {
  const meta = getAreaMeta(result.winner.area);
  const comparisonRows = buildTopAffinityComparison(result.topThree);
  const ties = useMemo(() => detectTies(result.topThree), [result.topThree]);
  const isWinnerTie = useMemo(() => hasWinnerTie(result.topThree), [result.topThree]);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [shareQr, setShareQr] = useState("");
  const [modalProgram, setModalProgram] = useState<ProgramProfile | null>(null);
  const shareCardRef = useRef<HTMLDivElement>(null);

  const shareUrl = useMemo(
    () =>
      typeof window !== "undefined"
        ? buildResultShareUrl(window.location.origin, result.winner.program)
        : "",
    [result.winner.program]
  );

  useEffect(() => {
    if (!shareUrl) return;
    void QRCode.toDataURL(shareUrl, {
      width: 360,
      margin: 1,
      errorCorrectionLevel: "M",
      color: { dark: "#7F1D1D", light: "#FFFFFF" },
    })
      .then(setShareQr)
      .catch(() => setShareQr(""));
  }, [shareUrl]);

  const handlePdf = async () => {
    setIsGeneratingPdf(true);
    try {
      await downloadVocationalReport({
        participant: { name, age: participant.age },
        winner: result.winner,
        topThree: result.topThree,
        profile,
      });
      toast.success("Tu informe vocacional personalizado ya se descargó.");
    } catch {
      toast.error("No se pudo generar el PDF. Intentá nuevamente.");
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const downloadShareImage = async () => {
    if (!shareCardRef.current) return;
    setIsGeneratingImage(true);
    try {
      await downloadSocialCardPng(shareCardRef.current, result.winner.program);
      toast.success("Tu tarjeta ya se descargó. ¡Podés compartirla en tus redes!");
    } catch {
      toast.error("No se pudo generar la tarjeta. Intentá nuevamente.");
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const prefersReducedMotion = useReducedMotion();

  const containerVariants: Variants = {
    hidden: { opacity: prefersReducedMotion ? 1 : 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: prefersReducedMotion ? 0 : 0.08,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: prefersReducedMotion ? 1 : 0, y: prefersReducedMotion ? 0 : 14 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: prefersReducedMotion ? 0 : 0.36, ease: [0.22, 1, 0.36, 1] as const },
    },
  };

  const isLongWinnerTitle = result.winner.program.length > 65;

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      <motion.div variants={itemVariants} className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-50 px-3.5 py-1.5 text-xs font-black uppercase tracking-[0.12em] text-emerald-800 shadow-2xs dark:border-emerald-400/25 dark:bg-emerald-500/15 dark:text-emerald-300">
          <Check size={14} strokeWidth={3} /> Orientación completada · IES N.° 3 (Ciclo 2027)
        </span>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-zinc-200/90 bg-white px-3.5 py-1.5 text-xs font-extrabold text-[#991B1B] shadow-2xs transition hover:border-[#B91C1C]/40 hover:bg-[#FEF2F2] dark:border-zinc-700/80 dark:bg-[#171A21] dark:text-red-300 dark:hover:border-red-400/50 dark:hover:bg-[#232732]"
        >
          <RefreshCw size={14} /> Nueva consulta
        </button>
      </motion.div>

      {/* Bloque Protagonista: Carrera #1 (Mayor afinidad) */}
      <motion.section
        variants={itemVariants}
        className="result-reveal result-reveal-premium ies-hero-panel relative overflow-hidden rounded-[2rem] px-6 py-9 text-white sm:px-10"
        style={{
          boxShadow: `0 24px 60px -16px rgba(92, 13, 18, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.14)`,
        }}
      >
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-1.5"
          style={{ background: `linear-gradient(90deg, ${meta.color}, #FBBF24)` }}
        />
        <div className="result-rays" />
        <div className="result-orbit result-orbit-one" />
        <div className="result-orbit result-orbit-two" />
        <div className="result-trajectory" aria-hidden="true">
          <span className="result-trajectory-line" />
          <span className="result-trajectory-dot result-trajectory-dot-one" />
          <span className="result-trajectory-dot result-trajectory-dot-two" />
          <span className="result-trajectory-dot result-trajectory-dot-three" />
        </div>
        <div className="result-confetti" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>

        <div className="relative grid gap-7 sm:grid-cols-[auto_1fr] sm:items-center">
          <div className="result-medallion shadow-lg" style={{ background: meta.color }}>
            <Award size={40} strokeWidth={2.2} />
            <span>{meta.icon}</span>
          </div>
          <div>
            <p className="result-kicker">
              <Sparkles size={15} aria-hidden="true" />
              Carrera #1 · Mayor afinidad vocacional · IES N.° 3
            </p>
            <p className="result-layer result-layer-one mt-2.5 text-base text-stone-100/90">
              {name}, tu mayor correspondencia vocacional es:
            </p>
            <h1
              className={`result-title result-layer result-layer-two mt-2 max-w-3xl font-display font-black tracking-[-0.04em] ${
                isLongWinnerTitle
                  ? "text-2xl leading-[1.08] sm:text-4xl"
                  : "text-3xl leading-[1.02] sm:text-5xl"
              }`}
            >
              {result.winner.program}
            </h1>
            <div className="result-layer result-layer-three mt-5 flex flex-wrap items-center gap-2.5">
              <div className="result-area-pill inline-flex items-center gap-2 rounded-xl bg-white/15 px-3 py-2 text-xs font-extrabold ring-1 ring-white/20 sm:text-sm">
                <span>{meta.icon}</span>
                {result.winner.area}
              </div>
              <span className="inline-flex items-center rounded-xl bg-white/20 px-3 py-2 text-xs font-extrabold text-amber-100 sm:text-sm">
                {getAffinityBand(result.winner.score)}
              </span>
              <SedeBadge sede={profile.sede} sedeLabel={profile.sedeLabel} variant="onDark" />
              <TurnoBadge turno={profile.turno} variant="onDark" />
              <span className="inline-flex items-center rounded-xl bg-white/12 px-3 py-2 text-xs font-bold text-stone-100">
                {profile.duration}
              </span>
              <span className="inline-flex items-center rounded-xl bg-white/12 px-3 py-2 text-xs font-bold text-amber-200">
                {profile.resolution}
              </span>
              {isWinnerTie && (
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#fde68a] px-3 py-2 text-xs font-black text-[#713f12] shadow-2xs sm:text-sm">
                  Empate en 1.er lugar
                </span>
              )}
            </div>

            {profile.sedeNote && (
              <p className="mt-3 text-xs font-semibold text-amber-200">
                Importante: {profile.sedeNote}.
              </p>
            )}

            <div className="result-layer result-layer-four mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handlePdf}
                disabled={isGeneratingPdf}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 font-display text-xs font-black text-[#7F1D1D] shadow-[0_8px_20px_-6px_rgba(0,0,0,0.35)] transition hover:-translate-y-0.5 hover:bg-amber-50 active:scale-[0.985] disabled:opacity-60 sm:text-sm"
              >
                <FileText size={17} />
                {isGeneratingPdf ? "Generando PDF…" : "Descargar mi informe vocacional (PDF)"}
              </button>
              <button
                type="button"
                onClick={downloadShareImage}
                disabled={isGeneratingImage}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-amber-300/40 bg-amber-400/20 px-4 py-3 font-display text-xs font-extrabold text-white transition hover:bg-amber-400/30 active:scale-[0.985] disabled:opacity-60 sm:text-sm"
              >
                <Download size={16} />
                {isGeneratingImage ? "Creando tarjeta…" : "Descargar tarjeta para redes"}
              </button>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Grilla Perfil + Plan de Estudios (#1) y Alternativas Afines (#2 y #3) */}
      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <motion.div
          variants={itemVariants}
          className="ies-card space-y-5 rounded-[2rem] p-6 sm:p-8"
        >
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#FEF2F2] text-[#B91C1C] dark:bg-red-500/15 dark:text-red-300">
              <Lightbulb size={20} />
            </span>
            <div>
              <h2 className="font-display text-xl font-extrabold text-[#111827] dark:text-zinc-100">
                Realidad del cursado y plan de estudios
              </h2>
              <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                Información oficial del IES N.° 3 ({profile.resolution} · {profile.sedeLabel})
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#B91C1C]/20 bg-[#FEF2F2]/80 p-4 dark:border-red-400/25 dark:bg-red-500/10">
            <p className="mb-1.5 flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#991B1B] dark:text-red-300">
              <Info size={14} /> Clave pedagógica y práctica diaria
            </p>
            <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-200 sm:text-sm">
              {profile.realityCheck}
            </p>
          </div>

          <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-300 sm:text-base">
            {profile.professionalProfile}
          </p>

          <div className="ies-surface-subtle rounded-2xl p-4">
            <p className="mb-2 text-sm font-extrabold text-[#111827] dark:text-zinc-100">
              ¿Qué vas a hacer al egresar?
            </p>
            <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-300 sm:text-sm">
              {profile.graduateRole}
            </p>
            <ul className="mt-3 space-y-2">
              {profile.tasks.map((task) => (
                <li
                  key={task}
                  className="flex gap-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300 sm:text-sm"
                >
                  <Check
                    size={16}
                    className="mt-0.5 shrink-0 text-[#B45309] dark:text-amber-400"
                    strokeWidth={3}
                  />
                  <span>{task}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Plan de estudios (4 años en Profesorados o estado en_carga en Tecnicaturas) */}
          <CurriculumTabs
            curriculum={profile.curriculum}
            planStatus={profile.planStatus}
            planPendingMessage={profile.planPendingMessage}
            accentColor={meta.color}
          />

          <div className="ies-surface-subtle rounded-2xl p-4">
            <div className="mb-1.5 flex items-center gap-2 text-sm font-extrabold text-[#111827] dark:text-zinc-100">
              <MapPin size={17} className="text-[#B91C1C] dark:text-red-400" /> Ámbito laboral
            </div>
            <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-300 sm:text-sm">
              {profile.field}
            </p>
            {profile.occupationalNote && (
              <p className="mt-2.5 text-[11px] font-semibold text-[#B45309] dark:text-amber-300">
                {profile.occupationalNote}
              </p>
            )}
          </div>
        </motion.div>

        {/* Podio #1 + Alternativas Afines #2 y #3 (siempre con Sede) */}
        <motion.div
          variants={itemVariants}
          className="ies-card flex flex-col justify-between rounded-[2rem] p-6 sm:p-8"
        >
          <div>
            <div className="mb-6 flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#FEF2F2] text-[#B91C1C] dark:bg-red-500/15 dark:text-red-300">
                <BarChart3 size={20} />
              </span>
              <div>
                <h2 className="font-display text-xl font-extrabold text-[#111827] dark:text-zinc-100">
                  Carrera #1 y alternativas afines (#2 y #3)
                </h2>
                <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                  Incluye sede de cursado y acceso directo a cada ficha
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {result.topThree.map((item, index) => {
                const isTie = ties[index];
                const isFirst = index === 0;
                const band = getAffinityBand(item.score);
                const barWidth = `${Math.min(100, Math.max(0, item.score))}%`;
                const itemVisuals = getAreaVisuals(item.area);
                const itemProfile = PROGRAMS[item.program];

                return (
                  <div
                    key={item.program}
                    className={`result-affinity-row relative overflow-hidden rounded-2xl border p-4 transition-all ${
                      isFirst
                        ? "border-[#B91C1C]/35 bg-[#FEF2F2]/75 shadow-[0_8px_24px_-10px_rgba(185,28,28,0.2)] dark:border-red-400/40 dark:bg-[#27181B]"
                        : "ies-surface-subtle"
                    }`}
                  >
                    {isFirst && (
                      <div
                        className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${itemVisuals.barGradient}`}
                      />
                    )}
                    <div className="mb-2 flex flex-col gap-2 text-sm font-bold">
                      <div className="flex items-start justify-between gap-2">
                        <span className="leading-snug text-[#111827] dark:text-zinc-100">
                          <span
                            className={`mr-1.5 font-black ${
                              isFirst
                                ? "text-[#B91C1C] dark:text-red-300"
                                : "text-[#B45309] dark:text-amber-400"
                            }`}
                          >
                            0{index + 1}
                          </span>
                          {itemProfile?.shortName ?? item.program}
                        </span>
                        <span className="shrink-0 rounded-lg bg-[#FEF2F2] px-2 py-0.5 text-xs font-extrabold text-[#991B1B] dark:bg-red-500/20 dark:text-red-200">
                          {band}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {itemProfile && (
                          <SedeBadge sede={itemProfile.sede} size="xs" />
                        )}
                        {itemProfile && <TurnoBadge turno={itemProfile.turno} size="xs" />}
                        {isTie && (
                          <span className="rounded-md border border-amber-300/70 bg-amber-50 px-1.5 py-0.5 text-[11px] font-extrabold text-amber-800 dark:border-amber-400/35 dark:bg-amber-500/15 dark:text-amber-300">
                            Empate
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="h-2.5 overflow-hidden rounded-full bg-zinc-200/80 dark:bg-[#171A21]">
                      <motion.div
                        initial={prefersReducedMotion ? false : { width: 0 }}
                        animate={{ width: barWidth }}
                        transition={{
                          duration: prefersReducedMotion ? 0 : 0.68,
                          delay: prefersReducedMotion ? 0 : 0.1 + index * 0.08,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="result-affinity-fill h-full rounded-full"
                        style={{ backgroundColor: itemVisuals.color }}
                      />
                    </div>

                    {itemProfile && (
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setModalProgram(itemProfile)}
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[#FEF2F2] px-2.5 py-1 text-[11px] font-extrabold text-[#991B1B] transition hover:bg-[#991B1B] hover:text-white dark:bg-red-500/15 dark:text-red-200 dark:hover:bg-[#DC2626] dark:hover:text-white"
                        >
                          <BookOpen size={13} />
                          {itemProfile.planStatus === "completo"
                            ? "Ver plan de estudios (1.° a 4.° año)"
                            : "Ver ficha técnica"}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <p className="result-guidance mt-6 rounded-2xl border border-amber-300/60 bg-amber-50/80 px-4 py-3 text-xs leading-relaxed text-amber-950 dark:border-amber-400/25 dark:bg-amber-500/12 dark:text-amber-200 sm:text-sm">
            {ties.some(Boolean)
              ? "Detectamos un nivel de afinidad compartido: compará la sede de cursado y el plan de estudios de ambas carreras antes de definir tu preinscripción."
              : "Te sugerimos revisar la realidad del cursado y la sede de tus tres primeras opciones antes de preinscribirte del 14 al 29 de diciembre."}
          </p>
        </motion.div>
      </div>

      {/* Tabla comparativa Top 3 */}
      {comparisonRows.length === 3 && (
        <motion.section
          variants={itemVariants}
          className="result-comparison ies-card overflow-hidden rounded-[1.85rem]"
        >
          <div className="border-b border-zinc-200/80 bg-[#FEF2F2]/60 px-6 py-5 dark:border-zinc-800 dark:bg-[#1E181A] sm:px-8">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#FEF2F2] text-[#B91C1C] dark:bg-red-500/15 dark:text-red-300">
                <BarChart3 size={20} />
              </span>
              <div>
                <h2 className="font-display text-xl font-extrabold text-[#111827] dark:text-zinc-100">
                  Compará tus 3 opciones destacadas
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  Síntesis lado a lado de sede, turno, realidad del cursado, espacios curriculares y
                  ámbito laboral.
                </p>
              </div>
            </div>
          </div>

          {/* Vista móvil */}
          <div className="space-y-3 px-5 py-4 md:hidden">
            {comparisonRows.map((row) => {
              const rowMeta = getAreaMeta(row.area);
              const fullProg = PROGRAMS[row.program];
              return (
                <article
                  key={row.program}
                  className="comparison-card ies-surface-subtle rounded-2xl p-4"
                >
                  <div className="flex items-start gap-3">
                    <span className="inline-grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#991B1B] text-xs font-black text-white dark:bg-[#DC2626]">
                      0{row.position}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-base font-extrabold leading-tight text-[#111827] dark:text-zinc-100">
                        {row.program}
                      </h3>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#FEF2F2] px-2.5 py-1 text-xs font-extrabold text-[#991B1B] dark:bg-red-500/20 dark:text-red-200">
                          {row.band}
                        </span>
                        <SedeBadge sede={row.sede} size="xs" />
                        <TurnoBadge turno={row.turno} size="xs" />
                        {row.isTie && (
                          <span className="rounded-full border border-amber-300/70 bg-amber-50 px-2 py-0.5 text-xs font-extrabold text-amber-800 dark:border-amber-400/35 dark:bg-amber-500/15 dark:text-amber-300">
                            Empate
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-600 dark:text-zinc-300">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: rowMeta.color }}
                          />
                          {row.area}
                        </span>
                      </div>
                    </div>
                  </div>
                  <dl className="mt-4 space-y-3 text-sm">
                    <div>
                      <dt className="text-xs font-extrabold uppercase tracking-[0.08em] text-zinc-500 dark:text-zinc-400">
                        Realidad del cursado
                      </dt>
                      <dd className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
                        {row.focus}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-extrabold uppercase tracking-[0.08em] text-zinc-500 dark:text-zinc-400">
                        Plan de estudios
                      </dt>
                      <dd className="mt-1 flex flex-wrap gap-1.5">
                        {row.planStatus === "completo" ? (
                          row.subjects.map((subject) => (
                            <span
                              key={subject}
                              className="rounded-full bg-[#FEF2F2] px-2 py-1 text-xs font-bold text-[#991B1B] dark:bg-red-500/15 dark:text-red-200"
                            >
                              {subject}
                            </span>
                          ))
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-bold text-[#92400E] dark:bg-amber-500/15 dark:text-amber-200">
                            <FileClock size={12} /> Plan en carga según Diseño Curricular vigente
                          </span>
                        )}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-extrabold uppercase tracking-[0.08em] text-zinc-500 dark:text-zinc-400">
                        Ámbito laboral
                      </dt>
                      <dd className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
                        {row.field}
                        {row.occupationalNote && (
                          <p className="mt-1.5 text-[11px] font-semibold leading-snug text-[#B45309] dark:text-amber-300">
                            {row.occupationalNote}
                          </p>
                        )}
                      </dd>
                    </div>
                  </dl>
                  {fullProg && (
                    <div className="mt-4 border-t border-zinc-200/75 pt-3 dark:border-zinc-800">
                      <button
                        type="button"
                        onClick={() => setModalProgram(fullProg)}
                        className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#FEF2F2] px-3 py-1.5 text-xs font-extrabold text-[#991B1B] dark:bg-red-500/15 dark:text-red-200"
                      >
                        <BookOpen size={14} /> Ver ficha completa
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          {/* Vista escritorio / impresión */}
          <div className="hidden px-6 pb-6 pt-3 md:block sm:px-8">
            <table className="w-full table-fixed border-separate border-spacing-0 text-left">
              <caption className="sr-only">
                Comparación de las tres carreras del IES N.° 3 con mayor afinidad según tus
                respuestas.
              </caption>
              <colgroup>
                <col className="w-[7%]" />
                <col className="w-[26%]" />
                <col className="w-[29%]" />
                <col className="w-[23%]" />
                <col className="w-[15%]" />
              </colgroup>
              <thead>
                <tr className="text-xs font-extrabold uppercase tracking-[0.08em] text-zinc-500 dark:text-zinc-400">
                  <th scope="col" className="border-b border-zinc-200/80 px-2.5 py-3 dark:border-zinc-800">
                    #
                  </th>
                  <th scope="col" className="border-b border-zinc-200/80 px-2.5 py-3 dark:border-zinc-800">
                    Carrera, sede y turno
                  </th>
                  <th scope="col" className="border-b border-zinc-200/80 px-2.5 py-3 dark:border-zinc-800">
                    Realidad del cursado y plan
                  </th>
                  <th scope="col" className="border-b border-zinc-200/80 px-2.5 py-3 dark:border-zinc-800">
                    Ámbito laboral
                  </th>
                  <th scope="col" className="border-b border-zinc-200/80 px-2.5 py-3 dark:border-zinc-800">
                    Detalle
                  </th>
                </tr>
              </thead>
              <tbody>
                {comparisonRows.map((row) => {
                  const rowMeta = getAreaMeta(row.area);
                  const fullProg = PROGRAMS[row.program];
                  return (
                    <tr
                      key={row.program}
                      className="comparison-row align-top text-xs text-zinc-600 even:bg-zinc-50/70 dark:text-zinc-300 dark:even:bg-[#1B1F27]/70"
                    >
                      <td className="border-b border-zinc-200/70 px-2.5 py-4 dark:border-zinc-800">
                        <span className="inline-grid h-8 w-8 place-items-center rounded-full bg-[#991B1B] text-xs font-black text-white dark:bg-[#DC2626]">
                          0{row.position}
                        </span>
                      </td>
                      <th
                        scope="row"
                        className="border-b border-zinc-200/70 px-2.5 py-4 font-bold text-[#111827] dark:border-zinc-800 dark:text-zinc-100"
                      >
                        <span className="block text-sm leading-snug">{row.program}</span>
                        <span className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                          <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: rowMeta.color }}
                          />
                          {row.area} · {row.resolution}
                        </span>
                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex rounded-full bg-[#FEF2F2] px-2.5 py-0.5 text-[11px] font-extrabold text-[#991B1B] dark:bg-red-500/20 dark:text-red-200">
                            {row.band}
                          </span>
                          <SedeBadge sede={row.sede} size="xs" />
                          <TurnoBadge turno={row.turno} size="xs" />
                          {row.isTie && (
                            <span className="inline-flex rounded-full border border-amber-300/70 bg-amber-50 px-2 py-0.5 text-[11px] font-extrabold text-amber-800 dark:border-amber-400/35 dark:bg-amber-500/15 dark:text-amber-300">
                              Empate
                            </span>
                          )}
                        </div>
                      </th>
                      <td className="border-b border-zinc-200/70 px-2.5 py-4 leading-relaxed dark:border-zinc-800">
                        <p className="break-words">{row.focus}</p>
                        <div className="mt-2 flex flex-wrap gap-1">
                          {row.planStatus === "completo" ? (
                            row.subjects.map((subject) => (
                              <span
                                key={subject}
                                className="rounded-lg bg-[#FEF2F2] px-2 py-0.5 text-[11px] font-bold text-[#991B1B] dark:bg-red-500/15 dark:text-red-200"
                              >
                                {subject}
                              </span>
                            ))
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-[#92400E] dark:bg-amber-500/15 dark:text-amber-200">
                              <FileClock size={11} /> Plan en carga oficial
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="border-b border-zinc-200/70 px-2.5 py-4 leading-relaxed dark:border-zinc-800">
                        <p className="break-words">{row.field}</p>
                        {row.occupationalNote && (
                          <p className="mt-1.5 text-[11px] font-semibold leading-snug text-[#B45309] dark:text-amber-300">
                            {row.occupationalNote}
                          </p>
                        )}
                      </td>
                      <td className="border-b border-zinc-200/70 px-2.5 py-4 dark:border-zinc-800">
                        {fullProg && (
                          <button
                            type="button"
                            onClick={() => setModalProgram(fullProg)}
                            className="inline-flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#FEF2F2] px-3 py-1.5 text-[11px] font-extrabold text-[#991B1B] transition hover:bg-[#991B1B] hover:text-white dark:bg-red-500/15 dark:text-red-200 dark:hover:bg-[#DC2626] dark:hover:text-white"
                          >
                            <BookOpen size={13} />
                            Ver ficha
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </motion.section>
      )}

      {/* Acciones Finales */}
      <motion.section variants={itemVariants} className="ies-card rounded-[1.85rem] p-6 sm:p-8">
        <h2 className="font-display text-lg font-black text-[#111827] dark:text-zinc-100 sm:text-xl">
          Descargá tu informe personalizado y compartí tu resultado
        </h2>
        <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400 sm:text-sm">
          Guardá el PDF con tus 3 afinidades, sedes y plan de estudios, o descargá tu tarjeta PNG
          para compartir.
        </p>

        <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
          <motion.button
            type="button"
            whileHover={prefersReducedMotion ? undefined : { y: -1 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
            onClick={handlePdf}
            disabled={isGeneratingPdf}
            className="ies-btn-primary flex min-h-[52px] items-center justify-center gap-2.5 rounded-xl px-5 py-3.5 font-display text-xs font-extrabold disabled:opacity-60 sm:text-sm"
          >
            <FileText size={18} />
            {isGeneratingPdf
              ? "Generando tu informe…"
              : "Descargar mi informe vocacional personalizado (PDF)"}
          </motion.button>

          <motion.button
            type="button"
            whileHover={prefersReducedMotion ? undefined : { y: -1 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
            onClick={downloadShareImage}
            disabled={isGeneratingImage}
            className="flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#B45309] to-[#D97706] px-5 py-3.5 font-display text-xs font-extrabold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_8px_20px_-6px_rgba(180,83,9,0.42)] transition hover:brightness-105 disabled:opacity-60 sm:text-sm"
          >
            <Download size={18} />
            {isGeneratingImage ? "Creando tarjeta…" : "Descargar tarjeta para redes (PNG)"}
          </motion.button>

          <button
            type="button"
            onClick={() => setModalProgram(profile)}
            className="flex min-h-[50px] items-center justify-center gap-2 rounded-xl border border-[#B91C1C]/25 bg-[#FEF2F2] px-5 py-3 text-center font-display text-xs font-extrabold text-[#991B1B] transition hover:border-[#B91C1C]/50 hover:bg-[#FEE2E2] active:scale-[0.985] dark:border-red-400/25 dark:bg-red-500/15 dark:text-red-200 dark:hover:border-red-400/50 dark:hover:bg-red-500/25 sm:text-sm"
          >
            <BookOpen size={18} className="shrink-0" />
            <span>Ver ficha académica completa de {profile.shortName}</span>
          </button>

          <a
            href={INSTITUTIONAL_INFO.website}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[50px] items-center justify-center gap-2 rounded-xl border border-zinc-200/90 bg-white px-5 py-3 text-center font-display text-xs font-extrabold text-[#111827] transition hover:border-[#B91C1C]/45 hover:bg-[#FEF2F2] active:scale-[0.985] dark:border-zinc-700/80 dark:bg-[#1F242F] dark:text-zinc-100 dark:hover:border-amber-400/50 dark:hover:bg-[#282E3C] sm:text-sm"
          >
            <ExternalLink size={17} className="shrink-0 text-[#B91C1C] dark:text-amber-300" />
            <span>Visitar sitio web oficial del IES N.° 3</span>
          </a>
        </div>

        {/* QR para celular + Botón reiniciar */}
        <div className="ies-surface-subtle mt-6 flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-xl border border-zinc-200 bg-white p-1.5 shadow-2xs">
              {shareQr ? (
                <img
                  src={shareQr}
                  alt="Código QR para abrir tu resultado en el celular"
                  className="h-full w-full object-contain"
                />
              ) : (
                <QrCode className="text-[#991B1B]" size={32} />
              )}
            </div>
            <div>
              <p className="font-display text-sm font-extrabold text-[#111827] dark:text-zinc-100">
                Llevá tu tarjeta digital al celular
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
                Escaneá el QR para abrir tu resultado compartible en tu teléfono.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl border border-zinc-200/90 bg-white px-4 py-2.5 font-display text-xs font-extrabold text-[#111827] shadow-2xs transition hover:border-[#B91C1C]/50 hover:bg-[#FEF2F2] dark:border-zinc-700/80 dark:bg-[#171A21] dark:text-zinc-100 dark:hover:border-red-400/50 dark:hover:bg-[#232732] sm:text-sm"
          >
            <RefreshCw size={16} /> Realizar otra consulta
          </button>
        </div>
      </motion.section>

      <motion.div variants={itemVariants}>
        <InstitutionalContactBanner onOpenMayores25={onOpenMayores25} />
      </motion.div>

      <div className="pointer-events-none fixed left-[-10000px] top-0">
        <SocialResultCard
          ref={shareCardRef}
          programName={result.winner.program}
          profile={profile}
          name={name}
          affinityBand={getAffinityBand(result.winner.score)}
          isTie={isWinnerTie}
        />
      </div>

      <ProgramDetailModal program={modalProgram} onClose={() => setModalProgram(null)} />
    </motion.div>
  );
}

const SocialResultCard = React.forwardRef<
  HTMLDivElement,
  {
    programName: string;
    profile: ProgramProfile;
    name?: string;
    affinityBand?: string;
    isTie?: boolean;
  }
>(({ programName, profile, name, affinityBand = "Afinidad Alta", isTie = false }, ref) => {
  const meta = getAreaMeta(profile.area);
  const isLongName = programName.length > 65;

  return (
    <div
      ref={ref}
      className="relative flex h-[1350px] w-[1080px] flex-col overflow-hidden bg-[#5c0d12] p-20 text-white"
      style={{ fontFamily: "DM Sans, sans-serif" }}
    >
      <div className="absolute inset-x-0 top-0 h-4 bg-gradient-to-r from-[#b45309] via-[#fbbf24] to-[#b45309]" />
      <div className="absolute -right-44 -top-28 h-[600px] w-[600px] rounded-full bg-[#991b1b]/55" />
      <div className="absolute -bottom-40 -left-24 h-[540px] w-[540px] rounded-full bg-[#d97706]/20" />
      <div className="relative flex items-center gap-6">
        <div className="flex h-28 w-24 shrink-0 items-center justify-center rounded-[1.5rem] border-4 border-[#fbbf24]/80 bg-white/95 p-2.5 shadow-lg">
          <img
            src={INSTITUTIONAL_INFO.logoUrl}
            alt=""
            className="h-full w-full object-contain"
          />
        </div>
        <div>
          <p className="text-2xl font-extrabold tracking-[0.14em] text-[#fde68a]">
            IES N.° 3 · ESCUELA NORMAL JUAN IGNACIO GORRITI
          </p>
          <p className="mt-1 text-3xl font-bold text-white">
            Oferta Académica 2027 · Sede Central y Unidad de Extensión Susques
          </p>
        </div>
      </div>
      <div className="relative my-auto">
        <p className="text-3xl font-extrabold tracking-[0.15em] text-[#fde68a]">
          MI RESULTADO VOCACIONAL
        </p>
        <p className="mt-7 text-4xl font-bold text-[#fee2e2]">
          {name ? `${name}, tu afinidad principal es` : "Tu afinidad principal es"}
        </p>
        <h1
          className={`mt-7 font-black tracking-[-0.04em] ${
            isLongName ? "text-[46px] leading-[1.08]" : "text-6xl leading-[1.02]"
          }`}
        >
          {programName}
        </h1>
        <div className="mt-9 flex flex-wrap items-center gap-4">
          <div
            className="inline-flex items-center gap-3 rounded-full px-6 py-3 text-3xl font-extrabold"
            style={{ background: meta.color }}
          >
            <span>{meta.icon}</span>
            {profile.area}
          </div>
          <span className="inline-flex items-center rounded-full bg-white/20 px-6 py-3 text-3xl font-extrabold text-[#fde68a]">
            {affinityBand}
          </span>
          <span className="inline-flex items-center rounded-full border border-[#fbbf24]/50 bg-[#b45309]/40 px-6 py-3 text-3xl font-extrabold text-white">
            {profile.sedeLabel}
          </span>
          {isTie && (
            <span className="inline-flex items-center rounded-full bg-[#fde68a] px-6 py-3 text-3xl font-extrabold text-[#5c3e00]">
              Empate en 1.er lugar
            </span>
          )}
        </div>
        <p className="mt-11 text-2xl font-extrabold tracking-[0.08em] text-[#fde68a]">
          PERFIL DE LA CARRERA
        </p>
        <p className="mt-4 max-w-[900px] text-3xl leading-relaxed text-[#fee2e2]">
          {buildSocialCardSummary(profile.graduateRole)}
        </p>
      </div>
      <div className="relative border-t border-amber-200/30 pt-8">
        <p className="text-2xl font-bold text-[#fde68a]">
          {INSTITUTIONAL_INFO.direccion} · Extensión Susques · Tel. {INSTITUTIONAL_INFO.telefono}
        </p>
        <p className="mt-2 text-xl text-[#fee2e2]">
          {INSTITUTIONAL_INFO.preinscripcion.titulo}: {INSTITUTIONAL_INFO.preinscripcion.periodo} ·
          Vía Plataforma Nexo · {INSTITUTIONAL_INFO.websiteLabel}
        </p>
      </div>
    </div>
  );
});
SocialResultCard.displayName = "SocialResultCard";

function SharedResultLanding({
  programName,
  profile,
}: {
  programName: string;
  profile: ProgramProfile;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);

  const downloadCard = async () => {
    if (!cardRef.current) return;
    setDownloading(true);
    try {
      await downloadSocialCardPng(cardRef.current, programName);
      toast.success("La tarjeta se descargó correctamente.");
    } catch {
      toast.error("No se pudo descargar la tarjeta. Intentá nuevamente.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="ies-canvas flex min-h-screen flex-col">
      <div className="mx-auto flex w-full max-w-md items-center justify-between px-4 pt-6">
        <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#991B1B] dark:text-amber-300">
          Resultado Vocacional · IES N.° 3 (2027)
        </p>
        <ThemeToggle />
      </div>
      <main className="flex-1 px-4 pb-8 pt-4 sm:pb-12">
        <div className="mx-auto max-w-md">
          <div className="mx-auto h-[446px] w-full max-w-[400px] overflow-hidden rounded-[2rem] shadow-[0_22px_54px_-14px_rgba(92,13,18,0.34)] dark:shadow-[0_24px_60px_-14px_rgba(0,0,0,0.75)] sm:h-[500px]">
            <div className="h-[1350px] w-[1080px] origin-top-left scale-[.33] sm:scale-[.37]">
              <SocialResultCard
                ref={cardRef}
                programName={programName}
                profile={profile}
                affinityBand="Afinidad Alta"
              />
            </div>
          </div>
          <button
            type="button"
            onClick={downloadCard}
            disabled={downloading}
            className="ies-btn-primary mt-6 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 font-display text-base font-extrabold disabled:opacity-60"
          >
            <Download size={20} /> {downloading ? "Creando tarjeta…" : "Descargar mi tarjeta"}
          </button>
          <a
            href={INSTITUTIONAL_INFO.website}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#B45309] to-[#D97706] px-5 py-3.5 font-display text-sm font-extrabold text-white shadow-xs transition hover:brightness-105"
          >
            <ExternalLink size={17} /> Sitio web oficial del IES N.° 3
          </a>
          <a
            href="/"
            className="mt-3 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-zinc-200/90 bg-white px-5 py-3.5 font-display text-sm font-extrabold text-[#991B1B] transition hover:border-[#B91C1C]/40 hover:bg-[#FEF2F2] dark:border-zinc-700/80 dark:bg-[#171A21] dark:text-red-200 dark:hover:border-red-400/50 dark:hover:bg-[#232732]"
          >
            Hacer el test vocacional 2027
          </a>
        </div>
      </main>
      <InstitutionalFooter />
    </div>
  );
}
