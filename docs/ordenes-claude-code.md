# Órdenes para Claude Code

Se pegan de a una, en orden, en Claude Code (VS Code) con `C:\Preparados.app` abierto. Antes de pasar a la siguiente: revisar lo que hizo, correr la app si corresponde y hacer commit.

El contexto del proyecto está en `CLAUDE.md`, que Claude Code lee solo al arrancar.

---

## 0. Puesta en marcha y git

```
Leé CLAUDE.md y los README de packages/ y contenido/. Corré npm install, npm test y npm run typecheck y decime el resultado. Después inicializá git con rama main y un .gitignore adecuado (node_modules, dist, .env), hacé el primer commit "Paquetes dominio, datos y catalogo" y agregá el remoto origin https://github.com/JuanElliff/preparados.app.git. No hagas push todavía.
```

## 1. Biblioteca "Aprendé" separada de los logros

```
Cambio de modelo: "Aprendé" deja de ser una pestaña de cada logro y pasa a ser una biblioteca de contenido aparte.

- En packages/dominio/src/tipos.ts: sacá guia y videoUrl de Logro. El cuestionario queda en el logro (es su verificación). Agregá EntradaBiblioteca { id, dominio, tipo: "guia" | "video", titulo, resumen, cuerpo? (Markdown, obligatorio si es guía), videoUrl? (obligatorio si es video), logros: LogroId[] (relacionados) } y Catalogo.biblioteca.
- validarCatalogo: ids duplicados, dominio existente, guía con cuerpo, video con videoUrl, logros relacionados existentes.
- packages/catalogo: leer contenido/biblioteca/<dominio>/<id>.md (frontmatter YAML + cuerpo Markdown), mismo criterio que los logros (archivos con "_" se ignoran, el nombre del archivo = id).
- contenido/: sacar video y cuerpo de la plantilla de logros; crear contenido/biblioteca/_plantilla.md y una entrada de EJEMPLO por dominio; actualizar contenido/README.md.
- Actualizá el fixture de tests y agregá tests para la validación nueva.
Terminá con npm test, npm run typecheck y npm run compilar en verde.
```

## 2. Duplicados al importar un respaldo

```
En packages/datos/src/reconciliar.ts, cuando un logro aparece registrado más de una vez, hoy se queda el primero. Cambialo para que se quede el de mejor verificación (mayor multiplicador según CONFIG_POR_DEFECTO.multiplicadores); a igual multiplicador, el de fecha más antigua. Actualizá el test y el README de datos.
```

## 3. Esqueleto de la PWA

```
Creá packages/app: PWA con Vite + React + TypeScript + vite-plugin-pwa, que use @preparados/dominio y @preparados/datos del workspace.
- Celular primero (diseñar para 390 px de ancho).
- El catálogo se toma de packages/catalogo/dist/catalogo.json en el build (agregá el paso de compilación al script de build).
- Funciona sin conexión: service worker que precachea la app y el catálogo.
- Manifest instalable (nombre "Preparados", íconos provisorios).
- Navegación inferior con 5 secciones: Inicio, Camino, Inventario, Aprendé, Perfil. Pantallas vacías por ahora.
- Un store de estado simple (sin librerías pesadas) que cargue y guarde con AlmacenIndexedDB y llame a resumir() del dominio.
- Scripts: dev, build, preview, test (vitest + @testing-library/react).
No implementes las pantallas todavía. Decime cómo correrla en el celular en la red local.
```

## 4. Tema visual

```
Armá el sistema visual de packages/app antes de las pantallas. Referencias en docs/referencias/ (tipografía vintage tipo rótulo western: Kanaboy y Virginia).
- Tipografía: buscá en Google Fonts 3 opciones gratuitas con licencia OFL que se parezcan a las referencias para títulos, más una tipografía legible para el texto. Mostrame las opciones y esperá que elija antes de aplicarlas. Las fuentes van incluidas en la app (sin depender de internet).
- Modo oscuro: negro y gris. Modo claro: beige de tono militar. Que siga la preferencia del sistema y se pueda cambiar en Perfil.
- Estilo rústico y táctico; nada de degradados de "app genérica".
- Definí los colores y tamaños como variables CSS en un solo archivo de tema. Contraste de texto mínimo 4.5:1 en los dos modos.
- Hacé una página /tema (solo en desarrollo) que muestre colores, tipografías, botones y el nodo de logro en sus 3 estados.
```

## 5. Onboarding

```
Implementá el onboarding de la primera apertura: elegir entorno (del catálogo), tipo de vivienda y clima (texto o lista simple), y uno o más escenarios. Guardar el perfil con AlmacenIndexedDB. Al terminar, mostrar la ruta inicial (rutaInicial del resumen) y llevar a Inicio. En iOS, si la app no está instalada, mostrar cómo agregarla a la pantalla de inicio: sin instalarla, Safari borra los datos tras 7 días sin uso.
```

## 6. Camino de logros (árbol)

```
Implementá la pantalla Camino: un solo árbol con los logros de habilidad de TODOS los dominios. Los logros de equipo NO van acá: van en Inventario.
- Estilo: camino rústico tipo ramas de árbol, que se recorre de abajo hacia arriba como Duolingo / Candy Crush. Hay bifurcaciones: un logro puede abrir varios, y uno puede necesitar varios.
- Layout: calculalo a partir del grafo de prerrequisitos (capas por profundidad, ramas agrupadas por dominio), no a mano. Escribí el algoritmo de layout como función pura con tests.
- Nodo: estado logrado / disponible / bloqueado (de estadosDeLogros), dominio y XP. Lo disponible se distingue a simple vista.
- Tocar un nodo abre el detalle del logro.
- Tiene que andar fluido con 100 logros en un celular de gama media.
Usá el catálogo de ejemplo para probarlo.
```

## 7. Detalle de logro, cuestionario y subida de nivel

```
Implementá el detalle de logro: título, descripción, dominio, XP, prerrequisitos, items que necesita y estado.
- Acciones según metodosPermitidos: "Lo sé hacer" (declararLogro con autodeclaración, 50% del XP) y "Hacer el cuestionario" (aprobarCuestionario, 100%). Si ya está autodeclarado, ofrecer mejorar con el cuestionario.
- Cuestionario: una pregunta por pantalla, resultado al final con correctas/total; si no aprueba, puede reintentar.
- Link a las entradas de la biblioteca relacionadas con el logro.
- Si el XP nuevo sube el nivel del dominio: animación de subida de nivel (número del nivel nuevo). Respetar prefers-reduced-motion.
- Mostrar los errores de las acciones (bloqueado, método no permitido, sin mejora) con texto claro.
```

## 8. Inventario

```
Implementá Inventario: lista de items del usuario con cantidad y vencimiento (solo si el item vence). Alta, edición y baja. Arriba, las alertas de vencimiento (itemsPorVencer). Abajo, los logros de equipo con su estado: cuáles cumple y qué le falta para los demás. Las notificaciones push quedan para después: en el MVP las alertas se muestran dentro de la app (Web Push necesita un servidor que las envíe).
```

## 9. Biblioteca "Aprendé"

```
Implementá Aprendé: biblioteca de contenido separada de los logros. Filtro por dominio, lista de entradas (guía o video), detalle con el Markdown renderizado o el video de YouTube embebido, y links a los logros relacionados. Sin conexión, las guías se leen igual; los videos muestran un aviso de que necesitan internet.
```

## 10. Inicio

```
Implementá Inicio con resumir(): % de preparación por escenario elegido, nivel y progreso de XP por dominio, 3 recomendaciones (con acceso directo al logro) y alertas de vencimiento. Todo en una pantalla de celular sin scroll largo.
```

## 11. Perfil y respaldo

```
Implementá Perfil: cambiar entorno, vivienda, clima y escenarios; cambiar tema claro/oscuro; exportar respaldo (descarga un .json con exportarRespaldo); importar respaldo (importarRespaldo, mostrar los avisos y pedir confirmación antes de reemplazar los datos actuales); borrar todos los datos con doble confirmación. Pedí almacenamiento persistente con pedirAlmacenamientoPersistente al guardar el primer logro.
```

## 12. Revisión final del MVP

```
Revisá el MVP completo contra CLAUDE.md y la spec: tests y typecheck en verde, build de producción, Lighthouse (PWA instalable, accesibilidad, rendimiento en móvil), funcionamiento sin conexión, y un recorrido completo en el celular: onboarding → declarar un logro → aprobar un cuestionario → subir de nivel → cargar inventario → exportar e importar el respaldo. Dame la lista de problemas encontrados antes de corregir nada.
```

## 13. Publicar en GitHub

```
Preparemos la publicación en https://github.com/JuanElliff/preparados.app (repo público).
1. Revisá que no haya secretos, datos personales ni archivos innecesarios en el historial ni en el árbol.
2. Creá un README.md en la raíz: qué es la app, estado (MVP en desarrollo), cómo correrla, estructura del monorepo y cómo cargar contenido.
3. Proponeme 2 o 3 licencias posibles para el código (y si conviene una distinta para el contenido de contenido/), con una línea sobre qué implica cada una. Esperá mi elección y agregá el archivo LICENSE.
4. Recién con mi OK: git push -u origin main.
```

## 14. Publicación automática en GitHub Pages

```
Configurá la publicación de packages/app en GitHub Pages, en https://juanelliff.github.io/preparados.app/
- Workflow de GitHub Actions que en cada push a main: instala, corre npm test y npm run typecheck, compila el catálogo, hace el build de la app y la publica en Pages. Si fallan los tests, no publica.
- Ruta base de Vite, manifest (start_url, scope) y service worker ajustados a /preparados.app/.
- Que la navegación interna funcione al recargar cualquier pantalla en Pages.
- Decime qué tengo que activar en la configuración del repo (Settings > Pages) y si hace falta algún permiso del workflow.
No hagas push: lo hago yo o te lo pido.
```

## 15. Camino único, capacidades, colores y pestañas

```
Orden 15. Leé CLAUDE.md, docs/CONTEXT.md, docs/MEMORY.md y docs/revision-mvp.md (punto 6). Esta orden cambia el diseño del Camino, agrega "capacidades" que agrupan dominios, suma colores y mejora las pestañas. El contenido sigue siendo de EJEMPLO: no inventes contenido real (logros, guías, cuestionarios). Si para probar hace falta, ajustá los prerrequisitos de los logros de EJEMPLO o sumá logros marcados como EJEMPLO. No agregues dominios nuevos: el MVP sigue con Agua, Comida y Salud.

OK del autor para actualizar docs/CONTEXT.md con las decisiones de esta orden (sección "Decisiones del autor" de abajo).

Trabajá por etapas. Al terminar cada una: npm test y npm run typecheck en verde, y un commit con un mensaje claro. Si algo de esta orden choca con el código o con una decisión de MEMORY.md, frená y preguntá.

=== Decisiones del autor (2026-11-26) ===
1. Camino: UN solo camino serpenteante estilo Duolingo, ordenado por dependencias (lo básico arriba, lo que depende de otras cosas más abajo). Se ramifica cuando hay logros independientes (nodos lado a lado) y se vuelve a unir cuando un logro requiere varios anteriores. Los prerrequisitos pueden cruzar dominios (ej. futuro: "potabilizar agua hirviendo" requiere "fuego sin gas"). Reemplaza al árbol actual con una franja de columnas por dominio. Esto resuelve el punto 6 de la revisión del MVP.
2. Se ve todo el camino por delante, con los nodos bloqueados visibles (candado, apagados) y tocables para ver qué les falta (como ya funciona).
3. Zoom en la pantalla del Camino.
4. Capacidades: los 9 dominios se agrupan en 4 capacidades, que son las secciones del camino. El dominio queda como etiqueta de color en cada logro.
   - sustento: Agua, Comida, Cultivo
   - abrigo-energia (Abrigo y energía): Fuego, Refugio
   - cuidado: Salud, Seguridad
   - orientacion: Comunicación, Navegación
   El esquema anterior (9 dominios sin agrupar) queda registrado en MEMORY.md por si hay que volver atrás.
5. Unidades: grupos de 2 o 3 logros (más si es muy complejo), con encabezado, como en Duolingo. No se saltean unidades. Cofres: NO en esta orden (sin definir).
6. Colores: agregar marrón a la paleta. Un color por dominio, solo como detalle (borde o marca del nodo, franja o chip), nunca como color principal ni de fondo grande. Mantener lo minimalista y la estética rústica/táctica (superficies planas, bordes finos).
7. Pestañas inferiores más señalizadas: la activa con color de fondo y texto contrastado. Sin íconos por ahora.
8. XP: cada habilidad tiene dificultad y utilidad, cargadas a mano por el autor.

=== Decisiones provisorias (van a "Decisiones provisorias" de MEMORY.md, el autor las confirma después) ===
- Nivel: sigue siendo por dominio (como hoy). Pendiente: por dominio, por capacidad o ambos.
- XP de habilidad = xpBaseDificultad × (dificultad + utilidad), con dificultad y utilidad de 1 a 3 y xpBaseDificultad = 10 en config.ts (da 20 a 60). Si un logro no tiene dificultad y utilidad, se usa la regla actual por profundidad. xpBase explícito sigue mandando sobre todo.
- La relevancia según escenario y lugar NO cambia el XP: sigue siendo el peso actual (entorno + escenarios), que ordena recomendaciones y pesa en el % de preparación.
- Unidades: las define el catálogo (no se arman solas).

=== Etapa 1 · Modelo y catálogo (packages/dominio, packages/catalogo, contenido/) ===
- tipos.ts: nuevo tipo CapacidadId y interface Capacidad { id, nombre, orden }. Dominio suma capacidad: CapacidadId. Nueva interface Unidad { id, capacidad, titulo, orden }. Catalogo suma capacidades y unidades. Logro suma unidad?: UnidadId, dificultad?: 1|2|3, utilidad?: 1|2|3. profundidad pasa a ser opcional (el layout ya no la usa; queda para el XP de respaldo).
- config.ts: xpBaseDificultad = 10. xp.ts: aplicar la regla provisoria de arriba. Tests para los tres casos (dificultad+utilidad, solo profundidad, xpBase).
- validarCatalogo: capacidad del dominio existe; unidad del logro existe; dificultad y utilidad en 1..3 y van juntas (una sin la otra es error); sin ciclos de prerrequisitos (incluso entre dominios); un logro no puede estar en una unidad anterior a la de alguno de sus prerrequisitos.
- contenido/: crear capacidades.yaml con las 4 capacidades (ids permanentes), sumar capacidad a dominios.yaml, crear unidades.yaml con unidades de EJEMPLO, actualizar los logros de EJEMPLO (unidad, dificultad, utilidad) para que el camino tenga al menos una ramificación y una unión, y un prerrequisito entre dominios distintos. Actualizar _plantilla.md y contenido/README.md. Subir la versión del catálogo.
- packages/datos: confirmar que la reconciliación con el catálogo nuevo no pierde datos del usuario (test).

=== Etapa 2 · Layout del camino (packages/app/src/camino/layout.ts) ===
Reescribir como función pura, con tests (test/camino-layout.test.ts):
- Entrada: catálogo. Salida: secciones (una por capacidad con logros de habilidad, en orden; las capacidades sin logros no aparecen) → unidades (en orden) → filas → nodos, más las aristas de prerrequisitos.
- Dentro de una unidad, la fila de un logro = 1 + la mayor fila de sus prerrequisitos en la misma unidad (orden topológico). Logros de la misma fila van lado a lado (ramificación). Máximo 3 nodos por fila a 390 px; si hay más, se parten en filas consecutivas.
- Las filas de un solo nodo se desplazan en zigzag (izquierda, centro, derecha, centro…) para el efecto serpenteante.
- Aristas: de cada prerrequisito a su logro, aunque esté en otra unidad, otra sección u otro dominio. Una unión = varias aristas que llegan al mismo nodo.
- El camino se lee de arriba hacia abajo (lo básico arriba).
- Tests: ramificación, unión, prerrequisito entre dominios, zigzag, más de 3 nodos en una fila, capacidad vacía omitida, catálogo sin unidades.

=== Etapa 3 · Pantalla Camino (pantallas/Camino.tsx) ===
- Secciones por capacidad con título (Rye) y plegables; recordar en localStorage cuáles están plegadas.
- Encabezado de unidad estilo Duolingo: bloque con título y número de unidad, en marrón, con chips de color de los dominios que contiene.
- Nodos redondos: logrado (relleno, tilde), disponible (resaltado, el próximo con un rótulo "EMPEZÁ"), bloqueado (apagado, candado). Marca de color del dominio en el borde o un punto. Todos tocables (como hoy).
- Ramas en SVG: logradas con trazo lleno, el resto punteadas y apagadas.
- Zoom: gesto de pellizco y botones + / − / restablecer (mínimo 0,5, máximo 1,5), con transform CSS. Mantener el scroll recordado al volver del detalle de un logro. Respetar prefers-reduced-motion.
- Al entrar, scroll automático al próximo nodo disponible.
- Accesibilidad: nodos con aria-label (título, dominio, estado), botones de zoom con nombre, toque mínimo 44 px.
- Actualizar test/camino.test.tsx.

=== Etapa 4 · Colores (tema.css) ===
- Sumar en los tres bloques (sistema, claro, oscuro): --marron, --marron-texto (texto sobre marrón) y un color por dominio (--dominio-agua, --dominio-comida, --dominio-salud; dejar comentados los otros 6 para fase 2). Tonos apagados, coherentes con beige militar (claro) y negro/gris (oscuro).
- Exponer el color del dominio vía una variable por nodo (ej. style --color-dominio) mapeada por id, con un color de respaldo si el dominio no tiene uno.
- Detalles gráficos sobrios: separadores con trazo doble fino, encabezados de unidad con borde marrón. Nada de degradados ni sombras blandas.
- Contraste: texto sobre marrón ≥ 4,5:1; marcas de dominio y bordes ≥ 3:1 contra la superficie (no texto). Extender test/tema.test.ts y test/tema-colores.test.ts.

=== Etapa 5 · Pestañas (NavegacionInferior.tsx, estilos.css) ===
- Pestaña activa: fondo --marron (o --acento si da mejor contraste, elegí y anotalo), texto --marron-texto, en negrita. Inactivas: texto suave, separador fino entre pestañas, borde superior de la barra más marcado (--trazo-fuerte).
- Mantener aria-current y el toque mínimo. Test de que la activa se distingue.

=== Etapa 6 · Docs ===
- docs/CONTEXT.md: reemplazar "árbol con ramas por dominio" por el camino único; agregar capacidades, unidades, dificultad/utilidad, colores por dominio como detalle y pestañas. Fecha 2026-11-26.
- docs/MEMORY.md: Estado actual, Decisiones provisorias (las de arriba + las que tomes), Abiertos (nivel por dominio/capacidad, cofres, criterio de unidades, fórmula final de XP, interfaz tipo Clash of Clans para más adelante), y una sección "Esquemas descartados" con: 9 dominios sin agrupar, una columna por dominio con cruces, y el layout anterior (capa = profundidad, franja de columnas por dominio). Línea en la bitácora. Marcar el punto 6 de revisión-mvp.md como resuelto por esta orden.
- Agregar esta orden como "15" al final de docs/ordenes-claude-code.md.

=== Etapa 7 · Ejecutar para probar ===
- npm install, npm test, npm run typecheck, compilar el catálogo (cd packages/catalogo && npm run compilar) y npm run build en packages/app: todo en verde.
- Levantar la app para que el autor la pruebe: cd packages/app && npm run dev -- --host. Pasame la URL local y la de red (para abrirla desde el celular en el mismo wifi).
- Recorré vos el camino a 390 px de ancho: ramificación, unión, nodos bloqueados por delante, zoom, plegar secciones, pestaña activa, en modo claro y oscuro. Si podés, sacá capturas.
- Al final: resumen corto de qué cambió, decisiones provisorias nuevas y qué quedó pendiente. No hagas push.
```
