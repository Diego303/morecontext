---
titulo: Parsing de documentos
descripcion: Extraer de cada documento el texto limpio y su estructura (títulos, tablas, orden de lectura) antes de trocearlo. Pone el techo de calidad de un RAG.
estado: publicado
creado: 2026-12-23
categoria: contexto
ingles: Document parsing
aliases: [parsing, parseo, parseo de documentos, document parsing, extracción de documentos]
tags: [rag, ingesta]
relacionados: ["[[rag/ingesta]]", "[[glosario/ocr]]", "[[glosario/chunking]]", "[[herramientas/docling]]"]
---

El *parsing* es el paso de la ingesta que convierte un PDF, un HTML o una presentación en texto limpio con su estructura: títulos y secciones, tablas, listas y el orden en que se lee. Lo que se pierde aquí ya no lo recupera ningún paso posterior.

## En la práctica

Es la causa de muchos fallos que parecen de búsqueda: una tabla aplanada en una línea, dos columnas mezcladas o un encabezado de página repetido en cada fragmento. Ningún [[glosario/reranking|reranker]] arregla texto desordenado. Prueba el parser con tus documentos difíciles antes de elegirlo, y guarda la estructura, porque el [[glosario/chunking|troceado]] por secciones la necesita. Los PDF escaneados necesitan además [[glosario/ocr|OCR]]. ParseBench comparó 14 métodos y ninguno fue fuerte a la vez en sus cinco dimensiones ([ParseBench](https://arxiv.org/abs/2604.08538)): elige según lo que más pese en tus documentos.

## Ver también

- [[rag/ingesta]]
- [[herramientas/docling]]
- [[herramientas/marker]]
- [[herramientas/mineru]]
- [[herramientas/unstructured]]
- [[cursos/rag-a-fondo/06-el-corpus-manda]]
