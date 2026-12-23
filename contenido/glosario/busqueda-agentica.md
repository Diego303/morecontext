---
titulo: Búsqueda agéntica
descripcion: "Un agente encuentra la información con herramientas como grep, glob, búsqueda semántica o leer un fichero, y encadena búsquedas, en lugar de consultar una vez un índice."
estado: publicado
creado: 2026-12-23
categoria: agentes
ingles: Agentic search
aliases: [agentic search, búsqueda con herramientas, grep agéntico]
tags: [rag, agentes]
relacionados: ["[[rag/agentico]]", "[[glosario/rag-agentico]]", "[[glosario/divulgacion-progresiva]]", "[[sistemas/agente-de-codigo]]"]
---

La búsqueda agéntica es recuperar dejando que el modelo decida cómo buscar: tiene herramientas como grep, glob, búsqueda semántica, leer un documento entero o listar un directorio, y las encadena. Encuentra una función, la lee y sigue sus llamadas. El índice deja de ser la única vía al conocimiento y pasa a ser una herramienta más.

## En la práctica

El caso más citado es Claude Code: su equipo probó bases vectoriales locales para buscar en el código y se quedó con glob y grep guiados por el modelo, porque los índices se quedaban viejos y los permisos se complicaban. En código funciona porque los símbolos exactos importan, el código cambia sin parar y la estructura de ficheros ya hace de índice. Tiene límites: grep no entiende paráfrasis, y en corpus grandes de texto libre la búsqueda semántica sigue haciendo falta. El patrón maduro le da al agente varias herramientas y una condición de parada, porque cada búsqueda es un paso más del [[glosario/bucle-agentico|bucle]].

## No confundir con

- **[[glosario/rag-agentico|RAG agéntico]]**: el concepto general de un agente que decide cuándo y dónde recuperar. La búsqueda agéntica es su forma sin índice, con herramientas de exploración.

## Ver también

- [[rag/agentico]]
- [[rag/fronteras]]
- [[glosario/deep-research]]
- [[glosario/busqueda-federada]]
- [[biblioteca/browsecomp-plus]]
