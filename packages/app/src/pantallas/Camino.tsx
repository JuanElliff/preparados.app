import { CONFIG_POR_DEFECTO, type EstadoLogro, type LogroId, xpBase } from "@preparados/dominio";
import type { CSSProperties, TouchEvent as ReactTouchEvent, TouchList as ReactTouchList } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { calcularCamino, type NodoCamino, type SeccionCamino } from "../camino/layout";
import { useEstadoApp } from "../estado/contexto";
import { irA, rutaDeLogro } from "../rutas";

/** Tamaño de la grilla, en px. El layout trabaja en slots y filas; acá se vuelven píxeles. */
const ANCHO_SLOT = 104;
const ALTO_FILA = 124;
const ALTO_ENCABEZADO = 56;

const CLAVE_PLEGADAS = "preparados:camino:plegadas";
const CLAVE_ZOOM_MIN = 0.5;
const CLAVE_ZOOM_MAX = 1.5;
const PASO_ZOOM = 0.1;

const xDeSlot = (slot: 0 | 1 | 2) => slot * ANCHO_SLOT + ANCHO_SLOT / 2;

const idNodo = (logro: LogroId) => `camino-nodo-${logro}`;

const NOMBRE_ESTADO: Record<EstadoLogro, string> = {
  logrado: "logrado",
  disponible: "disponible",
  bloqueado: "bloqueado",
};

/** Color de marca del dominio: una variable por nodo, con el borde como respaldo si no hay una definida. */
const colorDominio = (id: string) => `var(--dominio-${id}, var(--borde))`;

/** Posición de cada unidad dentro del lienzo de su sección: el encabezado y sus filas de nodos. */
function offsetsDeSeccion(seccion: SeccionCamino) {
  const porUnidad = new Map<string, number>();
  let y = 0;
  for (const u of seccion.unidades) {
    y += ALTO_ENCABEZADO;
    porUnidad.set(u.id, y);
    y += u.filas * ALTO_FILA;
  }
  return { nodosYDeUnidad: porUnidad, alto: y };
}

function IconoCandado() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
      <rect x="5" y="11" width="14" height="10" rx="1.5" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

/**
 * Última posición de scroll dentro del camino. Vive fuera del componente porque se vuelve a montar
 * cada vez que se entra (incluso al volver del detalle de un logro): sin esto, siempre se perdería
 * el lugar donde se estaba.
 */
let scrollRecordado: number | null = null;

function cargarPlegadas(): Set<string> {
  try {
    const crudo = globalThis.localStorage?.getItem(CLAVE_PLEGADAS);
    return new Set(crudo ? (JSON.parse(crudo) as string[]) : []);
  } catch {
    return new Set();
  }
}

export function Camino() {
  const estado = useEstadoApp();
  const catalogo = estado.fase === "listo" ? estado.catalogo : null;
  const [plegadas, setPlegadas] = useState<Set<string>>(cargarPlegadas);
  const [zoom, setZoom] = useState(1);
  const reducirMovimiento = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  const yaHizoScrollInicial = useRef(false);

  // El layout solo depende del catálogo: no se recalcula al cambiar el progreso.
  const camino = useMemo(() => (catalogo ? calcularCamino(catalogo) : null), [catalogo]);

  const estados =
    estado.fase === "listo" ? estado.resumen?.estados ?? new Map<LogroId, EstadoLogro>() : new Map<LogroId, EstadoLogro>();
  const proximoDisponible = camino?.nodos.find((n) => estados.get(n.logro.id) === "disponible")?.logro.id ?? null;

  useEffect(() => {
    if (!camino) return;
    if (scrollRecordado !== null) {
      globalThis.scrollTo?.({ top: scrollRecordado, behavior: "instant" });
    } else if (!yaHizoScrollInicial.current) {
      yaHizoScrollInicial.current = true;
      const objetivo = proximoDisponible ? document.getElementById(idNodo(proximoDisponible)) : null;
      objetivo?.scrollIntoView({ block: "center", behavior: reducirMovimiento ? "auto" : "smooth" });
    }
    const recordar = () => {
      scrollRecordado = globalThis.scrollY ?? 0;
    };
    globalThis.addEventListener("scroll", recordar);
    return () => {
      recordar();
      globalThis.removeEventListener("scroll", recordar);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [camino]);

  const alternarSeccion = (capacidad: string) => {
    setPlegadas((previas) => {
      const nuevas = new Set(previas);
      if (nuevas.has(capacidad)) nuevas.delete(capacidad);
      else nuevas.add(capacidad);
      try {
        globalThis.localStorage?.setItem(CLAVE_PLEGADAS, JSON.stringify([...nuevas]));
      } catch {
        // Sin localStorage (privado o lleno): no persiste, pero la pantalla sigue andando.
      }
      return nuevas;
    });
  };

  if (estado.fase !== "listo" || !catalogo || !camino) return null;

  const nombreDominio = (id: string) => catalogo.dominios.find((d) => d.id === id)?.nombre ?? id;

  // Un pellizco (dos dedos) acerca o aleja el camino.
  let distanciaInicial: number | null = null;
  let zoomInicial = 1;
  const distanciaEntre = (t: ReactTouchList) => {
    const [a, b] = [t[0], t[1]];
    if (!a || !b) return 0;
    return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
  };
  const alTocar = (e: ReactTouchEvent) => {
    if (e.touches.length === 2) {
      distanciaInicial = distanciaEntre(e.touches);
      zoomInicial = zoom;
    }
  };
  const alMoverToque = (e: ReactTouchEvent) => {
    if (e.touches.length !== 2 || !distanciaInicial) return;
    e.preventDefault();
    const factor = distanciaEntre(e.touches) / distanciaInicial;
    setZoom(Math.min(CLAVE_ZOOM_MAX, Math.max(CLAVE_ZOOM_MIN, zoomInicial * factor)));
  };

  return (
    <section className="seccion">
      <h1>Camino</h1>
      <p className="por-ahora">Las habilidades de todos los dominios. El equipo se registra en Inventario.</p>

      <div className="camino-zoom" role="group" aria-label="Zoom del camino">
        <button type="button" className="boton" aria-label="Alejar" onClick={() => setZoom((z) => Math.max(CLAVE_ZOOM_MIN, z - PASO_ZOOM))}>
          −
        </button>
        <button type="button" className="boton" aria-label="Restablecer el zoom" onClick={() => setZoom(1)}>
          {Math.round(zoom * 100)}%
        </button>
        <button type="button" className="boton" aria-label="Acercar" onClick={() => setZoom((z) => Math.min(CLAVE_ZOOM_MAX, z + PASO_ZOOM))}>
          +
        </button>
      </div>

      <div className="camino" onTouchStart={alTocar} onTouchMove={alMoverToque}>
        <div className="camino__zoom-lienzo" style={{ transform: `scale(${zoom})` }}>
          {camino.secciones.map((seccion) => {
            const plegada = plegadas.has(seccion.capacidad);
            const { nodosYDeUnidad, alto } = offsetsDeSeccion(seccion);
            const nodosDeLaSeccion = camino.nodos.filter((n) => n.seccion === seccion.capacidad);
            const porId = new Map(nodosDeLaSeccion.map((n) => [n.logro.id, n]));
            const yDeNodo = (n: NodoCamino) => (nodosYDeUnidad.get(n.unidad) ?? 0) + (n.fila - 1) * ALTO_FILA + ALTO_FILA / 2;

            return (
              <div key={seccion.capacidad} className="camino-seccion">
                <button
                  type="button"
                  className="camino-seccion__encabezado"
                  aria-expanded={!plegada}
                  onClick={() => alternarSeccion(seccion.capacidad)}
                >
                  <h2>{seccion.titulo}</h2>
                  <span aria-hidden="true">{plegada ? "▸" : "▾"}</span>
                </button>

                {!plegada && (
                  <div className="camino-seccion__lienzo" style={{ height: alto }}>
                    <svg className="camino__ramas" width="100%" height={alto} aria-hidden="true" focusable="false">
                      {camino.aristas.map((a) => {
                        const desde = porId.get(a.desde);
                        const hasta = porId.get(a.hasta);
                        if (!desde || !hasta) return null;
                        const recorrida = estados.get(a.desde) === "logrado";
                        const x1 = xDeSlot(desde.columna);
                        const y1 = yDeNodo(desde);
                        const x2 = xDeSlot(hasta.columna);
                        const y2 = yDeNodo(hasta);
                        const curva = ALTO_FILA * 0.45;
                        const d = `M ${x1} ${y1} C ${x1} ${y1 + curva}, ${x2} ${y2 - curva}, ${x2} ${y2}`;
                        return (
                          <path
                            key={`${a.desde}-${a.hasta}`}
                            d={d}
                            className={recorrida ? "camino__rama camino__rama--recorrida" : "camino__rama"}
                          />
                        );
                      })}
                    </svg>

                    {seccion.unidades.map((u) => (
                      <div
                        key={u.id}
                        className="camino-unidad__encabezado"
                        style={{ top: (nodosYDeUnidad.get(u.id) ?? 0) - ALTO_ENCABEZADO }}
                      >
                        <span className="camino-unidad__numero">Unidad {u.numero}</span>
                        <span className="camino-unidad__titulo">{u.titulo}</span>
                        <span className="fila">
                          {u.dominios.map((d) => (
                            <span
                              key={d}
                              className="camino-unidad__chip"
                              style={{ "--color-dominio": colorDominio(d) } as CSSProperties}
                            >
                              {nombreDominio(d)}
                            </span>
                          ))}
                        </span>
                      </div>
                    ))}

                    {nodosDeLaSeccion.map((n) => {
                      const estadoLogro = estados.get(n.logro.id) ?? "bloqueado";
                      const xp = xpBase(n.logro, CONFIG_POR_DEFECTO);
                      const esElProximo = n.logro.id === proximoDisponible;
                      return (
                        <button
                          key={n.logro.id}
                          id={idNodo(n.logro.id)}
                          type="button"
                          className={`camino-nodo camino-nodo--${estadoLogro}`}
                          style={
                            {
                              left: xDeSlot(n.columna) - ANCHO_SLOT / 2,
                              top: yDeNodo(n) - ALTO_FILA / 2,
                              width: ANCHO_SLOT,
                              "--color-dominio": colorDominio(n.logro.dominio),
                            } as CSSProperties
                          }
                          aria-label={`${n.logro.titulo}. ${nombreDominio(n.logro.dominio)}, ${NOMBRE_ESTADO[estadoLogro]}.`}
                          onClick={() => irA(rutaDeLogro(n.logro.id))}
                        >
                          {esElProximo && <span className="camino-nodo__empieza" aria-hidden="true">Empezá</span>}
                          <span className="camino-nodo__marca" aria-hidden="true">
                            {estadoLogro === "logrado" ? "✓" : estadoLogro === "bloqueado" ? <IconoCandado /> : xp}
                          </span>
                          <span className="camino-nodo__titulo">{n.logro.titulo}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
