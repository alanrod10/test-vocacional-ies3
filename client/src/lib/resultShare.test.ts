import { describe, expect, it } from "vitest";
import { buildResultSharePath, buildResultShareUrl } from "./resultShare";

describe("enlace compartible de resultado — IES N.° 3", () => {
  it("codifica el nombre completo de la carrera en una ruta recuperable", () => {
    const program = "Profesorado de Educación Inicial";
    expect(buildResultSharePath(program)).toBe(
      "/?resultado=Profesorado%20de%20Educaci%C3%B3n%20Inicial"
    );
    expect(buildResultShareUrl("https://test-vocacional-ies3.vercel.app", program)).toBe(
      "https://test-vocacional-ies3.vercel.app/?resultado=Profesorado%20de%20Educaci%C3%B3n%20Inicial"
    );
  });
});
