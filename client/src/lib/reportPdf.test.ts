import { describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  addImage: vi.fn(),
  addPage: vi.fn(),
  line: vi.fn(),
  roundedRect: vi.fn(),
  save: vi.fn(),
  setDrawColor: vi.fn(),
  setFillColor: vi.fn(),
  setFont: vi.fn(),
  setFontSize: vi.fn(),
  setTextColor: vi.fn(),
  splitTextToSize: vi.fn((text: string) => text.split("\n")),
  text: vi.fn(),
}));

vi.mock("jspdf", () => ({ jsPDF: vi.fn(() => mocks) }));

import { PROGRAM_BY_ID } from "@shared/vocational";
import { downloadVocationalReport } from "./reportPdf";

describe("informe PDF vocacional — IES N.° 3 (Ciclo 2027)", () => {
  it("compone y descarga un informe institucional con 4 años de plan, sede, Preinscripción Nexo y crédito sin puntajes crudos", async () => {
    mocks.text.mockClear();
    mocks.save.mockClear();

    const inicial = PROGRAM_BY_ID["prof-inicial"];
    const eib = PROGRAM_BY_ID["prof-primaria-eib"];
    const quimica = PROGRAM_BY_ID["tec-quimica-minera"];

    await downloadVocationalReport({
      participant: { name: "Ana Prueba", age: 18 },
      winner: { program: inicial.name, score: 94, area: inicial.area },
      topThree: [
        { program: inicial.name, score: 94, area: inicial.area },
        { program: eib.name, score: 78, area: eib.area },
        { program: quimica.name, score: 52, area: quimica.area },
      ],
      profile: inicial,
    });

    const allCalls = mocks.text.mock.calls.map((call) => JSON.stringify(call[0]));

    expect(allCalls.some((c) => c.includes("Profesorado de Educación Inicial"))).toBe(true);
    expect(allCalls.some((c) => c.includes("Sede Central"))).toBe(true);
    expect(allCalls.some((c) => c.includes("Unidad de Extensión Susques"))).toBe(true);
    expect(allCalls.some((c) => c.includes("Afinidad Alta"))).toBe(true);
    expect(allCalls.some((c) => c.includes("1.° año: Pedagogía"))).toBe(true);
    expect(allCalls.some((c) => c.includes("4.° año:") && c.includes("Residencia Pedagógica"))).toBe(
      true
    );
    expect(allCalls.some((c) => c.includes("Independencia N.° 755"))).toBe(true);
    expect(allCalls.some((c) => c.includes("0388-4235391"))).toBe(true);
    expect(allCalls.some((c) => c.includes("Plataforma Nexo"))).toBe(true);
    expect(allCalls.some((c) => c.includes("Del 14 al 29 de diciembre"))).toBe(true);
    expect(allCalls.some((c) => c.includes("Alan Bustamante"))).toBe(true);
    expect(allCalls.some((c) => c.includes("Prototipo de colaboración académica - IES N.° 3"))).toBe(
      true
    );

    const flatTexts = mocks.text.mock.calls.flatMap((call) =>
      Array.isArray(call[0]) ? call[0] : [String(call[0])]
    );
    expect(flatTexts.every((line) => /^[\u0020-\u00FF]*$/.test(line))).toBe(true);
    expect(flatTexts.some((line) => /[\u00AB\u00BB]/.test(line))).toBe(false);

    // Ningún texto debe exponer puntajes crudos "/100"
    expect(allCalls.some((c) => c.includes("/100"))).toBe(false);
    expect(mocks.save).toHaveBeenCalledWith("informe-ies3-ana-prueba.pdf");
  });

  it("visibiliza empates y el estado de plan en carga sin inventar materias en Tecnicaturas", async () => {
    mocks.text.mockClear();
    mocks.save.mockClear();

    const quimica = PROGRAM_BY_ID["tec-quimica-minera"];
    const mant = PROGRAM_BY_ID["tec-mantenimiento-industrial"];
    const epja = PROGRAM_BY_ID["prof-primaria-epja"];

    await downloadVocationalReport({
      participant: { name: "Carlos Empate", age: 21 },
      winner: { program: quimica.name, score: 85, area: quimica.area },
      topThree: [
        { program: quimica.name, score: 85, area: quimica.area },
        { program: mant.name, score: 85, area: mant.area },
        { program: epja.name, score: 60, area: epja.area },
      ],
      profile: quimica,
    });

    const allCalls = mocks.text.mock.calls.map((call) => JSON.stringify(call[0]));
    expect(allCalls.some((c) => c.includes("[Empate]"))).toBe(true);
    expect(allCalls.some((c) => c.includes("Res. N.° 4658-E-17"))).toBe(true);
    expect(allCalls.some((c) => c.includes("proceso de carga oficial"))).toBe(true);
    expect(mocks.save).toHaveBeenCalledWith("informe-ies3-carlos-empate.pdf");
  });
});
