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
  it("se distingue de las inactivas por fondo, texto y peso, no solo por un trazo", () => {
    const inactiva = bloque(".tab");
    const activa = bloque('.tab[aria-current="page"]');
    expect(activa).toMatch(/background:\s*var\(--acento\)/);
    expect(activa).toMatch(/color:\s*var\(--acento-texto\)/);
    expect(activa).toMatch(/font-weight:\s*700/);
    // La inactiva no repite ninguno de esos tres valores: así se puede notar la diferencia.
    expect(inactiva).not.toMatch(/background:\s*var\(--acento\)/);
    expect(inactiva).toMatch(/color:\s*var\(--texto-suave\)/);
  });

  it("la barra inferior tiene un trazo superior marcado y separadores finos entre pestañas", () => {
    expect(bloque(".navegacion")).toMatch(/border-top:\s*var\(--trazo-fuerte\)/);
    expect(bloque(".tab:not(:last-child)")).toMatch(/border-right:\s*var\(--trazo\)\s+solid\s+var\(--borde-suave\)/);
  });
});
