import type { Capacidad, Dominio, Logro, Unidad } from "@preparados/dominio";
import { describe, expect, it } from "vitest";
import { calcularCamino } from "../src/camino/layout";

const capacidad = (id: string, orden: number): Capacidad => ({ id, nombre: id, orden });
const dominio = (id: string, capacidadId: string, orden = 1): Dominio => ({ id, nombre: id, orden, capacidad: capacidadId });
const unidad = (id: string, capacidadId: string, orden: number): Unidad => ({ id, capacidad: capacidadId, titulo: id, orden });

const logro = (id: string, dominioId: string, prerrequisitos: string[] = [], unidadId?: string): Logro => ({
  id,
  dominio: dominioId,
  tipo: "habilidad",
  titulo: id,
  descripcion: "",
  prerrequisitos,
  itemsRequeridos: [],
  metodosPermitidos: ["autodeclaracion"],
  ...(unidadId !== undefined && { unidad: unidadId }),
});

const equipo = (id: string, dominioId: string): Logro => ({
  ...logro(id, dominioId),
  tipo: "equipo",
  metodosPermitidos: [],
  itemsRequeridos: [{ item: "algo", cantidad: 1 }],
});

const nodo = (camino: ReturnType<typeof calcularCamino>, id: string) => camino.nodos.find((n) => n.logro.id === id);

describe("layout del camino", () => {
  it("deja afuera los logros de equipo: esos van en Inventario", () => {
    const camino = calcularCamino({
      capacidades: [capacidad("sustento", 1)],
      dominios: [dominio("agua", "sustento")],
      unidades: [unidad("u1", "sustento", 1)],
      logros: [logro("a1", "agua", [], "u1"), equipo("bidones", "agua")],
    });
    expect(camino.nodos.map((n) => n.logro.id)).toEqual(["a1"]);
    expect(camino.aristas).toEqual([]);
  });

  it("una ramificación: dos hijos del mismo padre quedan en la misma fila, en slots distintos", () => {
    const camino = calcularCamino({
      capacidades: [capacidad("sustento", 1)],
      dominios: [dominio("agua", "sustento")],
      unidades: [unidad("u1", "sustento", 1), unidad("u2", "sustento", 2)],
      logros: [
        logro("raiz", "agua", [], "u1"),
        logro("izq", "agua", ["raiz"], "u2"),
        logro("der", "agua", ["raiz"], "u2"),
      ],
    });
    const izq = nodo(camino, "izq")!;
    const der = nodo(camino, "der")!;
    expect(izq.fila).toBe(der.fila);
    expect(izq.columna).not.toBe(der.columna);
    expect(camino.aristas).toContainEqual({ desde: "raiz", hasta: "izq" });
    expect(camino.aristas).toContainEqual({ desde: "raiz", hasta: "der" });
  });

  it("una unión: un logro con dos prerrequisitos reúne dos aristas, aunque sean de otro dominio", () => {
    const camino = calcularCamino({
      capacidades: [capacidad("sustento", 1)],
      dominios: [dominio("agua", "sustento"), dominio("comida", "sustento", 2)],
      unidades: [unidad("u1", "sustento", 1), unidad("u2", "sustento", 2)],
      logros: [
        logro("agua-base", "agua", [], "u1"),
        logro("comida-base", "comida", [], "u1"),
        logro("junta", "comida", ["agua-base", "comida-base"], "u2"),
      ],
    });
    const junta = nodo(camino, "junta")!;
    expect(junta.fila).toBe(1); // los dos prerrequisitos están en otra unidad: no empujan la fila
    expect(camino.aristas.filter((a) => a.hasta === "junta")).toHaveLength(2);
    expect(camino.aristas).toContainEqual({ desde: "agua-base", hasta: "junta" });
    expect(camino.aristas).toContainEqual({ desde: "comida-base", hasta: "junta" });
  });

  it("un prerrequisito entre dominios distintos no impide que compartan unidad", () => {
    const camino = calcularCamino({
      capacidades: [capacidad("sustento", 1)],
      dominios: [dominio("agua", "sustento"), dominio("comida", "sustento", 2)],
      unidades: [unidad("u1", "sustento", 1)],
      logros: [logro("agua-base", "agua", [], "u1"), logro("comida-dep", "comida", ["agua-base"], "u1")],
    });
    expect(camino.aristas).toContainEqual({ desde: "agua-base", hasta: "comida-dep" });
    const unidadCamino = camino.secciones[0]?.unidades[0];
    expect(unidadCamino?.dominios).toEqual(["agua", "comida"]);
  });

  it("las filas de un solo nodo se desplazan en zigzag: izquierda, centro, derecha, centro…", () => {
    const camino = calcularCamino({
      capacidades: [capacidad("sustento", 1)],
      dominios: [dominio("agua", "sustento")],
      unidades: [unidad("u1", "sustento", 1), unidad("u2", "sustento", 2), unidad("u3", "sustento", 3), unidad("u4", "sustento", 4)],
      logros: [
        logro("l1", "agua", [], "u1"),
        logro("l2", "agua", ["l1"], "u2"),
        logro("l3", "agua", ["l2"], "u3"),
        logro("l4", "agua", ["l3"], "u4"),
      ],
    });
    expect(["l1", "l2", "l3", "l4"].map((id) => nodo(camino, id)?.columna)).toEqual([0, 1, 2, 1]);
  });

  it("más de 3 nodos en una fila se parten en filas consecutivas", () => {
    const camino = calcularCamino({
      capacidades: [capacidad("sustento", 1)],
      dominios: [dominio("agua", "sustento")],
      unidades: [unidad("u1", "sustento", 1)],
      logros: Array.from({ length: 5 }, (_, i) => logro(`l${i}`, "agua", [], "u1")),
    });
    const filas = Array.from({ length: 5 }, (_, i) => nodo(camino, `l${i}`)?.fila);
    expect(filas).toEqual([1, 1, 1, 2, 2]);
    expect(camino.secciones[0]?.unidades[0]?.filas).toBe(2);
  });

  it("una capacidad sin logros de habilidad queda afuera del camino", () => {
    const camino = calcularCamino({
      capacidades: [capacidad("sustento", 1), capacidad("cuidado", 2)],
      dominios: [dominio("agua", "sustento"), dominio("salud", "cuidado")],
      unidades: [unidad("u1", "sustento", 1)],
      logros: [logro("a1", "agua", [], "u1"), equipo("botiquin", "salud")],
    });
    expect(camino.secciones.map((s) => s.capacidad)).toEqual(["sustento"]);
  });

  it("un catálogo sin unidades agrupa los logros de cada capacidad en un cajón único", () => {
    const camino = calcularCamino({
      capacidades: [capacidad("sustento", 1)],
      dominios: [dominio("agua", "sustento"), dominio("comida", "sustento", 2)],
      unidades: [],
      logros: [logro("a1", "agua"), logro("c1", "comida", ["a1"])],
    });
    expect(camino.secciones).toHaveLength(1);
    expect(camino.secciones[0]?.unidades).toHaveLength(1);
    expect(camino.secciones[0]?.unidades[0]?.id).toBe("sustento__sin-unidad");
    expect(camino.nodos.map((n) => n.logro.id).sort()).toEqual(["a1", "c1"]);
  });

  it("sin habilidades, el camino queda vacío", () => {
    expect(
      calcularCamino({
        capacidades: [capacidad("sustento", 1)],
        dominios: [dominio("agua", "sustento")],
        unidades: [],
        logros: [equipo("bidones", "agua")],
      }),
    ).toEqual({ secciones: [], nodos: [], aristas: [] });
  });
});
