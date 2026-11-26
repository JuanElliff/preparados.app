---
# Copiar este archivo a logros/<dominio>/<id>.md. Los archivos que empiezan con "_" se ignoran.
id: dominio-nombre-corto        # permanente, igual al nombre del archivo
dominio: agua                   # id de dominios.yaml
tipo: habilidad                 # habilidad | equipo
titulo: Título visible del logro
descripcion: Una línea que dice qué hay que saber hacer o tener.
unidad: sustento-fundamentos     # opcional: la unidad del camino a la que pertenece (solo habilidad)
dificultad: 1                   # 1 a 3. Van juntas con utilidad: XP base = xpBaseDificultad × (dificultad + utilidad)
utilidad: 1                     # 1 a 3
# profundidad: 1                 # alternativa a dificultad/utilidad: XP base por profundidad (10 / 25 / 50 / 100). 1 = raíz
# xpBase: 30                    # opcional: reemplaza el XP de dificultad/utilidad o de la profundidad
prerrequisitos: []              # ids de logros: [agua-potabilizar]
itemsRequeridos: []             # equipo: lo que hay que tener. Habilidad: lo que hace falta para intentarlo
#  - item: bidon-agua           #   id de items.yaml
#    cantidad: 2
metodosPermitidos: [autodeclaracion, cuestionario]   # equipo: []. Salud: [cuestionario]
cuestionario:                   # obligatorio si metodosPermitidos incluye cuestionario
  umbral: 0.7                   # proporción de respuestas correctas para aprobar
  preguntas:
    - enunciado: ¿Pregunta?
      opciones: [Opción A, Opción B, Opción C]
      correcta: 0               # índice de la opción correcta, empieza en 0
---
