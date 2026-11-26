import { fireEvent, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { montar, PERFIL } from "./ayuda";

beforeAll(() => {
  // jsdom no implementa scrollTo ni scrollIntoView.
  globalThis.scrollTo = () => {};
  Element.prototype.scrollIntoView = () => {};
});

afterEach(() => {
  globalThis.location.hash = "";
});

const nodo = (titulo: string) => screen.getByRole("button", { name: new RegExp(`^${titulo}\\.`) });

describe("camino", () => {
  it("muestra solo las habilidades, agrupadas por capacidad", async () => {
    globalThis.location.hash = "#/camino";
    await montar();
    await screen.findByRole("heading", { name: "Camino" });

    // agua-reserva y agua-filtro son de equipo: van en Inventario.
    expect(screen.queryByRole("button", { name: /^Reserva de agua/ })).toBeNull();
    expect(nodo("Potabilizar agua \\(ejemplo\\)")).toBeTruthy();

    // La fixture no define unidades: cada capacidad cae en un cajón único, pero las secciones
    // (Agua y Comida son "sustento"; Salud es "cuidado") se siguen viendo.
    const secciones = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
    expect(secciones).toEqual(["Sustento", "Cuidado"]);
  });

  it("cada nodo dice dominio y estado", async () => {
    globalThis.location.hash = "#/camino";
    await montar();
    await screen.findByRole("heading", { name: "Camino" });
    expect(nodo("Potabilizar agua \\(ejemplo\\)").getAttribute("aria-label")).toBe(
      "Potabilizar agua (ejemplo). Agua, disponible.",
    );
  });

  it("marca como logrado lo que el usuario ya hizo", async () => {
    globalThis.location.hash = "#/camino";
    await montar({
      ...PERFIL,
      logros: [{ logro: "agua-potabilizar", metodo: "cuestionario", fecha: "2026-11-18" }],
    });
    await screen.findByRole("heading", { name: "Camino" });
    const marcado = nodo("Potabilizar agua \\(ejemplo\\)");
    expect(marcado.className).toContain("camino-nodo--logrado");
    expect(marcado.getAttribute("aria-label")).toContain("logrado");
  });

  it("se puede plegar y desplegar una sección", async () => {
    globalThis.location.hash = "#/camino";
    await montar();
    await screen.findByRole("heading", { name: "Camino" });
    const encabezado = screen.getByRole("button", { name: /Sustento/ });
    expect(encabezado.getAttribute("aria-expanded")).toBe("true");
    expect(nodo("Potabilizar agua \\(ejemplo\\)")).toBeTruthy();

    fireEvent.click(encabezado);
    expect(encabezado.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("button", { name: /^Potabilizar agua/ })).toBeNull();

    fireEvent.click(encabezado);
    expect(encabezado.getAttribute("aria-expanded")).toBe("true");
  });

  it("el zoom se hace con un pellizco de dos dedos, sin controles visibles, con tope entre 50% y 150%", async () => {
    globalThis.location.hash = "#/camino";
    await montar();
    await screen.findByRole("heading", { name: "Camino" });

    // Sin botones ni porcentaje: el zoom es solo gestual.
    expect(screen.queryByRole("button", { name: /Acercar|Alejar|zoom/i })).toBeNull();

    const area = document.querySelector(".camino") as HTMLElement;
    const lienzo = document.querySelector(".camino__zoom-lienzo") as HTMLElement;
    expect(lienzo.style.transform).toBe("scale(1)");

    const toques = (x: number) => ({ touches: [{ clientX: 0, clientY: 0 }, { clientX: x, clientY: 0 }] });

    fireEvent.touchStart(area, toques(100));
    fireEvent.touchMove(area, toques(1000));
    expect(lienzo.style.transform).toBe("scale(1.5)");

    fireEvent.touchStart(area, toques(100));
    fireEvent.touchMove(area, toques(1));
    expect(lienzo.style.transform).toBe("scale(0.5)");
  });

  it("tocar un nodo abre el detalle del logro", async () => {
    globalThis.location.hash = "#/camino";
    await montar();
    await screen.findByRole("heading", { name: "Camino" });
    fireEvent.click(nodo("Potabilizar agua \\(ejemplo\\)"));

    expect(globalThis.location.hash).toBe("#/logro/agua-potabilizar");
    expect(await screen.findByRole("heading", { name: "Potabilizar agua (ejemplo)" })).toBeTruthy();
    // La pestaña Camino queda marcada, porque el detalle cuelga de ahí.
    expect(screen.getByRole("link", { current: "page" }).textContent).toBe("Camino");

    fireEvent.click(screen.getByRole("button", { name: "Volver al camino" }));
    expect(await screen.findByRole("heading", { name: "Camino" })).toBeTruthy();
  });

  it("al volver del detalle de un logro, recuerda dónde estaba en vez de saltar al próximo disponible", async () => {
    const llamadas: number[] = [];
    globalThis.scrollTo = ((opciones?: ScrollToOptions) => llamadas.push(opciones?.top ?? 0)) as typeof scrollTo;

    globalThis.location.hash = "#/camino";
    await montar();
    await screen.findByRole("heading", { name: "Camino" });

    // El usuario se mueve por el camino antes de tocar un logro.
    Object.defineProperty(globalThis, "scrollY", { value: 350, configurable: true });
    globalThis.dispatchEvent(new Event("scroll"));

    fireEvent.click(nodo("Potabilizar agua \\(ejemplo\\)"));
    await screen.findByRole("heading", { name: "Potabilizar agua (ejemplo)" });

    fireEvent.click(screen.getByRole("button", { name: "Volver al camino" }));
    await screen.findByRole("heading", { name: "Camino" });

    expect(llamadas.at(-1)).toBe(350);

    Object.defineProperty(globalThis, "scrollY", { value: 0, configurable: true });
    globalThis.scrollTo = () => {};
  });
});
