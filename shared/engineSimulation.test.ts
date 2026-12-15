import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  ACTIVE_PROGRAMS,
  ACTIVE_PROGRAM_NAMES,
  CATALOG_VERSION,
  COMPETENCY_KEYS,
  ENGINE_VERSION,
  getInterestProfile,
  getMaxWeightAudit,
  hasScorableSignal,
  INSTITUTIONAL_INFO,
  OFFICIAL_AREA_KEYS,
  PROGRAM_BY_ID,
  PROGRAM_CATALOG,
  QUESTIONNAIRE_VERSION,
  QUESTIONS,
  RETIRED_PROGRAMS,
  scoreSelections,
} from "./vocational";
import { formatSimulationReport, runEngineSimulation } from "../scripts/simulateEngine";

describe("Laboratorio Psicométrico — Oferta Académica 2027 IES N.° 3 (Motor v3 · 15 Situaciones · 5 Carreras)", () => {
  describe("1. Integridad del Catálogo Oficial IES N.° 3, Unidades Curriculares y Escudo Oficial", () => {
    it("verifica las 5 carreras activas con plan completo (31/34/34 UC + taller y 24/26 espacios en 3 años), metadatos oficiales y existencia del escudo", () => {
      expect(CATALOG_VERSION).toBe("2027.01-ies3-oferta-5");
      expect(QUESTIONNAIRE_VERSION).toBe("2027.01-ies3-escenarios-15");
      expect(ENGINE_VERSION).toBe("2027.01-ies3-v3-simetrico");

      expect(ACTIVE_PROGRAMS).toHaveLength(5);
      expect(ACTIVE_PROGRAM_NAMES).toHaveLength(5);
      expect(RETIRED_PROGRAMS).toHaveLength(0);
      expect(PROGRAM_CATALOG).toHaveLength(5);
      expect(OFFICIAL_AREA_KEYS).toEqual(["Formación Docente", "Formación Técnica"]);

      // Verificar escudo oficial físico
      const shieldFile = path.resolve(
        process.cwd(),
        "client/public",
        INSTITUTIONAL_INFO.logoUrl.replace(/^\//, "")
      );
      expect(fs.existsSync(shieldFile)).toBe(true);
      expect(fs.statSync(shieldFile).size).toBeGreaterThan(10_000);

      // Verificar cantidades exactas de unidades/espacios curriculares en las 5 carreras
      const inicial = PROGRAM_BY_ID["prof-inicial"];
      const epja = PROGRAM_BY_ID["prof-primaria-epja"];
      const eib = PROGRAM_BY_ID["prof-primaria-eib"];
      const quimica = PROGRAM_BY_ID["tec-quimica-minera"];
      const mant = PROGRAM_BY_ID["tec-mantenimiento-industrial"];

      const countUnits = (p: typeof inicial) =>
        p.curriculum.year1.length +
        p.curriculum.year2.length +
        p.curriculum.year3.length +
        p.curriculum.year4.length;

      expect(inicial.planStatus).toBe("completo");
      expect(countUnits(inicial)).toBe(31);
      expect(inicial.curriculum.year1).toHaveLength(8);
      expect(inicial.curriculum.year2).toHaveLength(8);
      expect(inicial.curriculum.year3).toHaveLength(9);
      expect(inicial.curriculum.year4).toHaveLength(6);
      expect(inicial.curriculum.residencyWorkshop?.name).toBe("Sistematización de Experiencias");
      expect(inicial.resolution).toBe("Res. N.° 13928-E/19");

      expect(epja.planStatus).toBe("completo");
      expect(countUnits(epja)).toBe(34);
      expect(epja.curriculum.year1).toHaveLength(9);
      expect(epja.curriculum.year2).toHaveLength(9);
      expect(epja.curriculum.year3).toHaveLength(9);
      expect(epja.curriculum.year4).toHaveLength(7);
      expect(epja.curriculum.residencyWorkshop?.name).toBe("Sistematización de Experiencias");
      expect(epja.resolution).toBe("Res. N.° 13968-E/19");

      expect(eib.planStatus).toBe("completo");
      expect(countUnits(eib)).toBe(34);
      expect(eib.curriculum.year1).toHaveLength(9);
      expect(eib.curriculum.year2).toHaveLength(9);
      expect(eib.curriculum.year3).toHaveLength(9);
      expect(eib.curriculum.year4).toHaveLength(7);
      expect(eib.curriculum.residencyWorkshop?.name).toBe("Sistematización de Experiencias");
      expect(eib.resolution).toBe("Res. N.° 13933-E/19");

      expect(quimica.planStatus).toBe("completo");
      expect(countUnits(quimica)).toBe(24);
      expect(quimica.curriculum.year1).toHaveLength(7);
      expect(quimica.curriculum.year2).toHaveLength(10);
      expect(quimica.curriculum.year3).toHaveLength(7);
      expect(quimica.curriculum.year4).toHaveLength(0);
      expect(quimica.curriculum.residencyWorkshop).toBeUndefined();
      expect(quimica.subjects.length).toBeGreaterThanOrEqual(4);
      expect(quimica.resolution).toBe("Res. N.° 7557-E/25");

      expect(mant.planStatus).toBe("completo");
      expect(countUnits(mant)).toBe(26);
      expect(mant.curriculum.year1).toHaveLength(8);
      expect(mant.curriculum.year2).toHaveLength(9);
      expect(mant.curriculum.year3).toHaveLength(9);
      expect(mant.curriculum.year4).toHaveLength(0);
      expect(mant.curriculum.residencyWorkshop).toBeUndefined();
      expect(mant.subjects.length).toBeGreaterThanOrEqual(4);
      expect(mant.resolution).toBe("Res. N.° 7556-E/25");

      // Auditoría de limpieza curricular: ausencia total de materias inexistentes y resolución derogada
      const serializedCatalog = JSON.stringify(PROGRAM_CATALOG);
      expect(serializedCatalog).not.toContain("Análisis de las Instituciones Educativas");
      expect(serializedCatalog).not.toContain("Ciencias Naturales y su Didáctica I");
      expect(serializedCatalog).not.toContain("4658-E-17");

      for (const program of ACTIVE_PROGRAMS) {
        expect(OFFICIAL_AREA_KEYS).toContain(program.area);
        expect(program.planStatus).toBe("completo");
        expect(program.modality).toBe("Presencial");
        expect(program.officialTitle).toBeTruthy();
        expect(program.workload.label).toBeTruthy();
        expect(program.formationFields).toHaveLength(4);
        expect(program.sede).toBeTruthy();
        expect(program.sedeLabel).toBeTruthy();
        expect(program.resolution).toMatch(/^Res\. N\.° /);
        expect(program.legalFootnote).toContain(program.resolution);
      }
    });
  });

  describe("2. Estructura del Instrumento v3 (15 Situaciones Concretas) y Simetría Exacta de Pesos", () => {
    it("verifica 15 situaciones intercaladas en 3 rondas de 5 y matriz estrictamente simétrica (12 puntos máximos por carrera)", () => {
      expect(QUESTIONS).toHaveLength(15);

      const round1 = QUESTIONS.slice(0, 5);
      const round2 = QUESTIONS.slice(5, 10);
      const round3 = QUESTIONS.slice(10, 15);

      expect(new Set(round1.map((q) => q.competencyKey)).size).toBe(5);
      expect(new Set(round2.map((q) => q.competencyKey)).size).toBe(5);
      expect(new Set(round3.map((q) => q.competencyKey)).size).toBe(5);
      expect(round1.every((q) => q.itemRole === "practice")).toBe(true);
      expect(round2.every((q) => q.itemRole === "context")).toBe(true);
      expect(round3.every((q) => q.itemRole === "foundation")).toBe(true);

      // Distancia fija = 5 ítems entre escenarios de una misma carrera
      COMPETENCY_KEYS.forEach((key) => {
        const indices = QUESTIONS.map((q, idx) => (q.competencyKey === key ? idx : -1)).filter(
          (idx) => idx >= 0
        );
        expect(indices).toHaveLength(3);
        expect(indices[1] - indices[0]).toBe(5);
        expect(indices[2] - indices[1]).toBe(5);
      });

      // Auditoría matemática exacta de la matriz de pesos
      const audit = getMaxWeightAudit();
      for (const key of COMPETENCY_KEYS) {
        expect(audit[key].primaryCount).toBe(3);
        expect(audit[key].secondaryCount).toBe(3);
        expect(audit[key].maxRawWeight).toBe(12);
        expect(audit[key].maxWeightedSum).toBe(12);
      }

      expect(QUESTIONS.map((q) => q.id)).toEqual([
        "q_ini_1",
        "q_qui_1",
        "q_epj_1",
        "q_man_1",
        "q_eib_1",
        "q_ini_2",
        "q_qui_2",
        "q_epj_2",
        "q_man_2",
        "q_eib_2",
        "q_ini_3",
        "q_qui_3",
        "q_epj_3",
        "q_man_3",
        "q_eib_3",
      ]);

      QUESTIONS.forEach((q, idx) => {
        expect(q.numericId).toBe(idx + 1);
        expect(q.prompt.trim().length).toBeGreaterThan(80);
        expect(q.prompt).not.toMatch(/[«»]/);
        expect(q.competencyKey).not.toBe(q.secondaryCompetencyKey);
        expect(q.options).toHaveLength(4);
        expect(q.options.map((o) => o.id)).toEqual(["opt_0", "opt_1", "opt_2", "opt_3"]);
        expect(q.options[0].neutral).toBe(true);
      });
    });

    it("detecta cero señal cuando se responde opt_0 ('No es para mí') en las 15 situaciones y atenúa respuestas planas opt_1", () => {
      const allZero = QUESTIONS.map(() => 0);
      expect(hasScorableSignal(allZero)).toBe(false);
      expect(Object.values(getInterestProfile(allZero)).every((val) => val === 0)).toBe(true);
      expect(scoreSelections(allZero).every((r) => r.score === 0)).toBe(true);

      const allLow: Record<string, string> = {};
      QUESTIONS.forEach((q) => {
        allLow[q.id] = "opt_1";
      });
      expect(hasScorableSignal(allLow)).toBe(true);
      const lowRanking = scoreSelections(allLow);
      // Respuestas planas en "Me interesa poco" deben quedar en banda Baja (< 45) y nunca inflarse a Alta (>= 70)
      expect(lowRanking[0].score).toBeLessThan(45);
    });
  });

  describe("3. Recuperación Exacta 5/5 de Arquetipos Ideales y Sensibilidad Local", () => {
    it("recupera 5/5 carreras activas en el 1.er puesto cuando el perfil ideal marca sus 3 situaciones en opt_3", () => {
      for (const program of ACTIVE_PROGRAMS) {
        const cleanArchetype: Record<string, string> = {};
        const noisyArchetype: Record<string, string> = {};

        QUESTIONS.forEach((q) => {
          const isTarget = q.competencyKey === program.competencyKey;
          cleanArchetype[q.id] = isTarget ? "opt_3" : "opt_0";
          noisyArchetype[q.id] = isTarget ? "opt_3" : "opt_1";
        });

        const cleanRanking = scoreSelections(cleanArchetype);
        expect(cleanRanking[0].id).toBe(program.id);
        expect(cleanRanking[0].program).toBe(program.name);
        expect(cleanRanking[0].score).toBeGreaterThanOrEqual(95);
        expect(cleanRanking[0].score).toBeGreaterThan(cleanRanking[1].score);

        const noisyRanking = scoreSelections(noisyArchetype);
        expect(noisyRanking[0].id).toBe(program.id);
        expect(noisyRanking[0].program).toBe(program.name);
        expect(noisyRanking[0].score).toBeGreaterThanOrEqual(75);
        expect(noisyRanking[0].score).toBeGreaterThan(noisyRanking[1].score);
      }
    });

    it("modificar una sola respuesta eleva de forma suave y monótona la carrera asociada sin saltos erráticos", () => {
      const base: Record<string, string> = {};
      QUESTIONS.forEach((q) => {
        base[q.id] = q.competencyKey === "prof-inicial" ? "opt_3" : "opt_1";
      });
      const modified = { ...base, q_qui_1: "opt_3" };

      const baseScores = scoreSelections(base);
      const modScores = scoreSelections(modified);

      const quiBase = baseScores.find((s) => s.id === "tec-quimica-minera")!;
      const quiMod = modScores.find((s) => s.id === "tec-quimica-minera")!;

      expect(quiMod.score).toBeGreaterThan(quiBase.score);
      expect(modScores[0].id).toBe("prof-inicial");
    });
  });

  describe("4. Simulación de Monte Carlo (N = 10.000) — Paridad Estricta en 5 Perfiles y Control de Empates", () => {
    it("verifica que TODAS las 5 carreras obtengan entre 17,5% y 22,5% de Top-1 y empates exactos < 5%", () => {
      const simulation = runEngineSimulation(10000, 12345);

      console.log("\n" + formatSimulationReport(simulation) + "\n");

      expect(simulation.totalSimulations).toBe(10000);
      expect(simulation.programs).toHaveLength(5);
      expect(simulation.expectedPercentage).toBeCloseTo(20.0, 2);

      // Tasa de empates exactos en 1.er puesto estrictamente menor al 5%
      expect(simulation.exactTiesPercentage).toBeLessThan(5.0);

      // Ninguna carrera bloqueada ni sobrerrepresentada: las 5 dentro de [17.5%, 22.5%]
      for (const prog of simulation.programs) {
        expect(prog.top1Percentage).toBeGreaterThanOrEqual(17.5);
        expect(prog.top1Percentage).toBeLessThanOrEqual(22.5);
        expect(prog.top3Percentage).toBeGreaterThanOrEqual(55.0);
      }
    }, 30000);
  });
});
