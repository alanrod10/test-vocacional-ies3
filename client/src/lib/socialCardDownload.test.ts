import { describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ toPng: vi.fn() }));

vi.mock("html-to-image", () => ({ toPng: mocks.toPng }));

import { buildSocialCardFilename, downloadSocialCardPng } from "./socialCardDownload";

describe("descarga de tarjeta social — IES N.° 3", () => {
  it("genera un nombre seguro y solicita una descarga PNG en paleta carmesí institucional", async () => {
    mocks.toPng.mockResolvedValue("data:image/png;base64,tarjeta");
    const click = vi.fn();
    const link = { href: "", download: "", click };
    const downloadDocument = { createElement: vi.fn(() => link) };
    const node = {} as HTMLElement;
    const program = "Profesorado de Educación Inicial";

    const result = await downloadSocialCardPng(node, program, downloadDocument);

    expect(buildSocialCardFilename(program)).toBe(
      "mi-resultado-vocacional-ies3-profesorado-de-educacion-inicial.png"
    );
    expect(mocks.toPng).toHaveBeenCalledWith(node, {
      cacheBust: true,
      pixelRatio: 2,
      backgroundColor: "#5c0d12",
    });
    expect(downloadDocument.createElement).toHaveBeenCalledWith("a");
    expect(link.href).toBe("data:image/png;base64,tarjeta");
    expect(result.filename).toBe(link.download);
    expect(click).toHaveBeenCalledOnce();
  });
});
