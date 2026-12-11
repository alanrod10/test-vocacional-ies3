import {
  PROGRAM_BY_NAME,
  PROGRAM_NAMES,
  PROGRAMS,
  QUESTIONS,
  scoreSelections,
} from "../shared/vocational";

export interface SimulationResult {
  totalSimulations: number;
  expectedPercentage: number;
  exactTiesCount: number;
  exactTiesPercentage: number;
  programs: {
    id: string;
    name: string;
    shortName: string;
    area: string;
    sede: string;
    top1Count: number;
    top1Percentage: number;
    top1Ratio: number;
    top3Count: number;
    top3Percentage: number;
  }[];
}

/**
 * Simulación de Monte Carlo uniforme sobre el Motor Psicométrico v3 del IES N.° 3
 * (15 situaciones concretas · 4 niveles graduados · 5 carreras oficiales Ciclo 2027).
 */
export function runEngineSimulation(iterations = 10000, seed?: number): SimulationResult {
  let currentSeed = seed ?? Date.now();
  function random(): number {
    currentSeed = (currentSeed * 1664525 + 1013904223) % 4294967296;
    return currentSeed / 4294967296;
  }

  const totalPrograms = PROGRAM_NAMES.length; // 5 carreras activas IES N.° 3
  const expectedPercentage = 100 / totalPrograms;

  const top1Counts: Record<string, number> = Object.fromEntries(
    PROGRAM_NAMES.map((name) => [name, 0])
  );
  const top3Counts: Record<string, number> = Object.fromEntries(
    PROGRAM_NAMES.map((name) => [name, 0])
  );
  let exactTies = 0;

  for (let i = 0; i < iterations; i++) {
    const selections: Record<string, string> = {};

    QUESTIONS.forEach((question) => {
      const chosenIndex = Math.floor(
        (seed !== undefined ? random() : Math.random()) * question.options.length
      );
      selections[question.id] = question.options[chosenIndex].id;
    });

    const ranking = scoreSelections(selections);

    if (ranking.length >= 2 && ranking[0].score === ranking[1].score) {
      exactTies++;
    }

    const winner = ranking[0];
    top1Counts[winner.program] = (top1Counts[winner.program] ?? 0) + 1;

    ranking.slice(0, 3).forEach((item) => {
      top3Counts[item.program] = (top3Counts[item.program] ?? 0) + 1;
    });
  }

  const programs = PROGRAM_NAMES.map((name) => {
    const def = PROGRAM_BY_NAME[name];
    const top1Count = top1Counts[name] ?? 0;
    const top1Pct = (top1Count / iterations) * 100;
    const top3Count = top3Counts[name] ?? 0;
    const top3Pct = (top3Count / iterations) * 100;
    const top1Ratio = top1Pct / expectedPercentage;

    return {
      id: def?.id ?? name,
      name,
      shortName: def?.shortName ?? name,
      area: def?.area ?? PROGRAMS[name]?.area ?? "",
      sede: def?.sede ?? "",
      top1Count,
      top1Percentage: Number(top1Pct.toFixed(2)),
      top1Ratio: Number(top1Ratio.toFixed(2)),
      top3Count,
      top3Percentage: Number(top3Pct.toFixed(2)),
    };
  }).sort((a, b) => b.top1Count - a.top1Count || a.name.localeCompare(b.name));

  return {
    totalSimulations: iterations,
    expectedPercentage: Number(expectedPercentage.toFixed(2)),
    exactTiesCount: exactTies,
    exactTiesPercentage: Number(((exactTies / iterations) * 100).toFixed(2)),
    programs,
  };
}

export function formatSimulationReport(result: SimulationResult): string {
  const lines: string[] = [];
  lines.push("==========================================================================================");
  lines.push("   LABORATORIO DEL MOTOR V3: SIMULACIÓN DE MONTE CARLO (IES N.° 3 · 5 CARRERAS · 15 ÍTEMS)");
  lines.push("==========================================================================================");
  lines.push(`Total de evaluaciones simuladas : ${result.totalSimulations.toLocaleString()}`);
  lines.push(
    `Distribución uniforme teórica  : ${result.expectedPercentage}% por carrera (1/${result.programs.length})`
  );
  lines.push(
    `Empates exactos en 1.er puesto : ${result.exactTiesCount.toLocaleString()} (${result.exactTiesPercentage}%)`
  );
  lines.push("------------------------------------------------------------------------------------------");
  lines.push(
    "| #  | Carrera (IES N.° 3)                | Tipo                | Top 1 (%) | Ratio | Top 3 (%) |"
  );
  lines.push(
    "|----+------------------------------------+---------------------+-----------+-------+-----------|"
  );

  result.programs.forEach((prog, index) => {
    const rank = String(index + 1).padStart(2, " ");
    const name = prog.shortName.padEnd(34, " ");
    const area = prog.area.padEnd(19, " ");
    const top1 = `${prog.top1Percentage.toFixed(2)}%`.padStart(9, " ");
    const ratio = `${prog.top1Ratio.toFixed(2)}x`.padStart(5, " ");
    const top3 = `${prog.top3Percentage.toFixed(2)}%`.padStart(9, " ");
    lines.push(`| ${rank} | ${name} | ${area} | ${top1} | ${ratio} | ${top3} |`);
  });

  lines.push("==========================================================================================");
  return lines.join("\n");
}

if (process.argv[1]?.includes("simulateEngine")) {
  const iterationsArg = process.argv[2] ? Number(process.argv[2]) : 10000;
  const iterations = Number.isInteger(iterationsArg) && iterationsArg > 0 ? iterationsArg : 10000;
  console.log(`Iniciando simulación de Monte Carlo con N = ${iterations}...`);
  const start = Date.now();
  const result = runEngineSimulation(iterations, 12345);
  const elapsed = Date.now() - start;
  console.log(formatSimulationReport(result));
  console.log(`Tiempo de ejecución: ${elapsed} ms\n`);
}
