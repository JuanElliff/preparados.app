# Memoria de trabajo

Estado actual, decisiones tomadas en el camino y bitácora. La actualiza quien trabaja (Claude Code o Claude en el chat) al terminar cada tarea. Lo de arriba se reescribe; la bitácora solo crece.

## Estado actual

- Paquetes listos con tests: `dominio` (reglas), `datos` (persistencia y respaldo), `catalogo` (compila `contenido/`).
- `contenido/` tiene solo contenido de EJEMPLO, más `contenido/biblioteca/` con una entrada por dominio. Suma `capacidades.yaml` (las 4 secciones del camino) y `unidades.yaml` (grupos de 2-3 logros con encabezado).
- `packages/app` tiene el MVP completo: onboarding, Camino (un solo camino por secciones/unidades, con layout propio y tests), detalle de logro con cuestionario, Inventario, Aprendé (lector de Markdown propio, sin librería), Inicio y Perfil con respaldo.
- Tema visual en `packages/app/src/tema.css`: Rye para títulos y Bitter para el texto, empaquetadas en `src/fuentes/`; claro beige militar y oscuro negro y gris, más marrón (encabezados de unidad) y un color por dominio (Agua, Comida, Salud; los otros 6, comentados para fase 2) como detalle.
- Hechas las órdenes 0 a 15 de `docs/ordenes-claude-code.md`.
- Revisión del MVP (`docs/revision-mvp.md`): corregidos los puntos 1 a 11 y 13, con tests donde correspondía (el 6 lo resolvió la orden 15). El 12 (dos pestañas abiertas se pisan) queda anotado, sin corregir.
- Orden 15 (2026-11-26): el camino pasa de un árbol con una franja de columnas por dominio a UN solo camino serpenteante por secciones (capacidades) y unidades, con zoom (solo a pellizco, sin controles en pantalla) y secciones plegables. Los 9 dominios se agrupan en 4 capacidades (sustento, abrigo-energía, cuidado, orientación); el dominio queda como un punto de color en el nodo (no en el borde: ahí lo pisa el color del estado). Dificultad y utilidad (1 a 3, a mano) pasan a definir el XP cuando están; profundidad queda como regla de respaldo. Pestañas inferiores más señalizadas. Verificado con Playwright en un navegador real (no solo con los tests).
- `public/robots.txt` bloquea la indexación (`Disallow: /`) hasta el lanzamiento, y todas las pantallas muestran el cartel "Versión de prueba · contenido de ejemplo".
- Licencias puestas: MIT para el código, CC BY-SA 4.0 para `contenido/`.
- Publicado en GitHub: https://github.com/JuanElliff/preparados.app, repo **público**, rama `main`. GitHub Pages activado (Settings → Pages → Source: GitHub Actions). La historia se reescribió una vez para sacar las imágenes de referencia de tipografías de los commits viejos; quedan solo en el disco del autor.
- Próximo paso: cargar el contenido real (hoy todo es EJEMPLO) y definir los cofres y el criterio de unidades.

## Decisiones provisorias (pendientes de confirmar por el autor)

Viven en `packages/dominio/src/config.ts` o en el código indicado.

| Tema | Valor actual |
| --- | --- |
| XP por profundidad | 10 / 25 / 50 / 100 (calibrar con los logros reales) |
| Tope de equipo | 25% del XP máximo del dominio según el catálogo |
| Items vencidos | cuentan para los logros |
| Equipo con prerrequisitos pendientes | bloqueado aunque se tenga el item |
| Sin escenarios elegidos | peso = solo el del entorno |
| Desempate de recomendaciones | orden del catálogo |
| Alertas de vencimiento | 30 días de anticipación |
| Fórmula del % de preparación | promedio ponderado de la cobertura por dominio (spec) |
| XP de habilidad | `xpBaseDificultad × (dificultad + utilidad)` cuando el logro tiene las dos (dificultad y utilidad de 1 a 3, `xpBaseDificultad = 10` en `config.ts`, da 20 a 60); si no, la regla por profundidad de arriba. `xpBase` explícito manda sobre las dos. |
| Relevancia por escenario y lugar | no cambia el XP: sigue siendo el peso (entorno + escenarios) que ordena recomendaciones y pesa en el % de preparación |
| Unidades del camino | las define el catálogo (no se arman solas); no se saltean |

## Abiertos

- Salud y Seguridad: ¿los logros de conocimiento admiten autodeclaración o solo cuestionario? (hoy: solo cuestionario).
- Vivienda y clima: ¿modifican los pesos o solo filtran logros?
- Umbral de aprobación de los cuestionarios (hoy 0,7 en los ejemplos).
- Mecánicas propuestas para fase 2: vencido, oxidado, desafíos de escenario, simulacros, cofres (sin definir, orden 15).
- Nivel: ¿por dominio (como hoy), por capacidad, o ambos?
- Criterio para armar las unidades (hoy el autor las define a mano, sin una regla).
- Fórmula final de XP (dificultad/utilidad son provisorias, a calibrar con los logros reales).
- Interfaz tipo Clash of Clans (mapa en vez de camino lineal) para más adelante, mencionada por el autor sin decidir nada todavía.
- Aristas del camino que cruzan de sección (capacidad): hoy quedan en los datos (`aristas` del layout) pero la pantalla no dibuja la curva si el prerrequisito cae en otra sección colapsable; no pasa con el catálogo de EJEMPLO actual, pero va a pasar cuando haya un prerrequisito real entre, por ejemplo, Agua (sustento) y Fuego (abrigo-energía).

## Esquemas descartados

Por si hay que volver atrás.

- **9 dominios sin agrupar** (antes de la orden 15): el camino no tenía secciones por capacidad; cada dominio era una franja propia. Se descartó porque con más de 3 dominios no entraba en 390 px (punto 6 de `docs/revision-mvp.md`).
- **Una columna por dominio, con cruces**: variante intermedia considerada y descartada antes de llegar al camino único serpenteante, por la misma razón de ancho y porque no se leía como "un solo camino".
- **Layout anterior (capa = profundidad, franja de columnas por dominio)**: `calcularCamino(logros, dominios)` ubicaba cada logro en una capa igual a la mayor entre su `profundidad` y la de sus prerrequisitos, dentro de la franja de columnas fija de su dominio. Reemplazado en la orden 15 por secciones (capacidad) → unidades (del catálogo) → filas → nodos en un slot de 3 (izquierda/centro/derecha), con `calcularCamino(catalogo)`.

## Bitácora

Formato: `- AAAA-MM-DD · quién · qué se hizo / decidió`.

- 2026-11-18 · chat · Definida la idea, el MVP y la spec v0.1.
- 2026-11-18 · chat · Creados `packages/dominio`, `packages/datos`, `packages/catalogo` y `contenido/` con ejemplos.
- 2026-11-18 · autor · Salud reemplaza a Seguridad en el MVP. Aprendé pasa a ser biblioteca aparte. Logros de equipo solo en Inventario. Camino único en árbol con todos los dominios. Oscuro negro y gris. Niveles solo con número.
- 2026-11-18 · autor · Un entorno no desaparece del catálogo: los ids son permanentes.
- 2026-11-18 · chat · Escritos `CLAUDE.md`, `docs/CONTEXT.md`, este archivo y las órdenes para Claude Code.
- 2026-11-18 · claude-code · Orden 0: `npm install`, tests y typecheck en verde; git inicializado y primer commit.
- 2026-11-18 · claude-code · Orden 1: "Aprendé" pasa a `Catalogo.biblioteca` (`EntradaBiblioteca`: guía o video) y a `contenido/biblioteca/<dominio>/<id>.md`. Los logros ya no llevan `guia` ni `videoUrl`. Decidido: el compilador da error si un archivo de logro tiene texto después del `---`, para que no quede contenido muerto.
- 2026-11-18 · claude-code · Orden 2: ante logros duplicados en un respaldo queda el de mejor verificación y, a igual multiplicador, el más antiguo (antes quedaba el primero).
- 2026-11-18 · claude-code · Orden 3: creado `packages/app` (Vite + React + vite-plugin-pwa). Decidido: el catálogo se copia a `public/catalogo.json` antes de `dev` y `build` y se lee con fetch (no se empaqueta en el JS); navegación con hash propia en vez de router; la tienda reconcilia el guardado cuando cambió la versión del catálogo. Los iconos provisorios se generan con un script.
- 2026-11-18 · autor · Tipografías elegidas: Rye para los títulos y Bitter para el texto. Opciones comparadas en https://claude.ai/code/artifact/a14067af-5e21-4928-b456-e8ca9fb0cb71
- 2026-11-18 · claude-code · Orden 4: tema en un solo archivo (`src/tema.css`), modo claro beige militar y oscuro negro y gris, con conmutador en Perfil (preferencia del dispositivo en localStorage, no va al respaldo) y página `#/tema` solo en desarrollo. Un test verifica 4,5:1 de contraste en los dos modos.
- 2026-11-18 · claude-code · Orden 5: onboarding en 3 pasos más la pantalla de cierre con `rutaInicial`. Decidido: vive en la ruta `#/bienvenida` (sin pestaña y sin navegación inferior) para que la pantalla final sobreviva al guardado; vivienda y clima son texto libre, para no inventar una taxonomía que después choque con la del autor; el aviso de instalar en iOS sale solo en iPhone/iPad sin instalar.
- 2026-11-18 · claude-code · Orden 6: pantalla Camino. Decidido: el layout es una función pura (capa = la mayor entre la profundidad del catálogo y la de sus prerrequisitos; cada dominio ocupa su franja de columnas, con una columna de aire entre ramas) y la pantalla solo la pasa a píxeles; las ramas se dibujan en SVG y los nodos son botones; los bloqueados también se pueden tocar, para ver qué les falta.
- 2026-11-18 · claude-code · Orden 7: detalle de logro con "Lo sé hacer" y cuestionario, errores en castellano y cartel de subida de nivel. Decidido: las acciones viven en la tienda (`declarar`, `responderCuestionario`), que persiste y avisa si el dominio subió de nivel comparando el resumen de antes y el de después; los links a la biblioteca apuntan a `#/aprende/<id>`, que empieza a funcionar en la orden 9.
- 2026-11-18 · claude-code · Orden 8: pantalla Inventario. Decidido: la baja se hace desde el formulario del item (tocar la fila, después "Quitar"), para que no se borre de un toque; se pueden cargar varias entradas del mismo item con distinto vencimiento; cada logro de equipo muestra a la vez los prerrequisitos pendientes y los items que faltan. La tienda ahora expone `hoy` para que las pantallas usen la misma fecha que el resumen.
- 2026-11-18 · claude-code · Orden 9: pantalla Aprendé. Decidido: en vez de sumar una librería de Markdown, un lector propio (`src/biblioteca/markdown.ts`) que devuelve bloques y se dibuja con elementos de React, sin inyectar HTML; acepta títulos, párrafos, listas, énfasis y links http(s), y está documentado en `contenido/README.md`. Los videos se embeben desde youtube-nocookie y sin conexión muestran un aviso.
- 2026-11-18 · claude-code · Orden 10: pantalla Inicio, toda con `resumir()`. Cuatro tarjetas cortas (preparación, dominios, recomendaciones, vencimientos) con barras accesibles (`role="progressbar"`); la tarjeta de vencimientos solo aparece si hay algo por vencer.
- 2026-11-18 · claude-code · Orden 11: Perfil con edición del perfil, respaldo y borrado. Decidido: los cambios del perfil se guardan al toque (sin botón de confirmar); la importación muestra fecha, cuántos logros e items trae y los avisos antes de reemplazar; el borrado pide una segunda confirmación en la misma pantalla; `pedirAlmacenamientoPersistente` se llama desde la tienda cuando se registra el primer logro.
- 2026-11-18 · claude-code · Orden 12: revisión del MVP. Tests (114), typecheck y build en verde; Lighthouse local 100/100/100/91 en escritorio y 98/100/100/91 en móvil. Los 13 problemas encontrados quedaron en `docs/revision-mvp.md` sin tocar nada, como pedía la orden. Falta el recorrido en el celular y la prueba sin conexión real.
- 2026-11-18 · claude-code · Órdenes 13 y 14: README de la raíz, revisión de secretos (limpio), LICENSE MIT y `contenido/LICENSE` CC BY-SA 4.0, y el workflow de GitHub Pages. Decidido con el autor: las imágenes promocionales de Kanaboy y Virginia salen del repo. La ruta base sale de `VITE_BASE` (local `/`, Pages `/preparados.app/`), de donde salen también el manifest y el service worker. Sin push.
- 2026-11-18 · autor · Permiso por única vez para el push. Hecho: `git remote add origin` + `git push -u origin main` (9bf641e).
- 2026-11-19 · autor · Repo público, GitHub Pages activado (Settings → Pages → Source: GitHub Actions).
- 2026-11-19 · claude-code · Reescrita la historia para sacar las imágenes de referencia de los commits viejos (`filter-branch` + `push --force`, con permiso explícito del autor). Rama `respaldo-con-referencias` conserva la historia original en el repo local.
- 2026-11-19 · autor · Pidió corregir de la revisión del MVP los puntos 1, 2, 3, 4, 5, 7, 8, 9 y 10 (con tests), agregar en el 11 un `robots.txt` que no indexe y un cartel de "versión de prueba", dejar el 6 para después y el 12 solo anotado, ordenar `docs/MEMORY.md` y borrar la rama `respaldo-con-referencias`.
- 2026-11-19 · claude-code · Corregidos los 10 puntos pedidos de la revisión (uno por uno, con tests): avisos de reconciliación visibles y descartables; vivienda y clima en Perfil guardan recién tras una pausa o al salir del campo; `ErrorBoundary` nuevo que atrapa errores de render y manda a Inicio; la tienda recalcula sola cada 5 minutos y al volver a la pestaña; el aviso de instalar en iOS también se ve desde Perfil (antes solo al final del onboarding); el Camino recuerda el scroll al volver del detalle de un logro; en Inventario ya se puede cambiar el item al editar; fallback de color sólido para `color-mix()` (Safari viejo); `theme-color` dinámico con dos `<meta>` por preferencia del sistema en `index.html` más uno que agrega `tema.ts` cuando se elige a mano. `robots.txt` con `Disallow: /` y cartel fijo "Versión de prueba · contenido de ejemplo" en todas las pantallas. Borrada la rama local `respaldo-con-referencias`.
- 2026-11-26 · autor · Orden 15: camino único serpenteante con capacidades y unidades (resuelve el punto 6 de la revisión), colores por dominio y marrón, pestañas más señalizadas, dificultad/utilidad para el XP. OK explícito para actualizar `docs/CONTEXT.md` con estas decisiones.
- 2026-11-26 · claude-code · Orden 15, etapa 1: `Capacidad`, `Unidad`, `Dominio.capacidad` y `Logro.unidad/dificultad/utilidad` en el modelo; `profundidad` pasa a opcional y queda de XP de respaldo. `rutaInicial` pasa a mirar `prerrequisitos.length === 0` en vez de `profundidad === 1`, para no depender de un campo ahora opcional. `validarCatalogo` chequea capacidad/unidad existentes, dificultad y utilidad juntas y en 1..3, y que un logro no quede en una unidad anterior a la de sus prerrequisitos. `contenido/`: `capacidades.yaml`, `unidades.yaml` de EJEMPLO, y los logros de EJEMPLO reorganizados con una ramificación, una unión y un prerrequisito entre Agua y Comida (ambos en la capacidad sustento). Versión del catálogo a 0.2.0.
- 2026-11-26 · claude-code · Orden 15, etapas 2 y 3: `calcularCamino` reescrito como función pura que entra el catálogo completo y sale secciones (capacidad) → unidades (en su orden, con un cajón "sin unidad" de respaldo) → filas → nodos en un slot de 3 (izquierda/centro/derecha); fila = 1 + la mayor fila de los prerrequisitos en la misma unidad; más de 3 nodos por fila se parte en filas consecutivas; las filas de un solo nodo zigzaguean. `Camino.tsx`: secciones plegables (recordadas en localStorage), encabezado de unidad con número y chips de dominio, candado en lo bloqueado, rótulo "Empezá" en el próximo disponible, zoom (pellizco y botones, 50%-150%) y scroll recordado / automático al próximo disponible. Decidido: las ramas solo se dibujan entre nodos de la misma sección; una arista entre secciones queda en los datos pero sin curva (anotado en Abiertos).
- 2026-11-26 · claude-code · Orden 15, etapa 4: colores `--marron`/`--marron-texto` y `--dominio-agua/comida/salud` en los tres bloques del tema (los otros 6 dominios, comentados). Los chips de dominio llevan su propio fondo (`--superficie`) en vez de ir directo sobre el marrón, porque los tonos de dominio no llegaban a 3:1 contra un marrón tan cercano en matiz.
- 2026-11-26 · claude-code · Orden 15, etapa 5: pestaña activa con fondo `--acento` y texto `--acento-texto` en negrita (se eligió `--acento` sobre `--marron` por mejor contraste: 8,07:1 y 9,40:1 contra 7,16:1 y 7,70:1, claro y oscuro); trazo superior de la barra más marcado y separador fino entre pestañas.
- 2026-11-26 · autor · Primer despliegue del Camino en GitHub Pages: se veía roto en el celular (encabezado de unidad angosto y superpuesto con los nodos, "EMPEZÁ" pisando los chips, ramas invisibles) y pidió sacar los botones de zoom (+/−/porcentaje): zoom solo a pellizco, sin controles en pantalla.
- 2026-11-26 · claude-code · Corregido con Playwright (Chromium real, no solo jsdom): la causa era `margin: 0 auto` en `.camino-seccion__lienzo`, un flex item en columna — los márgenes automáticos en el eje cruzado desactivan el `stretch` de flexbox, así que el lienzo colapsaba a ancho 0 y todo el contenido (nodos, ramas, encabezados) se amontonaba centrado en un punto. Cambiado a `width: 100%`. De paso: el encabezado de unidad pasa a alto fijo (76px, dos líneas explícitas en vez de un `flex-wrap` impredecible) para que coincida con lo que el layout reserva; el rótulo "Empezá" se movió de arriba de la marca (pisaba el encabezado) a abajo del título (ahí sobra espacio dentro de la fila); el color de dominio pasó del borde del nodo (lo pisaba el color de estado) a un punto en la esquina. Sacados los botones de zoom: queda solo el pellizco de dos dedos. Instalado Playwright como devDependency de `packages/app` para verificar cambios visuales en un navegador real antes de avisar que algo está listo — lección aprendida: los tests en jsdom no corren layout real y no hubieran mostrado este bug.
- 2026-11-26 · autor · Visto el despliegue corregido, pidió además afinar las pestañas inferiores antes de pasar al contenido de los dominios; eligió, entre varias opciones, sacar el bloque de fondo sólido por algo más sutil y sumar un ícono por pestaña.
- 2026-11-26 · claude-code · Pestañas: el bloque de fondo de borde a borde de la activa se reemplaza por una barrita de 3px arriba (`--acento`) más el ícono y el texto en `--acento`. Un ícono lineal simple (trazo, `currentColor`, sin librerías ni emojis) por pestaña: casa (Inicio), una bifurcación de dos nodos (Camino, el mismo dibujo que una ramificación del camino), una caja (Inventario), un libro (Aprendé), una persona (Perfil). Verificado con Playwright en claro y oscuro.
- 2026-11-26 · claude-code · Sumados 12 logros de EJEMPLO más (4 por dominio) para ver los tres caminos con más volumen: Agua y Comida llegan a 4 unidades cada uno dentro de "sustento" (7 y 6 logros de habilidad), Salud a 4 unidades en "cuidado" (6 logros, todos por cuestionario, como marca la regla del dominio). De paso quedó un caso real de más de 3 nodos en una fila de la unidad "A mitad de camino" de sustento (se parte en dos filas, como corresponde) y una unión 2×2 en "Un paso más". Versión del catálogo a 0.3.0; `packages/catalogo/test/compilar.test.ts` actualizado a los conteos nuevos (23 logros, 8 unidades). Todo sigue EJEMPLO: lo reemplaza el autor.
