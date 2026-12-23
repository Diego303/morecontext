---
titulo: LlamaParse
descripcion: Servicio de pago de LlamaIndex que convierte documentos difíciles en Markdown, texto o JSON estructurado con modelos de lenguaje y de visión. El SDK de Python, llama-cloud, es MIT.
estado: publicado
creado: 2026-12-23
tags: [ingesta, rag, pdf]
relacionados: ["[[rag/ingesta]]", "[[herramientas/llamaindex]]", "[[herramientas/docling]]", "[[herramientas/marker]]"]
categoria: ingesta
licencia: propietaria (servicio); SDK de Python MIT
open_source: false
lenguajes: [Python, TypeScript]
url: https://www.llamaindex.ai/llamaparse
repositorio: https://github.com/run-llama/llama-parse-py
version: "2.21.0 (SDK de Python llama-cloud)"
revisado: 2026-12-23
---

LlamaParse es el servicio de LlamaIndex para convertir documentos en Markdown, texto o JSON con la estructura de cada página. El SDK enumera 147 extensiones admitidas, de PDF y Office a imágenes, libros electrónicos y audio. Funciona en la nube de LlamaIndex, LlamaCloud. Según el propio SDK, el nivel más barato, `fast`, funciona con reglas y sin IA, y los niveles `agentic` y `agentic_plus` usan modelos de IA. Lo usas con una API key a través del SDK `llama-cloud`; la versión comprobada del SDK de Python es la 2.21.0, del 7 de diciembre de 2026.

**Qué es comercial y qué no.** El servicio es de pago: según su página de precios a 23 de diciembre de 2026, empieza con 10.000 créditos gratuitos al mes y después se paga por página. Los SDK son MIT. Los paquetes antiguos, `llama-parse` y `llama-cloud-services` (0.6.94), están en desuso: su repositorio está archivado y el aviso de migración remite a `llama-cloud` en Python y `@llamaindex/llama-cloud` en TypeScript. La librería [[herramientas/llamaindex|LlamaIndex]] no necesita LlamaParse.

## Para qué sirve

- La [[rag/ingesta|ingesta]] de documentos con tablas, gráficos o maquetación compleja sin desplegar modelos propios.
- Elegir coste frente a calidad por documento con los niveles `fast`, `cost_effective`, `agentic` y `agentic_plus`, y fijar la versión del parser por fecha para que la salida no cambie sin avisar.
- Pedir solo lo que necesitas con `expand`: texto, Markdown, elementos estructurados (`items`), formularios o metadatos.

## Cuándo usarla

Cuando tus documentos son difíciles, no puedes dedicar GPU ni tiempo a un parser abierto y el contenido puede salir a un servicio externo. En [[rag/ingesta]] está la cautela sobre las comparativas: ParseBench es de LlamaIndex, y en él su propio LlamaParse obtiene la mejor puntuación. Prueba con unas decenas de páginas tuyas.

## Cuándo no

- Con datos que no pueden salir de tu red: [[herramientas/docling|Docling]], [[herramientas/mineru|MinerU]] o [[herramientas/marker|marker]] corren en local.
- Con documentos de Office sencillos: un conversor como [[herramientas/markitdown|MarkItDown]] basta y no cuesta nada.
- Si el volumen es grande y estable: calcula el coste por página frente a operar un parser abierto.

## Ejemplo mínimo

Con el SDK `llama-cloud` 2.21.0 y el método `parse` de su código, que sube el fichero, espera al resultado y lo devuelve. Sin ejecutar aquí: necesita una API key en `LLAMA_CLOUD_API_KEY`.

```python title="llamaparse_minimo.py"
from pathlib import Path
from llama_cloud import LlamaCloud

client = LlamaCloud()                     # lee LLAMA_CLOUD_API_KEY del entorno
resultado = client.parsing.parse(
    tier="cost_effective",
    version="latest",
    upload_file=Path("contrato.pdf"),
    expand=["markdown"],                  # qué incluir en la respuesta
)
for pagina in resultado.markdown.pages:
    if pagina.success:
        print(pagina.page_number, pagina.markdown[:200])
```

Cada página trae `success`: revisa también las que fallan, porque el resto del documento puede llegar bien sin ellas.

## Alternativas

- LiteParse, de la misma empresa: parser de PDF local y open source (Apache-2.0), con OCR y sin modelos de lenguaje ni nube.
- [[herramientas/docling]], [[herramientas/mineru]] y [[herramientas/marker]]: parsers abiertos con modelos de maquetación.
- [[herramientas/unstructured]]: biblioteca abierta y plataforma gestionada.

## Enlaces

- Web y precios: [llamaindex.ai/llamaparse](https://www.llamaindex.ai/llamaparse), [llamaindex.ai/pricing](https://www.llamaindex.ai/pricing)
- Documentación: [developers.llamaindex.ai](https://developers.llamaindex.ai/)
- SDK de Python: [github.com/run-llama/llama-parse-py](https://github.com/run-llama/llama-parse-py), [pypi.org/project/llama-cloud](https://pypi.org/project/llama-cloud/)
- LiteParse: [github.com/run-llama/liteparse](https://github.com/run-llama/liteparse)
