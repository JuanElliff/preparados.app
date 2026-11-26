import type { Catalogo, CapacidadId, DominioId, Logro, LogroId, UnidadId } from "@preparados/dominio";

/**
 * Layout del camino único. Función pura: entra el catálogo, sale una grilla por secciones.
 * La pantalla solo multiplica por el tamaño de celda, así que esto se puede probar sin navegador.
 *
 * Solo entran los logros de habilidad: el equipo se cumple con el inventario y vive en Inventario.
 *
 * Una capacidad agrupa dominios y es una sección del camino. Dentro de una sección, las unidades
 * del catálogo (2 o 3 logros con encabezado) se recorren en su orden; un logro sin unidad asignada
 * cae en un cajón "sin unidad" al final de su sección, para no perder datos de un catálogo
 * incompleto.
 */

export interface NodoCamino {
  logro: Logro;
  seccion: CapacidadId;
  unidad: UnidadId;
  /** Fila dentro de su unidad, 1 = primera. */
  fila: number;
  /** Slot dentro de la fila: 0 = izquierda, 1 = centro, 2 = derecha. */
  columna: 0 | 1 | 2;
}

/** Una rama del camino: va del prerrequisito al logro que habilita, aunque cruce unidad o dominio. */
export interface AristaCamino {
  desde: LogroId;
  hasta: LogroId;
}

export interface UnidadCamino {
  id: UnidadId;
  titulo: string;
  /** 1-based dentro de su sección. */
  numero: number;
  /** Dominios presentes en la unidad, en el orden en que aparecen: para los chips de color. */
  dominios: DominioId[];
  /** Cantidad de filas de nodos, después de partir las que superan el máximo por fila. */
  filas: number;
}

export interface SeccionCamino {
  capacidad: CapacidadId;
  titulo: string;
  unidades: UnidadCamino[];
}

export interface Camino {
  secciones: SeccionCamino[];
  nodos: NodoCamino[];
  aristas: AristaCamino[];
}

type CatalogoCamino = Pick<Catalogo, "capacidades" | "dominios" | "unidades" | "logros">;

/** Más nodos que esto en una fila, a 390 px de ancho, y se parte en filas consecutivas. */
const MAX_POR_FILA = 3;
/** Filas de un solo nodo: se desplazan en zigzag, izquierda/centro/derecha/centro… */
const ZIGZAG: Array<0 | 1 | 2> = [0, 1, 2, 1];

interface Bucket {
  id: UnidadId;
  titulo: string;
  logros: Logro[];
}

export function calcularCamino(catalogo: CatalogoCamino): Camino {
  const habilidades = catalogo.logros.filter((l) => l.tipo === "habilidad");
  if (habilidades.length === 0) return { secciones: [], nodos: [], aristas: [] };

  const porId = new Map(habilidades.map((l) => [l.id, l]));
  const dominioDe = new Map(catalogo.dominios.map((d) => [d.id, d]));
  const indiceCatalogo = new Map(catalogo.logros.map((l, i) => [l.id, i]));

  const nodos: NodoCamino[] = [];
  const secciones: SeccionCamino[] = [];
  // Slot final de cada nodo ya colocado: lo usan los que vienen después para elegir su lugar.
  const columnaDe = new Map<LogroId, 0 | 1 | 2>();
  let zigzagIndex = 0;

  for (const capacidad of catalogo.capacidades) {
    const deLaCapacidad = habilidades.filter((l) => dominioDe.get(l.dominio)?.capacidad === capacidad.id);
    if (deLaCapacidad.length === 0) continue;

    const unidadesReales = catalogo.unidades
      .filter((u) => u.capacidad === capacidad.id)
      .sort((a, b) => a.orden - b.orden);
    const idsUnidadesReales = new Set(unidadesReales.map((u) => u.id));

    const buckets: Bucket[] = unidadesReales.map((u) => ({
      id: u.id,
      titulo: u.titulo,
      logros: deLaCapacidad.filter((l) => l.unidad === u.id),
    }));
    const sinUnidad = deLaCapacidad.filter((l) => l.unidad === undefined || !idsUnidadesReales.has(l.unidad));
    if (sinUnidad.length > 0) {
      buckets.push({ id: `${capacidad.id}__sin-unidad`, titulo: capacidad.nombre, logros: sinUnidad });
    }

    const unidadesCamino: UnidadCamino[] = [];

    buckets.forEach((bucket, iBucket) => {
      const idsBucket = new Set(bucket.logros.map((l) => l.id));
      const enBucket = new Map(bucket.logros.map((l) => [l.id, l]));

      // Fila local = 1 + la mayor fila de los prerrequisitos que están en la misma unidad.
      const filaLocal = new Map<LogroId, number>();
      const calcularFila = (id: LogroId, enCamino: Set<LogroId>): number => {
        const memo = filaLocal.get(id);
        if (memo !== undefined) return memo;
        // El catálogo se valida sin ciclos; por las dudas, uno no cuelga el layout.
        if (enCamino.has(id)) return 1;
        enCamino.add(id);
        const padres = (enBucket.get(id)?.prerrequisitos ?? []).filter((p) => idsBucket.has(p));
        const fila = padres.length === 0 ? 1 : 1 + Math.max(...padres.map((p) => calcularFila(p, enCamino)));
        enCamino.delete(id);
        filaLocal.set(id, fila);
        return fila;
      };
      for (const l of bucket.logros) calcularFila(l.id, new Set());

      const porFilaLocal = new Map<number, Logro[]>();
      for (const l of bucket.logros) {
        const f = filaLocal.get(l.id) ?? 1;
        porFilaLocal.set(f, [...(porFilaLocal.get(f) ?? []), l]);
      }

      let filaFinal = 0;
      const dominiosBucket: DominioId[] = [];
      for (const f of [...porFilaLocal.keys()].sort((a, b) => a - b)) {
        const grupo = porFilaLocal.get(f) ?? [];
        for (let i = 0; i < grupo.length; i += MAX_POR_FILA) {
          filaFinal++;
          const trozo = grupo.slice(i, i + MAX_POR_FILA);

          // Cada nodo busca quedar cerca de sus prerrequisitos (de cualquier unidad); si no tiene
          // ninguno ya colocado, el desempate es el orden del catálogo.
          const deseada = (logro: Logro): number | null => {
            const columnas = logro.prerrequisitos
              .map((p) => columnaDe.get(p))
              .filter((c): c is 0 | 1 | 2 => c !== undefined);
            return columnas.length === 0 ? null : columnas.reduce((a: number, b) => a + b, 0) / columnas.length;
          };
          const ordenado = [...trozo].sort((a, b) => {
            const da = deseada(a);
            const db = deseada(b);
            if (da !== db) return (da ?? Number.MAX_SAFE_INTEGER) - (db ?? Number.MAX_SAFE_INTEGER);
            return (indiceCatalogo.get(a.id) ?? 0) - (indiceCatalogo.get(b.id) ?? 0);
          });
          const slots: Array<0 | 1 | 2> =
            ordenado.length === 1
              ? [ZIGZAG[zigzagIndex++ % ZIGZAG.length] as 0 | 1 | 2]
              : ordenado.length === 2
                ? [0, 2]
                : [0, 1, 2];

          ordenado.forEach((logro, i) => {
            const columna = slots[i] ?? 0;
            columnaDe.set(logro.id, columna);
            nodos.push({ logro, seccion: capacidad.id, unidad: bucket.id, fila: filaFinal, columna });
            if (!dominiosBucket.includes(logro.dominio)) dominiosBucket.push(logro.dominio);
          });
        }
      }

      unidadesCamino.push({
        id: bucket.id,
        titulo: bucket.titulo,
        numero: iBucket + 1,
        dominios: dominiosBucket,
        filas: filaFinal,
      });
    });

    secciones.push({ capacidad: capacidad.id, titulo: capacidad.nombre, unidades: unidadesCamino });
  }

  const aristas: AristaCamino[] = [];
  for (const l of habilidades) {
    for (const p of l.prerrequisitos) {
      if (porId.has(p)) aristas.push({ desde: p, hasta: l.id });
    }
  }

  return { secciones, nodos, aristas };
}
