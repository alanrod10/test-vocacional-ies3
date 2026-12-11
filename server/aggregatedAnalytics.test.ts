import { describe, expect, it } from "vitest";
import { calculateAnalytics } from "./routers";
import { CATALOG_VERSION, PROGRAM_BY_ID } from "../shared/vocational";
import { SUPPRESSED_LABEL } from "./privacySuppression";

describe("Analítica agregada y supresión de privacidad — IES N.° 3 (Ciclo 2027)", () => {
  const inicial = PROGRAM_BY_ID["prof-inicial"];
  const quimica = PROGRAM_BY_ID["tec-quimica-minera"];
  const mant = PROGRAM_BY_ID["tec-mantenimiento-industrial"];

  it("el payload es 100% agregado y no contiene registros ni nombres individuales", () => {
    const syntheticData = [
      {
        id: 1,
        firstName: "María",
        lastName: "Aramayo",
        age: 18,
        sex: "Femenino",
        locality: "San Salvador de Jujuy",
        educationStatus: "Secundario: último año",
        studyIntent: "Explorar la Oferta Académica 2027 del IES N.° 3",
        dataConsent: true,
        resultProgram: inicial.name,
        resultArea: inicial.area,
        selections: { q_ini_1: "opt_3", q_qui_1: "opt_1" },
        scoreSnapshot: [
          { program: inicial.name, score: 95, area: inicial.area },
          { program: quimica.name, score: 50, area: quimica.area },
        ],
        catalogVersion: CATALOG_VERSION,
        createdAt: new Date(),
      },
      {
        id: 2,
        firstName: "Carlos",
        lastName: "Mamani",
        age: 22,
        sex: "Masculino",
        locality: "Departamento Susques",
        educationStatus: "Egresé del secundario",
        studyIntent: "Explorar la Oferta Académica 2027 del IES N.° 3",
        dataConsent: true,
        resultProgram: quimica.name,
        resultArea: quimica.area,
        selections: { q_ini_1: "opt_1", q_qui_1: "opt_3" },
        scoreSnapshot: [
          { program: quimica.name, score: 90, area: quimica.area },
          { program: mant.name, score: 65, area: mant.area },
        ],
        catalogVersion: CATALOG_VERSION,
        createdAt: new Date(),
      },
    ] as any;

    const result = calculateAnalytics(syntheticData);

    expect(result).toHaveProperty("total");
    expect(result).toHaveProperty("ranking");
    expect(result).toHaveProperty("areaDistribution");
    expect(result).toHaveProperty("sexDistribution");
    expect(result).toHaveProperty("ageDistribution");
    expect(result).toHaveProperty("localityDistribution");
    expect(result).toHaveProperty("catalogViews");

    const serialized = JSON.stringify(result);
    expect(serialized).not.toContain("María");
    expect(serialized).not.toContain("Aramayo");
    expect(serialized).not.toContain("Carlos");
    expect(serialized).not.toContain("Mamani");
    expect(serialized).not.toContain("selections");
  });

  it("suprime grupos demográficos con N = 2 y aplica supresión complementaria", () => {
    const syntheticData: any[] = [];
    let id = 1;

    for (let i = 0; i < 10; i++) {
      syntheticData.push({
        id: id++,
        age: 20,
        sex: "Femenino",
        locality: "San Salvador de Jujuy",
        educationStatus: "Secundario: último año",
        resultProgram: inicial.name,
        resultArea: inicial.area,
        scoreSnapshot: [{ program: inicial.name, score: 90, area: inicial.area }],
        catalogVersion: CATALOG_VERSION,
      });
    }

    for (let i = 0; i < 5; i++) {
      syntheticData.push({
        id: id++,
        age: 22,
        sex: "Masculino",
        locality: "Departamento Susques",
        educationStatus: "Secundario: último año",
        resultProgram: mant.name,
        resultArea: mant.area,
        scoreSnapshot: [{ program: mant.name, score: 90, area: mant.area }],
        catalogVersion: CATALOG_VERSION,
      });
    }

    for (let i = 0; i < 2; i++) {
      syntheticData.push({
        id: id++,
        age: 25,
        sex: "Femenino",
        locality: "Palpalá",
        educationStatus: "Secundario: último año",
        resultProgram: inicial.name,
        resultArea: inicial.area,
        scoreSnapshot: [{ program: inicial.name, score: 90, area: inicial.area }],
        catalogVersion: CATALOG_VERSION,
      });
    }

    const result = calculateAnalytics(syntheticData);
    const localityDist = result.localityDistribution;

    const palpalaItem = localityDist.find((item) => item.label === "Palpalá");
    expect(palpalaItem).toBeUndefined();

    const otrosItem = localityDist.find((item) => item.label === SUPPRESSED_LABEL);
    expect(otrosItem).toBeDefined();
    expect(otrosItem?.value).toBe(7); // 2 de Palpalá + 5 de Departamento Susques

    const sanSalvadorItem = localityDist.find((item) => item.label === "San Salvador de Jujuy");
    expect(sanSalvadorItem?.value).toBe(10);
  });

  it("consolida correctamente las evaluaciones dentro de la Oferta Académica 2027 (5 carreras)", () => {
    const syntheticData = [
      {
        id: 1,
        resultProgram: inicial.name,
        resultArea: inicial.area,
        catalogVersion: CATALOG_VERSION,
        scoreSnapshot: [{ program: inicial.name, score: 92, area: inicial.area }],
      },
      {
        id: 2,
        resultProgram: quimica.name,
        resultArea: quimica.area,
        catalogVersion: CATALOG_VERSION,
        scoreSnapshot: [{ program: quimica.name, score: 88, area: quimica.area }],
      },
      {
        id: 3,
        resultProgram: mant.name,
        resultArea: mant.area,
        catalogVersion: CATALOG_VERSION,
        scoreSnapshot: [{ program: mant.name, score: 91, area: mant.area }],
      },
    ] as any;

    const result = calculateAnalytics(syntheticData);
    const officialView = result.catalogViews.find((v) => v.version === CATALOG_VERSION);

    expect(officialView?.total).toBe(3);
    expect(officialView?.programCount).toBe(5);

    const quimicaRow = officialView?.ranking.find((r) => r.program === quimica.name);
    expect(quimicaRow).toBeDefined();
    expect(quimicaRow?.count).toBe(1);
  });

  it("calcula la frecuencia y tasa de empates en el 1.er lugar", () => {
    const syntheticData = [
      {
        id: 1,
        resultProgram: quimica.name,
        resultArea: quimica.area,
        catalogVersion: CATALOG_VERSION,
        scoreSnapshot: [
          { program: quimica.name, score: 90, area: quimica.area },
          { program: mant.name, score: 90, area: mant.area },
        ],
      },
      {
        id: 2,
        resultProgram: inicial.name,
        resultArea: inicial.area,
        catalogVersion: CATALOG_VERSION,
        scoreSnapshot: [
          { program: inicial.name, score: 95, area: inicial.area },
          { program: quimica.name, score: 70, area: quimica.area },
        ],
      },
    ] as any;

    const result = calculateAnalytics(syntheticData);
    const officialView = result.catalogViews.find((v) => v.version === CATALOG_VERSION);

    expect(officialView?.tieCount).toBe(1);
    expect(officialView?.tieRate).toBe(50.0);
  });
});
