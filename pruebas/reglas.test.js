import { describe, it, expect } from "vitest";
import { recargo, mesDe, mesSiguiente, normalizar } from "../js/reglas.js";

describe("recargo (ticket #101)", () => {
  it("no cobra recargo hasta el día 10 inclusive", () => {
    expect(recargo("2026-11-03", 15000)).toBe(0);
    expect(recargo("2026-11-10", 15000)).toBe(0);
  });
  it("cobra el 10% desde el día 11", () => {
    expect(recargo("2026-11-11", 15000)).toBe(1500);
  });
  it("funciona aunque la cuota venga como texto", () => {
    expect(recargo("2026-11-20", "18000")).toBe(1800);
  });
});

describe("meses (ticket #106)", () => {
  it("toma el mes de una fecha", () => {
    expect(mesDe("2026-03-15")).toBe("3/2026");
  });
  it("pasa al mes siguiente", () => {
    expect(mesSiguiente("11/2026")).toBe("12/2026");
  });
  it("después de diciembre viene enero del año siguiente", () => {
    expect(mesSiguiente("12/2026")).toBe("1/2027");
  });
});

describe("normalizar (ticket #102)", () => {
  it("ignora tildes y mayúsculas", () => {
    expect(normalizar("Álvarez")).toBe("alvarez");
    expect(normalizar("NÚÑEZ Tomás")).toBe("nunez tomas");
  });
});
