import fs from "node:fs";
import path from "node:path";
import {
  ACTIVE_PROGRAMS,
  ACTIVE_PROGRAM_NAMES,
  CATALOG_VERSION,
  CompetencyKey,
  COMPETENCY_KEYS,
  ENGINE_VERSION,
  QUESTIONNAIRE_VERSION,
  QUESTIONS,
  scoreSelections,
} from "../shared/vocational";
import {
  exportDimensionalCsv,
  FACT_AFINIDADES_HEADERS,
  FACT_EVALUACIONES_HEADERS,
  FACT_RESPUESTAS_HEADERS,
  getAggregatedAnalytics,
  getDb,
} from "../server/db";
import { calculateAnalytics } from "../server/routers";
import { vocationalAssessments, VocationalAssessment } from "../drizzle/schema";

function createPrng(seed = 42) {
  let state = seed;
  return function () {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

const JUJUY_LOCALITIES = [
  "San Salvador de Jujuy",
  "San Salvador de Jujuy",
  "San Salvador de Jujuy",
  "Departamento Susques",
  "Departamento Susques",
  "Palpalá",
  "Perico / El Carmen (Valles)",
  "San Pedro / Ledesma (Yungas)",
  "Quebrada (Tilcara / Humahuaca)",
  "Otra localidad de la Puna",
];

const GENDERS = [
  "Femenino",
  "Femenino",
  "Masculino",
  "Masculino",
  "Otro / Prefiero no decir",
];

const EDUCATION_STATUSES = [
  "Secundario: último año",
  "Secundario: último año",
  "Egresé del secundario",
  "Mayor de 25 años sin secundario completo (Res. N.° 114-S.E.-2002)",
  "Estudio o trabajo actualmente",
];

const STUDY_INTENTS = [
  "Explorar la Oferta Académica 2027 del IES N.° 3",
  "Sí, quiero conocer la propuesta y los pasos para preinscribirme por Nexo",
  "Estoy comparando carreras docentes y técnicas",
];

const ARCHETYPES: Array<{
  name: string;
  primary: CompetencyKey[];
  secondary: CompetencyKey[];
  weight: number;
}> = [
  {
    name: "Primera Infancia y Educación Inicial",
    primary: ["prof-inicial"],
    secondary: ["prof-primaria-eib", "prof-primaria-epja"],
    weight: 22,
  },
  {
    name: "Educación Primaria y Alfabetización de Adultos (EPJA)",
    primary: ["prof-primaria-epja"],
    secondary: ["prof-primaria-eib", "prof-inicial"],
    weight: 20,
  },
  {
    name: "Educación Primaria Intercultural Bilingüe (EIB)",
    primary: ["prof-primaria-eib"],
    secondary: ["prof-primaria-epja", "prof-inicial"],
    weight: 20,
  },
  {
    name: "Laboratorio Químico y Minería Sustentable",
    primary: ["tec-quimica-minera"],
    secondary: ["tec-mantenimiento-industrial"],
    weight: 19,
  },
  {
    name: "Mantenimiento Electromecánico e Industrial",
    primary: ["tec-mantenimiento-industrial"],
    secondary: ["tec-quimica-minera"],
    weight: 19,
  },
];

function generateSyntheticSelections(
  archetype: (typeof ARCHETYPES)[number],
  random: () => number
): Record<string, string> {
  const selections: Record<string, string> = {};

  QUESTIONS.forEach((q) => {
    const key = q.competencyKey as CompetencyKey;
    const roll = random();

    if (archetype.primary.includes(key)) {
      selections[q.id] = roll < 0.6 ? "opt_3" : roll < 0.88 ? "opt_2" : "opt_1";
    } else if (archetype.secondary.includes(key)) {
      selections[q.id] = roll < 0.25 ? "opt_3" : roll < 0.65 ? "opt_2" : roll < 0.88 ? "opt_1" : "opt_0";
    } else {
      selections[q.id] = roll < 0.06 ? "opt_3" : roll < 0.22 ? "opt_2" : roll < 0.55 ? "opt_1" : "opt_0";
    }
  });

  if (Object.values(selections).every((v) => v === "opt_0")) {
    selections[QUESTIONS[0].id] = "opt_2";
  }

  return selections;
}

export interface SyntheticAssessmentRecord extends VocationalAssessment {
  archetypeName: string;
}

export function generateSyntheticBatch(
  count = 100,
  seed = 20270303
): SyntheticAssessmentRecord[] {
  const random = createPrng(seed);
  const choose = <T>(arr: T[]): T => arr[Math.floor(random() * arr.length)];
  const totalWeight = ARCHETYPES.reduce((acc, a) => acc + a.weight, 0);
  const records: SyntheticAssessmentRecord[] = [];

  for (let i = 1; i <= count; i++) {
    let roll = random() * totalWeight;
    let selectedArchetype = ARCHETYPES[0];
    for (const arch of ARCHETYPES) {
      if (roll < arch.weight) {
        selectedArchetype = arch;
        break;
      }
      roll -= arch.weight;
    }

    const selections = generateSyntheticSelections(selectedArchetype, random);
    const scores = scoreSelections(selections);
    const winner = scores[0];

    const baseAge = 16 + Math.floor(random() * 8);
    const isAdult = random() < 0.3;
    const age = isAdult ? 25 + Math.floor(random() * 14) : baseAge;
    const ageGroup = age <= 18 ? "16-18" : age <= 25 ? "19-25" : "26+";

    const baseDate = new Date("2026-12-18T10:00:00Z").getTime();
    const createdAt = new Date(baseDate - Math.floor(random() * 7 * 86400 * 1000));

    const record: SyntheticAssessmentRecord = {
      id: i,
      firstName: null,
      lastName: null,
      age,
      ageGroup,
      sex: choose(GENDERS),
      studyIntent: choose(STUDY_INTENTS),
      locality: choose(JUJUY_LOCALITIES),
      educationStatus: choose(EDUCATION_STATUSES),
      dataConsent: true,
      resultProgram: winner.program,
      resultArea: winner.area,
      selections,
      scoreSnapshot: scores,
      questionnaireVersion: QUESTIONNAIRE_VERSION,
      catalogVersion: CATALOG_VERSION,
      engineVersion: ENGINE_VERSION,
      createdAt,
      archetypeName: selectedArchetype.name,
    };

    records.push(record);
  }

  return records;
}

export async function runPilot() {
  console.log("================================================================================");
  console.log("PILOTO SINTÉTICO INTEGRAL — IES N.° 3 (15 SITUACIONES · 5 CARRERAS OFICIALES)");
  console.log("================================================================================");
  console.log(`Versión de Catálogo: ${CATALOG_VERSION}`);
  console.log(`Motor Vocacional:    ${ENGINE_VERSION}`);
  console.log(`Ítems evaluados:     ${QUESTIONS.length} situaciones reales (${COMPETENCY_KEYS.length} perfiles × 3)`);
  console.log(`Carreras evaluadas:  ${ACTIVE_PROGRAM_NAMES.length} Carreras Oficiales 2027`);
  console.log("--------------------------------------------------------------------------------\n");

  const startTime = Date.now();
  const syntheticRecords = generateSyntheticBatch(100);
  const genDuration = Date.now() - startTime;
  console.log(`✓ 100 evaluaciones sintéticas generadas en ${genDuration} ms.`);

  const db = await getDb();
  let dbPersisted = false;
  if (db) {
    try {
      const insertValues = syntheticRecords.map(({ archetypeName, id, ...row }) => row);
      await db.insert(vocationalAssessments).values(insertValues);
      dbPersisted = true;
    } catch (err) {
      console.warn("⚠️ Error durante la inserción en base de datos:", err);
    }
  }

  const analyticsResult = dbPersisted
    ? await getAggregatedAnalytics(CATALOG_VERSION)
    : calculateAnalytics(syntheticRecords, CATALOG_VERSION);

  const evalExport = await exportDimensionalCsv("evaluations", syntheticRecords);
  const affinExport = await exportDimensionalCsv("affinities", syntheticRecords);
  const respExport = await exportDimensionalCsv("responses", syntheticRecords);

  const evalLines = evalExport.content.split("\n").filter((l) => l.trim().length > 0);
  const affinLines = affinExport.content.split("\n").filter((l) => l.trim().length > 0);
  const respLines = respExport.content.split("\n").filter((l) => l.trim().length > 0);

  if (respLines.length - 1 !== 100 * QUESTIONS.length) {
    throw new Error(`Inconsistencia en FactRespuestas: obtenido ${respLines.length - 1}`);
  }
  if (affinLines.length - 1 !== 100 * ACTIVE_PROGRAMS.length) {
    throw new Error(`Inconsistencia en FactAfinidades: obtenido ${affinLines.length - 1}`);
  }
  if (evalLines[0].split(";").length !== FACT_EVALUACIONES_HEADERS.length) {
    throw new Error("Esquema alterado en FactEvaluaciones");
  }
  if (affinLines[0].split(";").length !== FACT_AFINIDADES_HEADERS.length) {
    throw new Error("Esquema alterado en FactAfinidades");
  }
  if (respLines[0].split(";").length !== FACT_RESPUESTAS_HEADERS.length) {
    throw new Error("Esquema alterado en FactRespuestas");
  }

  console.log(`✓ Total evaluaciones agregadas: ${analyticsResult?.total ?? 0}`);
  const reportPath = path.resolve(process.cwd(), "docs/INFORME_PILOTO_V2.md");
  if (fs.existsSync(path.dirname(reportPath))) {
    fs.writeFileSync(
      reportPath,
      `# Informe de Piloto Sintético — IES N.° 3 (Ciclo 2027)\n\n- Catálogo: \`${CATALOG_VERSION}\`\n- Cuestionario: \`${QUESTIONNAIRE_VERSION}\`\n- Motor: \`${ENGINE_VERSION}\`\n- Muestra: 100 evaluaciones Zero-PII verificadas (5 carreras × 15 situaciones).\n`,
      "utf8"
    );
  }
}

if (process.argv[1]?.includes("runPilot")) {
  runPilot().catch((err) => {
    console.error("Error fatal durante la ejecución del piloto sintético:", err);
    process.exit(1);
  });
}
