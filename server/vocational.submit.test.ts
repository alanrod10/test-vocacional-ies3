import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TrpcContext } from "./_core/context";

const mocks = vi.hoisted(() => ({
  create: vi.fn(),
  list: vi.fn(),
  deleteAssessment: vi.fn(),
  recordAdminAction: vi.fn(),
}));

vi.mock("./db", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./db")>();
  return {
    ...actual,
    createVocationalAssessment: mocks.create,
    listVocationalAssessments: mocks.list,
    deleteVocationalAssessment: mocks.deleteAssessment,
    recordVocationalAdminAction: mocks.recordAdminAction,
  };
});

import { appRouter } from "./routers";
import {
  CATALOG_VERSION,
  QUESTIONNAIRE_VERSION,
  QUESTIONS,
  scoreSelections,
} from "../shared/vocational";

function publicContext(): TrpcContext {
  return {
    user: null,
    adminUser: null,
    req: { protocol: "https", headers: {}, ip: "127.0.0.1" } as any,
    res: {} as any,
    clientIp: "127.0.0.1",
  };
}

function parseQuotedCsvRow(row: string, delimiter = ";") {
  const cells: string[] = [];
  let cell = "";
  let quoted = false;

  for (let index = 0; index < row.length; index += 1) {
    const character = row[index];
    if (character === '"') {
      if (quoted && row[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else {
        quoted = !quoted;
      }
    } else if (character === delimiter && !quoted) {
      cells.push(cell);
      cell = "";
    } else {
      cell += character;
    }
  }
  cells.push(cell);
  return cells;
}

const validInput = {
  age: 18,
  sex: "Femenino" as const,
  studyIntent: "Explorar la Oferta Académica 2027 del IES N.° 3",
  locality: "San Salvador de Jujuy",
  educationStatus: "Secundario: último año",
  dataConsent: true,
  selections: Array(QUESTIONS.length).fill(2),
};

function adminContext(): TrpcContext {
  return {
    user: null,
    adminUser: { id: 1, username: "admin", role: "admin" },
    req: { protocol: "https", headers: {}, ip: "127.0.0.1" } as any,
    res: { cookie: vi.fn(), clearCookie: vi.fn() } as any,
    clientIp: "127.0.0.1",
  };
}

function viewerContext(): TrpcContext {
  return {
    user: null,
    adminUser: { id: 2, username: "viewer", role: "viewer" },
    req: { protocol: "https", headers: {}, ip: "127.0.0.1" } as any,
    res: { cookie: vi.fn(), clearCookie: vi.fn() } as any,
    clientIp: "127.0.0.1",
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.create.mockResolvedValue(42);
  mocks.list.mockResolvedValue([]);
  mocks.deleteAssessment.mockResolvedValue(true);
  mocks.recordAdminAction.mockResolvedValue(undefined);
});

describe("registro vocacional con privacidad de datos (Zero-PII) — IES N.° 3 Motor v3 (15 ítems)", () => {
  it("bloquea nuevas evaluaciones para preservar el cierre histórico", async () => {
    process.env.INSTANCE_MODE = "historical";
    const caller = appRouter.createCaller(publicContext());
    await expect(caller.vocational.submit(validInput)).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it("permite nuevas evaluaciones en modo permanente persistiendo solo datos anónimos", async () => {
    process.env.INSTANCE_MODE = "permanent";
    const caller = appRouter.createCaller(publicContext());
    const response = await caller.vocational.submit(validInput);
    expect(response.id).toBe(42);
    expect(mocks.create).toHaveBeenCalledWith(
      expect.objectContaining({
        firstName: null,
        lastName: null,
        age: 18,
        ageGroup: "16-18",
        catalogVersion: CATALOG_VERSION,
        questionnaireVersion: QUESTIONNAIRE_VERSION,
      })
    );
  });

  it("rechaza envíos con cero señal (todas las respuestas en opt_0 'No es para mí')", async () => {
    process.env.INSTANCE_MODE = "permanent";
    const caller = appRouter.createCaller(publicContext());
    await expect(
      caller.vocational.submit({
        ...validInput,
        selections: Array(QUESTIONS.length).fill(0),
      })
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it("acepta ageGroup directamente o deriva el rango desde la edad", async () => {
    process.env.INSTANCE_MODE = "permanent";
    const caller = appRouter.createCaller(publicContext());
    const inputWithGroup = { ...validInput, age: 28 };
    await caller.vocational.submit(inputWithGroup);
    expect(mocks.create).toHaveBeenCalledWith(
      expect.objectContaining({
        ageGroup: "26+",
      })
    );
  });

  it("borrado individual: permite a administradores eliminar evaluaciones y bloquea observadores y público", async () => {
    process.env.INSTANCE_MODE = "permanent";
    await expect(
      appRouter.createCaller(publicContext()).vocational.deleteAssessment({ id: 42 })
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });

    await expect(
      appRouter.createCaller(viewerContext()).vocational.deleteAssessment({ id: 42 })
    ).rejects.toMatchObject({ code: "FORBIDDEN" });

    const res = await appRouter.createCaller(adminContext()).vocational.deleteAssessment({ id: 42 });
    expect(res).toEqual({ success: true, id: 42 });
    expect(mocks.deleteAssessment).toHaveBeenCalledWith(42);

    process.env.INSTANCE_MODE = "historical";
    await expect(
      appRouter.createCaller(adminContext()).vocational.deleteAssessment({ id: 42 })
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("solo permite exportación dimensional a usuarios admin, anonimiza en origen y previene inyección de fórmulas (CWE-1236)", async () => {
    process.env.INSTANCE_MODE = "permanent";
    const csvSelections = Array(QUESTIONS.length).fill(2);
    const csvScores = scoreSelections(csvSelections);
    mocks.list.mockResolvedValue([
      {
        id: 7,
        firstName: "Ana",
        lastName: "Prueba",
        age: 18,
        ageGroup: "16-18",
        sex: "Femenino",
        studyIntent: "Sí",
        locality: "=SUM(A1:A10)",
        educationStatus: "Secundario",
        dataConsent: true,
        resultProgram: csvScores[0].program,
        resultArea: csvScores[0].area,
        selections: csvSelections,
        scoreSnapshot: csvScores,
        questionnaireVersion: QUESTIONNAIRE_VERSION,
        catalogVersion: CATALOG_VERSION,
        createdAt: new Date("2026-12-15T12:00:00.000Z"),
      },
    ]);

    await expect(appRouter.createCaller(publicContext()).vocational.exportCsv()).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
    await expect(appRouter.createCaller(viewerContext()).vocational.exportCsv()).rejects.toMatchObject({
      code: "FORBIDDEN",
    });

    // 1. FactEvaluaciones
    const evalExport = await appRouter
      .createCaller(adminContext())
      .vocational.exportCsv({ table: "evaluations" });
    expect(evalExport.filename).toMatch(/^FactEvaluaciones-\d{4}-\d{2}-\d{2}\.csv$/);
    expect(evalExport.content.startsWith("\uFEFF")).toBe(true);

    const evalHeaderLine = evalExport.content.replace(/^\uFEFF/, "").split("\n")[0];
    const evalFirstDataLine = evalExport.content.replace(/^\uFEFF/, "").split("\n")[1];
    const evalHeaders = evalHeaderLine.split(";").map((h) => h.replace(/^"|"$/g, ""));
    const evalCells = parseQuotedCsvRow(evalFirstDataLine);

    expect(evalHeaders).toHaveLength(15);
    expect(evalCells).toHaveLength(15);
    expect(evalHeaders).toEqual([
      "ID_Evaluacion",
      "Fecha_UTC",
      "Fecha_Argentina_Jujuy",
      "Version_Cuestionario",
      "Version_Catalogo",
      "Version_Motor",
      "Edad",
      "Grupo_Edad",
      "Sexo",
      "Localidad",
      "Situacion_Educativa",
      "Intencion_Estudiar_IES3",
      "Consentimiento_Datos",
      "Carrera_Recomendada",
      "Area_Recomendada",
    ]);

    expect(evalHeaders).not.toContain("Nombre");
    expect(evalHeaders).not.toContain("Apellido");
    expect(evalHeaders).not.toContain("firstName");
    expect(evalHeaders).not.toContain("lastName");

    expect(evalCells[0]).toBe("7");
    expect(evalCells[evalHeaders.indexOf("Grupo_Edad")]).toBe("16-18");
    expect(evalCells[evalHeaders.indexOf("Carrera_Recomendada")]).toBe(csvScores[0].program);
    expect(evalCells[evalHeaders.indexOf("Localidad")]).toBe("'=SUM(A1:A10)");

    // 2. FactAfinidades (5 carreras activas del IES N.° 3)
    const affExport = await appRouter
      .createCaller(adminContext())
      .vocational.exportCsv({ table: "affinities" });
    expect(affExport.filename).toMatch(/^FactAfinidades-\d{4}-\d{2}-\d{2}\.csv$/);
    expect(affExport.content.startsWith("\uFEFF")).toBe(true);

    const affHeaderLine = affExport.content.replace(/^\uFEFF/, "").split("\n")[0];
    const affHeaders = affHeaderLine.split(";").map((h) => h.replace(/^"|"$/g, ""));
    expect(affHeaders).toEqual([
      "ID_Evaluacion",
      "Posicion_Top",
      "Program_ID",
      "Carrera",
      "Puntaje_Afinidad",
      "Area",
      "Es_Afinidad_Ganadora",
      "Es_Empate_Top",
    ]);

    const affRows = affExport.content.replace(/^\uFEFF/, "").split("\n").slice(1);
    expect(affRows.length).toBe(5);
    expect(affRows.length).toBe(csvScores.length);
    const topAffCells = parseQuotedCsvRow(affRows[0]);
    expect(topAffCells[0]).toBe("7");
    expect(topAffCells[1]).toBe("1");
    expect(topAffCells[2]).toBeTruthy();
    expect(topAffCells[3]).toBe(csvScores[0].program);
    expect(topAffCells[6]).toBe("Sí");

    // 3. FactRespuestas (15 situaciones concretas)
    const respExport = await appRouter
      .createCaller(adminContext())
      .vocational.exportCsv({ table: "responses" });
    expect(respExport.filename).toMatch(/^FactRespuestas-\d{4}-\d{2}-\d{2}\.csv$/);
    expect(respExport.content.startsWith("\uFEFF")).toBe(true);

    const respHeaderLine = respExport.content.replace(/^\uFEFF/, "").split("\n")[0];
    const respHeaders = respHeaderLine.split(";").map((h) => h.replace(/^"|"$/g, ""));
    expect(respHeaders).toEqual([
      "ID_Evaluacion",
      "Numero_Pregunta",
      "Question_ID",
      "Pregunta_Texto",
      "Indice_Opcion",
      "Option_ID",
      "Texto_Opcion",
    ]);

    const respRows = respExport.content.replace(/^\uFEFF/, "").split("\n").slice(1);
    expect(respRows.length).toBe(QUESTIONS.length);
    const firstRespCells = parseQuotedCsvRow(respRows[0]);
    expect(firstRespCells[0]).toBe("7");
    expect(firstRespCells[1]).toBe("1");
    expect(firstRespCells[2]).toBe("q_ini_1");
    expect(firstRespCells[5]).toBe("opt_2");
  });
});
