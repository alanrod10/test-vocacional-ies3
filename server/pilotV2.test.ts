import { describe, expect, it } from "vitest";
import { generateSyntheticBatch } from "../scripts/runPilotV2";
import {
  exportDimensionalCsv,
  FACT_AFINIDADES_HEADERS,
  FACT_EVALUACIONES_HEADERS,
  FACT_RESPUESTAS_HEADERS,
} from "./db";
import { calculateAnalytics } from "./routers";
import {
  ACTIVE_PROGRAM_NAMES,
  CATALOG_VERSION,
  ENGINE_VERSION,
  QUESTIONNAIRE_VERSION,
  QUESTIONS,
} from "../shared/vocational";

describe("Piloto sintético integral — IES N.° 3 (Motor v3 · 15 ítems · 5 Carreras)", () => {
  it("genera un lote de 100 evaluaciones sintéticas con 15 situaciones reales y Zero-PII", () => {
    const batch = generateSyntheticBatch(100);

    expect(batch).toHaveLength(100);

    for (const record of batch) {
      expect(record.firstName).toBeNull();
      expect(record.lastName).toBeNull();

      expect(record.catalogVersion).toBe(CATALOG_VERSION);
      expect(record.engineVersion).toBe(ENGINE_VERSION);
      expect(record.questionnaireVersion).toBe(QUESTIONNAIRE_VERSION);

      const selectionKeys = Object.keys(record.selections as Record<string, string>);
      expect(selectionKeys).toHaveLength(15);

      expect(record.scoreSnapshot).toHaveLength(5);
      expect(ACTIVE_PROGRAM_NAMES).toContain(record.resultProgram);
    }
  });

  it("exporta las tres tablas dimensionales con columnas fijas y cardinalidad exacta (5 carreras × 15 ítems)", async () => {
    const batch = generateSyntheticBatch(100);

    const factEval = await exportDimensionalCsv("evaluations", batch);
    const factAffin = await exportDimensionalCsv("affinities", batch);
    const factResp = await exportDimensionalCsv("responses", batch);

    const evalLines = factEval.content.split("\n").filter((l) => l.trim().length > 0);
    const affinLines = factAffin.content.split("\n").filter((l) => l.trim().length > 0);
    const respLines = factResp.content.split("\n").filter((l) => l.trim().length > 0);

    expect(evalLines.length - 1).toBe(100);
    expect(affinLines.length - 1).toBe(100 * 5); // 500 filas
    expect(respLines.length - 1).toBe(100 * QUESTIONS.length); // 1.500 filas

    expect(evalLines[0].split(";").length).toBe(FACT_EVALUACIONES_HEADERS.length); // 15
    expect(affinLines[0].split(";").length).toBe(FACT_AFINIDADES_HEADERS.length); // 8
    expect(respLines[0].split(";").length).toBe(FACT_RESPUESTAS_HEADERS.length); // 7

    expect(factResp.content).not.toContain("Carlos");
    expect(factResp.content).not.toContain("María");
  });

  it("calcula analítica agregada para la Oferta Académica 2027 del IES N.° 3 sin revelar PII", () => {
    const batch = generateSyntheticBatch(100);
    const analytics = calculateAnalytics(batch, CATALOG_VERSION);

    expect(analytics.total).toBe(100);
    expect(analytics.version).toBe(CATALOG_VERSION);
    expect(analytics.programCount).toBe(5);
    expect(analytics.tieCount).toBeGreaterThanOrEqual(0);
    expect(analytics.tieRate).toBeGreaterThanOrEqual(0);
    expect(analytics.averageAge).toBeGreaterThan(0);

    expect(analytics.catalogViews.some((v) => v.version === CATALOG_VERSION)).toBe(true);

    const serialized = JSON.stringify(analytics);
    expect(serialized).not.toContain("firstName");
    expect(serialized).not.toContain("lastName");
  });
});
