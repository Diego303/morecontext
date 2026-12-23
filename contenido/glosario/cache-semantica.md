---
titulo: Caché semántica
descripcion: "Guardar las respuestas y reutilizarlas cuando llega una pregunta casi idéntica, comparando por significado en lugar de por el texto exacto."
estado: publicado
creado: 2026-12-23
categoria: produccion
ingles: Semantic cache
aliases: [semantic cache, semantic caching, caché de respuestas]
tags: [rag, produccion, latencia]
relacionados: ["[[rag/produccion]]", "[[cursos/rag-a-fondo/08-mantener-el-indice]]", "[[glosario/latencia]]", "[[glosario/embeddings]]"]
---

Una caché semántica guarda las respuestas ya generadas junto al *embedding* de su pregunta. Cuando llega una pregunta nueva cuyo vector se parece lo bastante a uno guardado, devuelve esa respuesta sin buscar ni llamar al modelo. Ahorra latencia y coste en sistemas con mucho volumen y preguntas repetidas, como el soporte.

## En la práctica

Tiene dos riesgos, y los dos están en la clave. El primero son los permisos: una caché indexada solo por el texto de la pregunta entrega a un usuario la respuesta calculada para otro con más permisos, así que la clave lleva el cliente y los grupos de quien pregunta. El segundo es la frescura: la entrada caduca cuando cambian los documentos que la sostienen o la versión del índice. Y el umbral de parecido decide el resto: si es bajo, dos preguntas distintas («¿y en Portugal?») comparten respuesta. Mide los aciertos de la caché contra tu conjunto de evaluación antes de bajarlo.

## No confundir con

- **[[glosario/prompt-caching|Prompt caching]]**: el proveedor reutiliza el cálculo de un prefijo del prompt que se repite, y la respuesta se genera de nuevo. La caché semántica se salta la generación.

## Ver también

- [[rag/produccion]]
- [[cursos/rag-a-fondo/08-mantener-el-indice]]
- [[recetas/diagnosticar-fallos-de-cache]]
- [[glosario/cag]]
