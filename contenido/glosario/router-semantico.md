---
titulo: Router semántico
descripcion: Enrutador que decide adónde va una pregunta comparando su embedding con ejemplos de cada ruta, sin llamar a un modelo de lenguaje.
estado: publicado
creado: 2026-12-23
categoria: contexto
ingles: Semantic router
aliases: [semantic router, enrutador semántico, enrutado por embeddings]
tags: [rag, routing]
relacionados: ["[[rag/consultas-y-routing]]", "[[patrones/04-enrutado]]", "[[glosario/embeddings]]"]
---

Un router semántico elige la ruta de una pregunta por similitud: cada ruta, como «facturación», «documentación técnica» o «charla», tiene unas cuantas frases de ejemplo, y la pregunta va a la ruta cuyos ejemplos se parecen más a ella en el espacio de [[glosario/embeddings|embeddings]]. La librería [semantic-router](https://github.com/aurelio-labs/semantic-router), de Aurelio Labs, implementa esta idea.

## En la práctica

Es el segundo escalón del enrutado, por encima de las reglas y las palabras clave y por debajo de un clasificador entrenado o de un modelo con [[glosario/salida-estructurada|salida estructurada]] ([[rag/consultas-y-routing]]). Decide en lo que tarda un embedding y una comparación, así que no añade una llamada al modelo. Necesita buenos ejemplos por ruta y un umbral de similitud: por debajo, la pregunta va a una ruta por defecto. Registra la ruta elegida en cada traza y revisa los errores con tu conjunto de evaluación.

## No confundir con

- **[[patrones/04-enrutado|Enrutado]]** en general: el patrón de mandar cada entrada a un camino distinto. El router semántico es una forma de implementarlo.

## Ver también

- [[rag/consultas-y-routing]]
- [[patrones/04-enrutado]]
- [[recetas/clasificar-y-enrutar-tickets]]
