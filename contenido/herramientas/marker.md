---
titulo: marker
descripcion: Convierte PDF y otros documentos a Markdown, JSON, HTML o fragmentos con modelos propios y OCR. Código Apache-2.0 y pesos con licencia OpenRAIL-M modificada.
estado: publicado
creado: 2026-12-23
tags: [ingesta, rag, pdf]
relacionados: ["[[rag/ingesta]]", "[[docs/modelos-abiertos/06-ingesta-de-documentos]]", "[[herramientas/docling]]", "[[herramientas/mineru]]"]
categoria: ingesta
licencia: Código Apache-2.0; pesos con OpenRAIL-M modificada
open_source: true
lenguajes: [Python]
url: https://www.datalab.to
repositorio: https://github.com/datalab-to/marker
version: "2.2.1"
revisado: 2026-12-23
---

marker convierte PDF a Markdown, JSON, HTML o directamente en fragmentos, con modelos propios para la maquetación, las tablas y el OCR. Con el paquete completo también lee otros formatos de documento. Lo mantiene Datalab, que vende además una API y una versión para instalar en tus servidores. La versión comprobada es la 2.2.1, del 7 de diciembre de 2026, y pide Python 3.10 o posterior y PyTorch.

**Licencia.** Son dos. El **código** es Apache-2.0, libre también para uso comercial. Los **pesos de los modelos** tienen una licencia AI Pubs Open Rail-M modificada: según el README, son gratuitos para investigación, uso personal y *startups* por debajo de 5 millones de dólares de financiación o ingresos. Por encima, el uso comercial de los pesos necesita una licencia de pago. Sin los pesos, marker no convierte nada.

## Para qué sirve

- La [[rag/ingesta|ingesta]] de PDF difíciles para un RAG, con salida en Markdown limpio o en JSON con la estructura.
- Sacar fragmentos listos para indexar con `--output_format chunks`.
- Subir la calidad con un modelo de lenguaje: con `--use_llm`, un LLM ayuda a unir tablas entre páginas, dar formato a las tablas, convertir fórmulas en línea y extraer valores de formularios. Admite Gemini, Claude, APIs compatibles con OpenAI, Azure, Vertex, OpenRouter u Ollama.

## Cuándo usarla

Cuando necesitas buena calidad en PDF difíciles y estás dentro del umbral de su licencia de pesos, o vas a pagarla. El README publica comparativas propias frente a otros parsers; son del fabricante, así que prueba con tus documentos antes de decidir ([[rag/ingesta]]).

## Cuándo no

- En una empresa por encima del umbral de la licencia sin haberla contratado.
- Si necesitas licencias permisivas en todo, pesos incluidos: [[herramientas/docling|Docling]].
- Para documentos que no son PDF ni imágenes y no tienen maquetación compleja: un conversor ligero basta.

## Ejemplo mínimo

Los comandos del README, sin ejecutar aquí:

```bash
pip install marker-pdf            # solo PDF; marker-pdf[full] para otros formatos
marker_single /ruta/al/archivo.pdf
marker_single /ruta/al/archivo.pdf --output_format json
marker_single /ruta/al/archivo.pdf --use_llm   # necesita configurar el servicio de LLM
```

Con `--use_llm`, cada página puede pasar por el modelo que configures: suma coste y manda el contenido del documento a ese proveedor, salvo que uses uno local.

## Alternativas

- [[herramientas/docling]]: código MIT, maquetación, tablas y OCR.
- [[herramientas/mineru]]: PDF complejos y fórmulas, con licencia propia.
- [[herramientas/unstructured]]: muchos formatos partidos en elementos con tipo.
- Comparativa con versiones y licencias: [[docs/modelos-abiertos/06-ingesta-de-documentos]].

## Enlaces

- Repositorio, README y licencias: [github.com/datalab-to/marker](https://github.com/datalab-to/marker)
- Paquete: [pypi.org/project/marker-pdf](https://pypi.org/project/marker-pdf/)
- Precios de la licencia de pesos: [datalab.to/pricing](https://www.datalab.to/pricing)
