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
    expect(allCalls.some((c) => c.includes("Profesor/a de Educación Inicial"))).toBe(true);
    expect(allCalls.some((c) => c.includes("Sede Central"))).toBe(true);
    expect(allCalls.some((c) => c.includes("Unidad de Extensión Susques"))).toBe(true);
    expect(allCalls.some((c) => c.includes("Afinidad Alta"))).toBe(true);
    expect(allCalls.some((c) => c.includes("Plan de estudios oficial (1.° a 4.° año)"))).toBe(true);
    expect(allCalls.some((c) => c.includes("1.° año: Pedagogía"))).toBe(true);
    expect(
      allCalls.some(
        (c) =>
          c.includes("4.° año:") &&
          c.includes("Residencia Pedagógica") &&
          c.includes("Sistematización de Experiencias")
      )
    ).toBe(true);
    expect(allCalls.some((c) => c.includes("Res. N.° 13928-E/19"))).toBe(true);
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

  it("imprime el plan oficial completo de 3 años para Tecnicaturas Superiores, visibiliza empates y mantiene caracteres Latin-1 seguros", async () => {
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
    expect(allCalls.some((c) => c.includes("Plan de estudios oficial (1.° a 3.° año)"))).toBe(true);
    expect(allCalls.some((c) => c.includes("1.° año: Programación y Métodos Numéricos"))).toBe(
      true
    );
    expect(
      allCalls.some(
        (c) => c.includes("3.° año:") && c.includes("Práctica Profesionalizante III")
      )
    ).toBe(true);
    expect(allCalls.some((c) => c.includes("Res. N.° 7557-E/25"))).toBe(true);
    expect(allCalls.some((c) => c.includes("4658-E-17"))).toBe(false);
    expect(allCalls.some((c) => c.includes("4.° año:"))).toBe(false);

    const flatTexts = mocks.text.mock.calls.flatMap((call) =>
      Array.isArray(call[0]) ? call[0] : [String(call[0])]
    );
    expect(flatTexts.every((line) => /^[\u0020-\u00FF]*$/.test(line))).toBe(true);
    expect(flatTexts.some((line) => /[\u00AB\u00BB]/.test(line))).toBe(false);
    expect(mocks.save).toHaveBeenCalledWith("informe-ies3-carlos-empate.pdf");
  });

  it("imprime los 3 años y 26 espacios curriculares de Mantenimiento Industrial en formato Latin-1", async () => {
    mocks.text.mockClear();
    mocks.save.mockClear();

    const mant = PROGRAM_BY_ID["tec-mantenimiento-industrial"];
    const quimica = PROGRAM_BY_ID["tec-quimica-minera"];
    const epja = PROGRAM_BY_ID["prof-primaria-epja"];

    await downloadVocationalReport({
      participant: { name: "Lucía Susques", age: 20 },
      winner: { program: mant.name, score: 92, area: mant.area },
      topThree: [
        { program: mant.name, score: 92, area: mant.area },
        { program: quimica.name, score: 74, area: quimica.area },
        { program: epja.name, score: 48, area: epja.area },
      ],
      profile: mant,
    });

    const allCalls = mocks.text.mock.calls.map((call) => JSON.stringify(call[0]));
    expect(allCalls.some((c) => c.includes("Plan de estudios oficial (1.° a 3.° año)"))).toBe(true);
    expect(allCalls.some((c) => c.includes("Análisis de Vibraciones y Termografía"))).toBe(true);
    expect(allCalls.some((c) => c.includes("Control y Automatización"))).toBe(true);
    expect(allCalls.some((c) => c.includes("Res. N.° 7556-E/25"))).toBe(true);

    const flatTexts = mocks.text.mock.calls.flatMap((call) =>
      Array.isArray(call[0]) ? call[0] : [String(call[0])]
    );
    expect(flatTexts.every((line) => /^[\u0020-\u00FF]*$/.test(line))).toBe(true);
    expect(mocks.save).toHaveBeenCalledWith("informe-ies3-lucia-susques.pdf");
  });
});
