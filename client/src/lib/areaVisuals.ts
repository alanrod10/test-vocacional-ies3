import { getAreaMeta } from "@shared/vocational";

export type AreaVisualTokens = {
  icon: string;
  /** Primary semantic color from AREA_META (light mode / charts) */
  color: string;
  /** Luminous accent optimized for dark backgrounds */
  darkColor: string;
  /** Tailwind classes for adaptive area pill badges (light + dark WCAG AA) */
  badgeClass: string;
  /** Tailwind classes for subtle top accent strip */
  barGradient: string;
};

const AREA_VISUAL_MAP: Record<string, Omit<AreaVisualTokens, "icon" | "color">> = {
  "Formación Docente": {
    darkColor: "#f87171",
    badgeClass:
      "bg-[#fef2f2] text-[#991b1b] border border-[#b91c1c]/20 dark:bg-[#ef4444]/18 dark:text-[#fca5a5] dark:border-[#f87171]/30",
    barGradient: "from-[#991b1b] via-[#b91c1c] to-[#ef4444]",
  },
  "Formación Técnica": {
    darkColor: "#fbbf24",
    badgeClass:
      "bg-[#fffbeb] text-[#92400e] border border-[#b45309]/25 dark:bg-[#f59e0b]/18 dark:text-[#fde68a] dark:border-[#fbbf24]/30",
    barGradient: "from-[#b45309] via-[#d97706] to-[#fbbf24]",
  },
};

const DEFAULT_VISUAL: Omit<AreaVisualTokens, "icon" | "color"> = {
  darkColor: "#f87171",
  badgeClass:
    "bg-[#fef2f2] text-[#991b1b] border border-[#b91c1c]/20 dark:bg-[#ef4444]/18 dark:text-[#fca5a5] dark:border-[#f87171]/30",
  barGradient: "from-[#991b1b] to-[#dc2626]",
};

export function getAreaVisuals(area: string): AreaVisualTokens {
  const base = getAreaMeta(area);
  const ext = AREA_VISUAL_MAP[area] ?? DEFAULT_VISUAL;
  return {
    icon: base.icon,
    color: base.color,
    ...ext,
  };
}

export function getChartColorForArea(area: string, isDark: boolean): string {
  const visuals = getAreaVisuals(area);
  return isDark ? visuals.darkColor : visuals.color;
}
