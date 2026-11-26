import { describe, expect, it } from "vitest";
import ejemplo from "./fixtures/catalogo-ejemplo.json";
import {
  aprobarCuestionario,
  CONFIG_POR_DEFECTO as CFG,
  type Catalogo,
  type Config,
  declararLogro,
  type EstadoUsuario,
  estadosDeLogros,
  indexar,
  itemsPorVencer,
  type Logro,
  nivel,
  pesosDominio,
  resumir,
  validarCatalogo,
  xpBase,
  xpMaximoPorDominio,
  xpPorDominio,
} from "../src";

const catalogo = ejemplo as unknown as Catalogo;
const idx = indexar(catalogo);
const HOY = "2026-11-18";

const usuario = (parcial: Partial<EstadoUsuario> = {}): EstadoUsuario => ({
  perfil: { entorno: "ciudad", escenarios: ["corte-servicios", "pandemia"] },
  logros: [],
  inventario: [],
  ...parcial,
});

const ok = (r: ReturnType<typeof declararLogro>) => {
  if (!r.ok) throw new Error(r.error);
  return r.estado;
};

describe("catálogo", () => {
  it("el catálogo de ejemplo es válido", () => {
    expect(validarCatalogo(catalogo)).toEqual([]);
  });

  it("detecta ciclos, referencias rotas y equipo sin items", () => {
    const roto: Catalogo = structuredClone(catalogo);
    roto.logros.find((l) => l.id === "agua-potabilizar")!.prerrequisitos = ["agua-lluvia"];
    roto.logros.find((l) => l.id === "agua-reserva")!.itemsRequeridos = [];
    roto.logros.find((l) => l.id === "comida-conservar")!.prerrequisitos.push("no-existe");
    const errores = validarCatalogo(roto).join("\n");
    expect(errores).toMatch(/ciclo de prerrequisitos/);
    expect(errores).toMatch(/agua-reserva: un logro de equipo necesita itemsRequeridos/);
    expect(errores).toMatch(/prerrequisito inexistente no-existe/);
  });

  it("valida la biblioteca: ids, dominio, cuerpo de la guía, URL del video y logros relacionados", () => {
    const roto: Catalogo = structuredClone(catalogo);
    const guia = roto.biblioteca.find((e) => e.id === "agua-potabilizar-guia")!;
    const video = roto.biblioteca.find((e) => e.id === "salud-botiquin-video")!;
    guia.cuerpo = "   ";
    guia.dominio = "no-existe";
    guia.logros = ["logro-fantasma"];
    delete video.videoUrl;
    roto.biblioteca.push({ ...guia, cuerpo: "algo", dominio: "agua", logros: [] });
    const errores = validarCatalogo(roto);
    expect(errores).toContain("id de biblioteca duplicado: agua-potabilizar-guia");
    expect(errores).toContain("entrada de biblioteca agua-potabilizar-guia: dominio inexistente no-existe");
    expect(errores).toContain("entrada de biblioteca agua-potabilizar-guia: una guía necesita cuerpo");
    expect(errores).toContain("entrada de biblioteca agua-potabilizar-guia: logro relacionado inexistente logro-fantasma");
    expect(errores).toContain("entrada de biblioteca salud-botiquin-video: un video necesita videoUrl");
  });

  it("indexa la biblioteca por id", () => {
    expect(idx.biblioteca.get("comida-despensa-guia")?.logros).toEqual(["comida-despensa", "comida-conservar"]);
  });
});

describe("estados", () => {
  it("usuario nuevo: raíces disponibles, profundidad 2 bloqueada, habilidad sin su item bloqueada", () => {
    const e = estadosDeLogros(idx, usuario(), HOY, CFG);
    expect(e.get("agua-potabilizar")).toBe("disponible");
    expect(e.get("agua-reserva")).toBe("disponible");
    expect(e.get("agua-lluvia")).toBe("bloqueado");
    expect(e.get("agua-filtro")).toBe("bloqueado");
    expect(e.get("comida-cocinar-sin-red")).toBe("bloqueado");
  });

  it("el equipo se cumple con el inventario y respeta las cantidades", () => {
    const pocos = usuario({ inventario: [{ item: "bidon-agua", cantidad: 1 }] });
    expect(estadosDeLogros(idx, pocos, HOY, CFG).get("agua-reserva")).toBe("disponible");
    const suficientes = usuario({
      inventario: [
        { item: "bidon-agua", cantidad: 1 },
        { item: "bidon-agua", cantidad: 1 },
      ],
    });
    expect(estadosDeLogros(idx, suficientes, HOY, CFG).get("agua-reserva")).toBe("logrado");
  });

  it("un item vencido cuenta salvo que se active excluirItemsVencidos", () => {
    const u = usuario({ inventario: [{ item: "botiquin", cantidad: 1, vencimiento: "2026-01-01" }] });
    expect(estadosDeLogros(idx, u, HOY, CFG).get("salud-botiquin")).toBe("logrado");
    const estricta: Config = { ...CFG, excluirItemsVencidos: true };
    expect(estadosDeLogros(idx, u, HOY, estricta).get("salud-botiquin")).toBe("disponible");
  });

  it("el equipo con prerrequisitos pendientes queda bloqueado aunque se tenga el item", () => {
    const u = usuario({ inventario: [{ item: "filtro-agua", cantidad: 1 }] });
    expect(estadosDeLogros(idx, u, HOY, CFG).get("agua-filtro")).toBe("bloqueado");
  });
});

describe("declaración y verificación", () => {
  it("autodeclaración suma 50% y desbloquea los hijos", () => {
    const u = ok(declararLogro(idx, usuario(), "agua-potabilizar", "autodeclaracion", HOY, HOY, CFG));
    const e = estadosDeLogros(idx, u, HOY, CFG);
    expect(e.get("agua-potabilizar")).toBe("logrado");
    expect(e.get("agua-lluvia")).toBe("disponible");
    expect(xpPorDominio(idx, u, e, CFG).get("agua")?.habilidad).toBe(5);
  });

  it("no deja declarar un logro bloqueado, un logro de equipo ni un método no permitido", () => {
    expect(declararLogro(idx, usuario(), "agua-lluvia", "autodeclaracion", HOY, HOY, CFG)).toEqual({ ok: false, error: "bloqueado" });
    expect(declararLogro(idx, usuario(), "agua-reserva", "autodeclaracion", HOY, HOY, CFG)).toEqual({ ok: false, error: "logro_de_equipo" });
    expect(declararLogro(idx, usuario(), "salud-conocimiento-1", "autodeclaracion", HOY, HOY, CFG)).toEqual({ ok: false, error: "metodo_no_permitido" });
  });

  it("el cuestionario aprobado suma 100% y mejora una autodeclaración previa", () => {
    const auto = ok(declararLogro(idx, usuario(), "agua-potabilizar", "autodeclaracion", HOY, HOY, CFG));
    const r = aprobarCuestionario(idx, auto, "agua-potabilizar", [0, 1, 2], HOY, HOY, CFG);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.estado.logros).toHaveLength(1);
    expect(r.estado.logros[0]?.metodo).toBe("cuestionario");
    const e = estadosDeLogros(idx, r.estado, HOY, CFG);
    expect(xpPorDominio(idx, r.estado, e, CFG).get("agua")?.habilidad).toBe(10);
  });

  it("rechaza un cuestionario no aprobado y una 'mejora' que no mejora", () => {
    const fallo = aprobarCuestionario(idx, usuario(), "agua-potabilizar", [0, 0, 0], HOY, HOY, CFG);
    expect(fallo.ok).toBe(false);
    expect(fallo.correccion).toEqual({ correctas: 1, total: 3, aprobado: false });

    const r = aprobarCuestionario(idx, usuario(), "agua-potabilizar", [0, 1, 2], HOY, HOY, CFG);
    if (!r.ok) throw new Error(r.error);
    expect(declararLogro(idx, r.estado, "agua-potabilizar", "autodeclaracion", HOY, HOY, CFG)).toEqual({ ok: false, error: "sin_mejora" });
  });

  it("no modifica el estado recibido", () => {
    const original = usuario();
    const copia = structuredClone(original);
    declararLogro(idx, original, "agua-potabilizar", "autodeclaracion", HOY, HOY, CFG);
    expect(original).toEqual(copia);
  });
});

describe("XP, tope de equipo y niveles", () => {
  it("curva de niveles: 0, 50, 150, 300, 500", () => {
    expect([0, 49, 50, 149, 150, 299, 300, 500].map((x) => nivel(x, CFG))).toEqual([1, 1, 2, 2, 3, 3, 4, 5]);
  });

  it("XP máximo de Agua con tope de equipo sobre el catálogo", () => {
    // Habilidades: 10 (cuestionario) + 25 × 0,5 (solo autodeclaración) = 22,5
    // Equipo: 10 × 0,25 + 25 × 0,25 = 8,75 → tope 0,25 × 31,25 = 7,8125
    const max = xpMaximoPorDominio(idx, CFG).get("agua");
    expect(max?.sinTope).toBeCloseTo(31.25);
    expect(max?.total).toBeCloseTo(30.3125);
  });

  it("tope con base 'usuario': sin habilidades, el equipo no suma", () => {
    const cfg: Config = { ...CFG, topeEquipo: { ratio: 0.25, base: "usuario" } };
    const u = usuario({ inventario: [{ item: "bidon-agua", cantidad: 2 }] });
    const e = estadosDeLogros(idx, u, HOY, cfg);
    expect(e.get("agua-reserva")).toBe("logrado");
    expect(xpPorDominio(idx, u, e, cfg).get("agua")?.equipo).toBe(0);
  });
});

describe("pesos, preparación y recomendaciones", () => {
  it("peso = entorno × máximo de los escenarios elegidos", () => {
    const p = pesosDominio(idx, usuario().perfil);
    expect(p.get("agua")).toBeCloseTo(1);
    expect(p.get("comida")).toBeCloseTo(0.56);
    expect(p.get("salud")).toBeCloseTo(0.8);
  });

  it("sin escenarios se usa solo el peso del entorno", () => {
    const p = pesosDominio(idx, { entorno: "campo", escenarios: [] });
    expect(p.get("salud")).toBeCloseTo(1);
  });

  it("% de preparación: 0 al empezar; Agua completa pesa distinto según el escenario", () => {
    expect([...resumir(idx, usuario(), HOY).preparacion.values()]).toEqual([0, 0]);

    let u = usuario({
      inventario: [
        { item: "bidon-agua", cantidad: 2 },
        { item: "filtro-agua", cantidad: 1 },
      ],
    });
    const r = aprobarCuestionario(idx, u, "agua-potabilizar", [0, 1, 2], HOY, HOY, CFG);
    if (!r.ok) throw new Error(r.error);
    u = ok(declararLogro(idx, r.estado, "agua-lluvia", "autodeclaracion", HOY, HOY, CFG));

    const prep = resumir(idx, u, HOY).preparacion;
    // Corte de servicios: 1 / (1 + 0,48 + 0,32); pandemia: 0,3 / (0,3 + 0,56 + 0,8)
    expect(prep.get("corte-servicios")).toBeCloseTo(1 / 1.8);
    expect(prep.get("pandemia")).toBeCloseTo(0.3 / 1.66);
  });

  it("recomendaciones por peso de dominio; la ruta inicial solo trae raíces (sin prerrequisitos)", () => {
    const res = resumir(idx, usuario(), HOY);
    expect(res.recomendaciones.map((r) => r.logro.id)).toEqual([
      "agua-reserva",
      "agua-potabilizar",
      "salud-botiquin",
      "salud-conocimiento-1",
      "comida-despensa",
    ]);
    expect(res.rutaInicial.every((r) => r.logro.prerrequisitos.length === 0)).toBe(true);
  });
});

describe("XP por dificultad y utilidad", () => {
  const base: Omit<Logro, "id"> = {
    dominio: "agua",
    tipo: "habilidad",
    titulo: "x",
    descripcion: "x",
    prerrequisitos: [],
    itemsRequeridos: [],
    metodosPermitidos: ["autodeclaracion"],
  };

  it("con dificultad y utilidad: xpBaseDificultad × (dificultad + utilidad)", () => {
    const logro = { ...base, id: "l1", dificultad: 2 as const, utilidad: 3 as const };
    expect(xpBase(logro, CFG)).toBe(50);
  });

  it("sin dificultad y utilidad: la regla por profundidad", () => {
    const logro = { ...base, id: "l2", profundidad: 2 };
    expect(xpBase(logro, CFG)).toBe(25);
  });

  it("sin profundidad ni dificultad/utilidad: profundidad 1 por defecto", () => {
    const logro = { ...base, id: "l3" };
    expect(xpBase(logro, CFG)).toBe(10);
  });

  it("xpBase explícito manda sobre todo lo demás", () => {
    const logro = { ...base, id: "l4", profundidad: 2, dificultad: 3 as const, utilidad: 3 as const, xpBase: 99 };
    expect(xpBase(logro, CFG)).toBe(99);
  });
});

describe("validación de capacidades y unidades", () => {
  const CAPACIDADES = [
    { id: "sustento", nombre: "Sustento", orden: 1 },
    { id: "cuidado", nombre: "Cuidado", orden: 2 },
  ];
  const UNIDADES = [
    { id: "u1", capacidad: "sustento", titulo: "Uno", orden: 1 },
    { id: "u2", capacidad: "sustento", titulo: "Dos", orden: 2 },
  ];

  it("capacidad inexistente en un dominio", () => {
    const roto: Catalogo = structuredClone(catalogo);
    roto.dominios.find((d) => d.id === "agua")!.capacidad = "no-existe";
    expect(validarCatalogo(roto)).toContain("dominio agua: capacidad inexistente no-existe");
  });

  it("unidad inexistente en un logro", () => {
    const roto: Catalogo = structuredClone(catalogo);
    roto.capacidades = CAPACIDADES;
    roto.logros.find((l) => l.id === "agua-potabilizar")!.unidad = "no-existe";
    expect(validarCatalogo(roto)).toContain("logro agua-potabilizar: unidad inexistente no-existe");
  });

  it("dificultad y utilidad van juntas", () => {
    const roto: Catalogo = structuredClone(catalogo);
    roto.logros.find((l) => l.id === "agua-potabilizar")!.dificultad = 2;
    const errores = validarCatalogo(roto);
    expect(errores).toContain("logro agua-potabilizar: dificultad y utilidad van juntas");
  });

  it("dificultad y utilidad fuera de 1..3", () => {
    const roto: Catalogo = structuredClone(catalogo);
    const l = roto.logros.find((x) => x.id === "agua-potabilizar")!;
    l.dificultad = 5 as unknown as 1;
    l.utilidad = 0 as unknown as 1;
    const errores = validarCatalogo(roto);
    expect(errores).toContain("logro agua-potabilizar: dificultad fuera de 1..3");
    expect(errores).toContain("logro agua-potabilizar: utilidad fuera de 1..3");
  });

  it("un logro no puede estar en una unidad anterior a la de su prerrequisito", () => {
    const roto: Catalogo = structuredClone(catalogo);
    roto.capacidades = CAPACIDADES;
    roto.unidades = UNIDADES;
    // agua-lluvia depende de agua-potabilizar: si agua-potabilizar queda en la unidad más tardía, es un error.
    roto.logros.find((l) => l.id === "agua-potabilizar")!.unidad = "u2";
    roto.logros.find((l) => l.id === "agua-lluvia")!.unidad = "u1";
    const errores = validarCatalogo(roto);
    expect(errores).toContain("logro agua-lluvia: su unidad es anterior a la de su prerrequisito agua-potabilizar");
  });
});

describe("alertas de vencimiento", () => {
  it("lista lo vencido y lo que vence dentro del plazo, del más urgente al menos", () => {
    const alertas = itemsPorVencer(
      idx,
      [
        { item: "conserva", cantidad: 14, vencimiento: "2026-12-01" },
        { item: "botiquin", cantidad: 1, vencimiento: "2026-11-10" },
        { item: "bidon-agua", cantidad: 2, vencimiento: "2027-06-01" },
        { item: "anafe", cantidad: 1 },
      ],
      HOY,
      30,
    );
    expect(alertas.map((a) => [a.item, a.diasRestantes])).toEqual([
      ["botiquin", -8],
      ["conserva", 13],
    ]);
  });
});
