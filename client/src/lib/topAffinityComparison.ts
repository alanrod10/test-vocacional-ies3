import {
  PROGRAMS,
  type PlanStatus,
  type ProgramCurriculum,
  type ProgramSede,
  type TurnoCursado,
} from "@shared/vocational";
import { detectTies, getAffinityBand, type AffinityBand } from "./affinityBands";

export type TopAffinityInput = { program: string; score: number; area: string };

export type TopAffinityRow = {
  position: number;
  program: string;
  shortName: string;
  score: number;
  band: AffinityBand;
  isTie: boolean;
  area: string;
  sede: ProgramSede;
  sedeLabel: string;
  turno: TurnoCursado;
  resolution: string;
  focus: string;
  subjects: string[];
  planStatus: PlanStatus;
  planPendingMessage?: string;
  field: string;
  occupationalNote?: string;
  duration: string;
  curriculum: ProgramCurriculum;
};

export function buildTopAffinityComparison(topThree: TopAffinityInput[]): TopAffinityRow[] {
  const ties = detectTies(topThree);
  return topThree.flatMap((affinity, index) => {
    const profile = PROGRAMS[affinity.program];
    if (!profile) return [];

    return [
      {
        position: index + 1,
        program: affinity.program,
        shortName: profile.shortName,
        score: affinity.score,
        band: getAffinityBand(affinity.score),
        isTie: ties[index] ?? false,
        area: affinity.area,
        sede: profile.sede,
        sedeLabel: profile.sedeLabel,
        turno: profile.turno,
        resolution: profile.resolution,
        focus: profile.realityCheck || profile.profile,
        subjects: profile.planStatus === "completo" ? profile.subjects.slice(0, 3) : [],
        planStatus: profile.planStatus,
        planPendingMessage: profile.planPendingMessage,
        field: profile.field,
        occupationalNote: profile.occupationalNote,
        duration: profile.duration,
        curriculum: profile.curriculum,
      },
    ];
  });
}
