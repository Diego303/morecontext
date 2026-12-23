---
titulo: MinerU
descripcion: Lector de documentos de OpenDataLab que convierte PDF, imágenes y Office en Markdown y JSON, con OCR, tablas y fórmulas, y localizadores por página y bloque.
estado: publicado
creado: 2026-12-23
tags: [ingesta, rag, pdf]
relacionados: ["[[rag/ingesta]]", "[[docs/modelos-abiertos/06-ingesta-de-documentos]]", "[[herramientas/docling]]", "[[herramientas/marker]]"]
categoria: ingesta
licencia: MinerU Open Source License (Apache 2.0 con condiciones adicionales)
open_source: true
lenguajes: [Python]
url: https://opendatalab.github.io/MinerU/
repositorio: https://github.com/opendatalab/MinerU
version: "4.4.6"
revisado: 2026-12-23
---

MinerU es un lector de documentos de OpenDataLab que convierte PDF complejos, imágenes escaneadas y documentos de Office en Markdown y datos estructurados. Detecta la maquetación, aplica OCR y reconstruye tablas y fórmulas. Su README lo presenta como una herramienta de línea de comandos para agentes: analiza el documento y devuelve localizadores estables, del tipo `doc:{id}/tier:{nivel}/page:{página}/block:{bloque}`, para seguir leyendo o citar una zona concreta. El README aclara que no es un framework de RAG ni una base vectorial: es la pieza de [[rag/ingesta|ingesta]].

**Licencia.** La *MinerU Open Source License* es Apache 2.0 con condiciones añadidas. Permite el uso comercial, pero exige una licencia comercial aparte si tu empresa y sus filiales superan 100 millones de usuarios activos al mes o 20 millones de dólares de ingresos mensuales, y obliga a indicar de forma visible que usas MinerU si ofreces un servicio en línea basado en él. Si incumples cualquiera de las dos, la licencia se termina. No la trates como Apache «a secas».

## Para qué sirve

- PDF con tablas, fórmulas, figuras y maquetación compleja, como artículos científicos o informes.
- Escaneos e imágenes de documentos, con OCR.
- Que un agente lea documentos largos por partes y cite la página o el bloque exactos.

## Cuándo usarla

Cuando tus documentos son difíciles y [[herramientas/docling|Docling]] o un parser de texto se quedan cortos, y la licencia encaja con tu caso. El paquete base trae ONNX Runtime y llama.cpp y funciona en CPU; también acelera con GPU de Intel, AMD y NVIDIA, y en Apple Silicon.

## Cuándo no

- Si tu asesoría no ha revisado las condiciones de la licencia, sobre todo la obligación de atribución en servicios en línea.
- Para HTML, Markdown o texto plano: no necesitas modelos de maquetación.
- Si necesitas una licencia OSI sin condiciones: [[herramientas/docling|Docling]] (código MIT) o [[herramientas/unstructured|Unstructured]] (Apache-2.0).

## Ejemplo mínimo

Los comandos del README, sin ejecutar aquí:

```bash
uv pip install -U "mineru>=4.0,<5"
mineru parse "documento.pdf" --json                      # por defecto, las 10 primeras páginas
mineru read "doc:ab12cd3/tier:standard/page:11" --json   # sigue por un localizador
```

`--json` devuelve la respuesta estructurada, con los localizadores para continuar. Para PDF e imágenes hay cuatro niveles de calidad (`flash`, `basic`, `standard` y `advanced`); Office, HTML, CSV y EPUB se analizan en local con el nivel `flash`. Prueba cualquier parser con tus documentos difíciles antes de elegir ([[rag/ingesta]]).

## Alternativas

- [[herramientas/docling]]: código MIT, maquetación, tablas y OCR.
- [[herramientas/marker]]: PDF a Markdown o JSON; código Apache-2.0 y pesos con restricciones comerciales.
- [[herramientas/unstructured]]: muchos formatos partidos en elementos con tipo.
- Comparativa con versiones y licencias: [[docs/modelos-abiertos/06-ingesta-de-documentos]].

## Enlaces

- Documentación: [opendatalab.github.io/MinerU](https://opendatalab.github.io/MinerU/)
- Repositorio y *releases*: [github.com/opendatalab/MinerU](https://github.com/opendatalab/MinerU)
- Licencia: [LICENSE.md](https://github.com/opendatalab/MinerU/blob/master/LICENSE.md)
