import { describe, expect, it } from "vitest";
import { PROGRAM_BY_ID } from "@shared/vocational";
import { buildTopAffinityComparison } from "./topAffinityComparison";

describe("comparación de afinidades principales — IES N.° 3 (Ciclo 2027)", () => {
  it("preserva el orden, bandas, sedes, turnos y estado del plan para Profesorados y Tecnicaturas", () => {
    const inicial = PROGRAM_BY_ID["prof-inicial"];
    const eib = PROGRAM_BY_ID["prof-primaria-eib"];
    const quimica = PROGRAM_BY_ID["tec-quimica-minera"];

    const rows = buildTopAffinityComparison([
      { program: inicial.name, score: 92, area: inicial.area },
      { program: eib.name, score: 78, area: eib.area },
      { program: quimica.name, score: 54, area: quimica.area },
    ]);

    expect(rows).toHaveLength(3);
    expect(rows[0]).toMatchObject({
      position: 1,
      program: inicial.name,
      score: 92,
      band: "Afinidad Alta",
      isTie: false,
      area: "Formación Docente",
      sede: "Sede Central",
      turno: "Mañana y Tarde",
      planStatus: "completo",
      resolution: "Res. N.° 13928-E-19",
    });
    expect(rows[0].curriculum.year4.length).toBeGreaterThan(0);

    expect(rows[1].sede).toBe("Sede Central");
    expect(rows[1].turno).toBe("Tarde");
    expect(rows[1].planStatus).toBe("completo");

    expect(rows[2].sede).toBe("Sede Central y Unidad de Extensión Susques");
    expect(rows[2].planStatus).toBe("en_carga");
    expect(rows[2].subjects).toEqual([]);
    expect(rows[2].planPendingMessage).toContain("Res. N.° 4658-E-17");
  });

  it("identifica empates en el Top 3 y asigna la banda correspondiente", () => {
    const quimica = PROGRAM_BY_ID["tec-quimica-minera"];
    const mant = PROGRAM_BY_ID["tec-mantenimiento-industrial"];
    const epja = PROGRAM_BY_ID["prof-primaria-epja"];

    const rows = buildTopAffinityComparison([
      { program: quimica.name, score: 85, area: quimica.area },
      { program: mant.name, score: 85, area: mant.area },
      { program: epja.name, score: 60, area: epja.area },
    ]);

    expect(rows).toHaveLength(3);
    expect(rows[0].isTie).toBe(true);
    expect(rows[1].isTie).toBe(true);
    expect(rows[2].isTie).toBe(false);
    expect(rows[0].band).toBe("Afinidad Alta");
    expect(rows[1].band).toBe("Afinidad Alta");
    expect(rows[2].band).toBe("Afinidad Media");
  });

  it("omite carreras inexistentes sin inventar datos comparativos", () => {
    expect(
      buildTopAffinityComparison([{ program: "Carrera Inexistente", score: 0, area: "Ninguna" }])
    ).toEqual([]);
  });
});
