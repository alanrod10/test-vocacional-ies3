import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  ACTIVE_PROGRAMS,
  ACTIVE_PROGRAM_IDS,
  ACTIVE_PROGRAM_NAMES,
  CATALOG_VERSION,
  COMPETENCY_KEYS,
  ENGINE_VERSION,
  filterProgramsCatalog,
  getInterestProfile,
  getMaxWeightAudit,
  hasScorableSignal,
  INSTITUTIONAL_INFO,
  INTEREST_KEYS,
  NEUTRAL_RESPONSE_LABEL,
  normalizeSelections,
  OFFICIAL_AREA_KEYS,
  PROGRAM_BY_ID,
  PROGRAM_CATALOG,
  PROGRAM_NAMES,
  PROGRAMS,
  QUESTIONNAIRE_VERSION,
  QUESTIONS,
  scoreSelections,
  selectionsToIndices,
} from "../shared/vocational";
import { calculateAnalytics } from "./routers";

describe("motor vocacional — IES N.° 3 Oferta Académica 2027 (5 carreras · 15 situaciones)", () => {
  it("incluye exactamente los 5 perfiles oficiales del IES N.° 3 con sus resoluciones, sedes, unidades curriculares y escudo", () => {
    expect(CATALOG_VERSION).toBe("2027.01-ies3-oferta-5");
    expect(QUESTIONNAIRE_VERSION).toBe("2027.01-ies3-escenarios-15");
    expect(ENGINE_VERSION).toBe("2027.01-ies3-v3-simetrico");

    expect(PROGRAM_NAMES).toHaveLength(5);
    expect(ACTIVE_PROGRAM_NAMES).toHaveLength(5);
    expect(ACTIVE_PROGRAM_IDS).toEqual([
      "prof-inicial",
      "prof-primaria-epja",
      "prof-primaria-eib",
      "tec-quimica-minera",
      "tec-mantenimiento-industrial",
    ]);
    expect(OFFICIAL_AREA_KEYS).toEqual(["Formación Docente", "Formación Técnica"]);
    expect(PROGRAM_CATALOG).toHaveLength(5);

    const shieldPath = path.resolve(
      process.cwd(),
      "client/public",
      INSTITUTIONAL_INFO.logoUrl.replace(/^\//, "")
    );
    expect(fs.existsSync(shieldPath)).toBe(true);

    // Verificar exactamente 31, 34, 34 UC (+ taller) en profesorados y 24, 26 espacios en tecnicaturas
    const totalUnits = (id: keyof typeof PROGRAM_BY_ID) => {
      const c = PROGRAM_BY_ID[id].curriculum;
      return c.year1.length + c.year2.length + c.year3.length + c.year4.length;
    };

    expect(totalUnits("prof-inicial")).toBe(31);
    expect(PROGRAM_BY_ID["prof-inicial"].planStatus).toBe("completo");
    expect(PROGRAM_BY_ID["prof-inicial"].curriculum.residencyWorkshop?.name).toBe(
      "Sistematización de Experiencias"
    );
    expect(PROGRAM_BY_ID["prof-inicial"].resolution).toBe("Res. N.° 13928-E/19");

    expect(totalUnits("prof-primaria-epja")).toBe(34);
    expect(PROGRAM_BY_ID["prof-primaria-epja"].planStatus).toBe("completo");
    expect(PROGRAM_BY_ID["prof-primaria-epja"].curriculum.residencyWorkshop?.name).toBe(
      "Sistematización de Experiencias"
    );
    expect(PROGRAM_BY_ID["prof-primaria-epja"].resolution).toBe("Res. N.° 13968-E/19");

    expect(totalUnits("prof-primaria-eib")).toBe(34);
    expect(PROGRAM_BY_ID["prof-primaria-eib"].planStatus).toBe("completo");
    expect(PROGRAM_BY_ID["prof-primaria-eib"].curriculum.residencyWorkshop?.name).toBe(
      "Sistematización de Experiencias"
    );
    expect(PROGRAM_BY_ID["prof-primaria-eib"].resolution).toBe("Res. N.° 13933-E/19");

    expect(totalUnits("tec-quimica-minera")).toBe(24);
    expect(PROGRAM_BY_ID["tec-quimica-minera"].planStatus).toBe("completo");
    expect(PROGRAM_BY_ID["tec-quimica-minera"].curriculum.year4).toHaveLength(0);
    expect(PROGRAM_BY_ID["tec-quimica-minera"].resolution).toBe("Res. N.° 7557-E/25");

    expect(totalUnits("tec-mantenimiento-industrial")).toBe(26);
    expect(PROGRAM_BY_ID["tec-mantenimiento-industrial"].planStatus).toBe("completo");
    expect(PROGRAM_BY_ID["tec-mantenimiento-industrial"].curriculum.year4).toHaveLength(0);
    expect(PROGRAM_BY_ID["tec-mantenimiento-industrial"].resolution).toBe("Res. N.° 7556-E/25");

    const catalogText = JSON.stringify(PROGRAM_CATALOG);
    expect(catalogText).not.toContain("Análisis de las Instituciones Educativas");
    expect(catalogText).not.toContain("4658-E-17");

    PROGRAM_NAMES.forEach((programName) => {
      const program = PROGRAMS[programName];
      expect(OFFICIAL_AREA_KEYS).toContain(program.area);
      expect(INTEREST_KEYS.every((key) => Number.isFinite(program.interests[key]))).toBe(true);
      expect(program.tasks.length).toBeGreaterThanOrEqual(3);
      expect(program.realityCheck.length).toBeGreaterThan(80);
      expect(program.graduateRole.length).toBeGreaterThan(60);
    });

    expect(QUESTIONS).toHaveLength(15);
    expect(
      QUESTIONS.every(
        (q) =>
          q.options.length === 4 &&
          q.options[0].id === "opt_0" &&
          q.options[0].neutral === true &&
          q.options[1].id === "opt_1" &&
          q.options[2].id === "opt_2" &&
          q.options[3].id === "opt_3"
      )
    ).toBe(true);
  });

  it("retrocompatibilidad: traduce array de índices posicionales (0..3) a IDs estables y produce idénticos puntajes", () => {
    const positionalArray = Array(QUESTIONS.length).fill(3);
    const normalized = normalizeSelections(positionalArray);

    expect(typeof normalized).toBe("object");
    expect(normalized.q_ini_1).toBe("opt_3");
    expect(normalized.q_eib_3).toBe("opt_3");

    const recoveredIndices = selectionsToIndices(normalized);
    expect(recoveredIndices).toEqual(positionalArray);

    const scoresFromArray = scoreSelections(positionalArray);
    const scoresFromNormalized = scoreSelections(normalized);
    expect(scoresFromArray).toEqual(scoresFromNormalized);
    expect(scoresFromArray[0].score).toBeGreaterThan(0);
  });

  it("distingue nítidamente una afinidad docente (Educación Inicial) de una técnica (Química Minera Sustentable)", () => {
    const docMap: Record<string, string> = {};
    QUESTIONS.forEach((q) => {
      docMap[q.id] = q.competencyKey === "prof-inicial" ? "opt_3" : "opt_0";
    });
    const docRanking = scoreSelections(docMap);

    const tecMap: Record<string, string> = {};
    QUESTIONS.forEach((q) => {
      tecMap[q.id] = q.competencyKey === "tec-quimica-minera" ? "opt_3" : "opt_0";
    });
    const tecRanking = scoreSelections(tecMap);

    expect(docRanking[0].id).toBe("prof-inicial");
    expect(docRanking[0].area).toBe("Formación Docente");
    expect(docRanking[0].score).toBeGreaterThanOrEqual(95);

    expect(tecRanking[0].id).toBe("tec-quimica-minera");
    expect(tecRanking[0].area).toBe("Formación Técnica");
    expect(tecRanking[0].score).toBeGreaterThanOrEqual(95);
    expect(tecRanking[1].id).toBe("tec-mantenimiento-industrial");
  });

  it("valida la estructura balanceada de 15 situaciones (exactamente 3 primarias + 3 secundarias = 12 puntos por carrera)", () => {
    expect(QUESTIONS).toHaveLength(15);
    const audit = getMaxWeightAudit();
    COMPETENCY_KEYS.forEach((key) => {
      expect(audit[key].primaryCount).toBe(3);
      expect(audit[key].secondaryCount).toBe(3);
      expect(audit[key].maxRawWeight).toBe(12);
      expect(audit[key].maxWeightedSum).toBe(12);
    });
  });

  it("ofrece 'No es para mí' (opt_0) con cero señal cuando se marca en las 15 situaciones", () => {
    const neutralSelections = QUESTIONS.map((q) => q.options.findIndex((o) => o.neutral));
    expect(neutralSelections.every((idx) => idx === 0)).toBe(true);
    expect(
      QUESTIONS.every((q) => q.options[0].label === NEUTRAL_RESPONSE_LABEL && q.options[0].neutral)
    ).toBe(true);
    expect(Object.values(getInterestProfile(neutralSelections)).every((v) => v === 0)).toBe(true);
    expect(hasScorableSignal(neutralSelections)).toBe(false);
    expect(scoreSelections(neutralSelections).every((item) => item.score === 0)).toBe(true);
    expect(hasScorableSignal([3, ...neutralSelections.slice(1)])).toBe(true);
  });

  it("filtra correctamente las 5 carreras por Sede, Tipo de Formación y Turno", () => {
    expect(filterProgramsCatalog(ACTIVE_PROGRAMS, { sede: "ALL" })).toHaveLength(5);
    expect(filterProgramsCatalog(ACTIVE_PROGRAMS, { sede: "Sede Central" })).toHaveLength(4);
    expect(
      filterProgramsCatalog(ACTIVE_PROGRAMS, { sede: "Unidad de Extensión Susques" })
    ).toHaveLength(2);

    expect(
      filterProgramsCatalog(ACTIVE_PROGRAMS, {
        sede: "Sede Central",
        area: "Formación Docente",
      })
    ).toHaveLength(3);

    expect(
      filterProgramsCatalog(ACTIVE_PROGRAMS, {
        sede: "Unidad de Extensión Susques",
        area: "Formación Técnica",
      })
    ).toHaveLength(2);

    expect(
      filterProgramsCatalog(ACTIVE_PROGRAMS, {
        sede: "Unidad de Extensión Susques",
        area: "Formación Docente",
      })
    ).toHaveLength(0);

    expect(filterProgramsCatalog(ACTIVE_PROGRAMS, { turno: "Mañana" })).toHaveLength(2);
    expect(filterProgramsCatalog(ACTIVE_PROGRAMS, { turno: "Tarde" })).toHaveLength(2);
    expect(filterProgramsCatalog(ACTIVE_PROGRAMS, { turno: "A confirmar" })).toHaveLength(2);
  });

  it("centraliza INSTITUTIONAL_INFO con datos verificados del IES N.° 3, Preinscripción Nexo y Mayores de 25 años", () => {
    expect(INSTITUTIONAL_INFO.fullName).toContain("Escuela Normal Juan Ignacio Gorriti");
    expect(INSTITUTIONAL_INFO.direccion).toContain("Independencia N.° 755");
    expect(INSTITUTIONAL_INFO.telefono).toBe("0388-4235391");
    expect(INSTITUTIONAL_INFO.email).toBe("iesn3normaljujuy@gmail.com");
    expect(INSTITUTIONAL_INFO.website).toBe("https://ifdc3-juj.infd.edu.ar/sitio/");
    expect(INSTITUTIONAL_INFO.preinscripcion.periodo).toBe("Del 14 al 29 de diciembre");
    expect(INSTITUTIONAL_INFO.preinscripcion.modalidad).toContain("Plataforma Nexo");
    expect(INSTITUTIONAL_INFO.ingresoMayores25.normativa).toBe("Res. N.° 114-S.E.-2002");
    expect(INSTITUTIONAL_INFO.autoridades).toHaveLength(3);
  });

  it("calcula KPIs, ranking y distribuciones de analítica para las 5 carreras del IES N.° 3", () => {
    const inicial = PROGRAM_BY_ID["prof-inicial"];
    const quimica = PROGRAM_BY_ID["tec-quimica-minera"];
    const mant = PROGRAM_BY_ID["tec-mantenimiento-industrial"];

    const rows = [
      {
        id: 1,
        firstName: null,
        lastName: null,
        age: 18,
        sex: "Femenino",
        locality: "San Salvador de Jujuy",
        educationStatus: "Secundario: último año",
        studyIntent: "Explorar la Oferta Académica 2027 del IES N.° 3",
        dataConsent: true,
        resultProgram: inicial.name,
        resultArea: inicial.area,
        selections: {},
        scoreSnapshot: [
          { program: inicial.name, score: 96, area: inicial.area },
          { program: quimica.name, score: 50, area: quimica.area },
        ],
        catalogVersion: CATALOG_VERSION,
        createdAt: new Date(),
      },
      {
        id: 2,
        firstName: null,
        lastName: null,
        age: 22,
        sex: "Masculino",
        locality: "Departamento Susques",
        educationStatus: "Egresé del secundario",
        studyIntent: "Explorar la Oferta Académica 2027 del IES N.° 3",
        dataConsent: true,
        resultProgram: inicial.name,
        resultArea: inicial.area,
        selections: {},
        scoreSnapshot: [
          { program: inicial.name, score: 91, area: inicial.area },
          { program: mant.name, score: 62, area: mant.area },
        ],
        catalogVersion: CATALOG_VERSION,
        createdAt: new Date(),
      },
      {
        id: 3,
        firstName: null,
        lastName: null,
        age: 35,
        sex: "Femenino",
        locality: "Departamento Susques",
        educationStatus: "Mayor de 25 años sin secundario completo",
        studyIntent: "Explorar la Oferta Académica 2027 del IES N.° 3",
        dataConsent: true,
        resultProgram: mant.name,
        resultArea: mant.area,
        selections: {},
        scoreSnapshot: [
          { program: mant.name, score: 95, area: mant.area },
          { program: quimica.name, score: 68, area: quimica.area },
        ],
        catalogVersion: CATALOG_VERSION,
        createdAt: new Date(),
      },
    ] as any;

    const analytics = calculateAnalytics(rows);
    expect(analytics.totalAll).toBe(3);
    expect(analytics.total).toBe(3);
    expect(analytics.averageAge).toBe(25);
    expect(analytics.catalogViews).toHaveLength(1);
    expect(analytics.catalogViews[0]).toMatchObject({
      total: 3,
      programCount: 5,
      topProgram: { program: inicial.name, count: 2 },
    });
  });
});
