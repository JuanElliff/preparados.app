import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

// Igual que test/tema.test.ts: lo que importa es el CSS que termina en el navegador.
const css = readFileSync(resolve(process.cwd(), "src/estilos.css"), "utf8");

function bloque(selector: string): string {
  const i = css.indexOf(`${selector} {`);
  if (i < 0) throw new Error(`no encontré la regla ${selector}`);
  return css.slice(i, css.indexOf("}", i));
}

describe("pestaña activa", () => {
  it("se distingue por color e indicador, no por un bloque de fondo sólido", () => {
    const inactiva = bloque(".tab");
    const activa = bloque('.tab[aria-current="page"]');
    expect(activa).toMatch(/color:\s*var\(--acento\)/);
    expect(activa).toMatch(/font-weight:\s*700/);
    // Ya no hay un bloque de fondo de borde a borde: solo color de ícono/texto y la barrita.
    expect(activa).not.toMatch(/background:\s*var\(--acento\)/);
    expect(inactiva).not.toMatch(/color:\s*var\(--acento\)/);
    expect(inactiva).toMatch(/color:\s*var\(--texto-suave\)/);

    const indicadorActivo = bloque('.tab[aria-current="page"] .tab__indicador');
    expect(indicadorActivo).toMatch(/background:\s*var\(--acento\)/);
    expect(bloque(".tab__indicador")).toMatch(/background:\s*transparent/);
  });

  it("la barra inferior tiene un trazo superior marcado y separadores finos entre pestañas", () => {
    expect(bloque(".navegacion")).toMatch(/border-top:\s*var\(--trazo-fuerte\)/);
    expect(bloque(".tab:not(:last-child)")).toMatch(/border-right:\s*var\(--trazo\)\s+solid\s+var\(--borde-suave\)/);
  });
});
