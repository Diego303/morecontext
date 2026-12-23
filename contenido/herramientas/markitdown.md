---
titulo: MarkItDown
descripcion: Conversor ligero de Microsoft, con licencia MIT, que pasa PDF, Word, Excel, PowerPoint, HTML y otros formatos a Markdown pensado para que lo lea un modelo de lenguaje.
estado: publicado
creado: 2026-12-23
tags: [ingesta, rag]
relacionados: ["[[rag/ingesta]]", "[[docs/modelos-abiertos/06-ingesta-de-documentos]]", "[[herramientas/docling]]", "[[herramientas/unstructured]]"]
categoria: ingesta
licencia: MIT
open_source: true
lenguajes: [Python]
url: https://github.com/microsoft/markitdown
repositorio: https://github.com/microsoft/markitdown
version: "0.1.10"
revisado: 2026-12-23
---

MarkItDown es una utilidad de Python, de Microsoft y con licencia MIT, que convierte documentos a Markdown conservando la estructura importante: títulos, listas, tablas y enlaces. Lee PDF, Word, Excel, PowerPoint, HTML, CSV, JSON, XML, EPUB, ficheros ZIP (recorre su contenido) e imágenes y audio (metadatos, y descripción o transcripción con servicios externos). Se usa desde la línea de comandos o como librería. La versión comprobada es la 0.1.10, del 3 de diciembre de 2026, y pide Python de la 3.10 a la 3.14.

Su propio README avisa del enfoque: la salida está pensada para herramientas de análisis de texto y modelos de lenguaje, y puede no ser la mejor opción para conversiones de alta fidelidad que vaya a leer una persona.

## Para qué sirve

- La [[rag/ingesta|ingesta]] rápida de documentos de Office y HTML, que ya traen la estructura en el fichero y no necesitan modelos de maquetación.
- Un primer paso barato antes de trocear ([[rag/chunking]]): Markdown con sus títulos permite partir por secciones.
- Convertir lotes desde la terminal: `markitdown documento.docx -o documento.md`.

## Cuándo usarla

Con documentos nacidos digitales (Word, Excel, PowerPoint, HTML) donde la estructura está en el propio fichero. Instala solo los extras que necesites, por ejemplo `pip install 'markitdown[docx,xlsx]'`, o todos con `[all]`.

## Cuándo no

- PDF escaneados, con tablas densas o varias columnas: un parser con modelos de maquetación y OCR, como [[herramientas/docling|Docling]], [[herramientas/mineru|MinerU]] o [[herramientas/marker|marker]], lo hará mejor. El OCR de MarkItDown llega con un *plugin* que llama a un modelo de visión, o con los servicios de Azure Document Intelligence y Content Understanding.
- Si tus documentos no pueden salir de tu red: la descripción de imágenes y la transcripción de audio dependen de servicios externos, según el README.

## Ejemplo mínimo

Ejecutado con MarkItDown 0.1.10 y Python 3.12, sobre un `.docx` con un título, un párrafo y una tabla de tres filas creado con python-docx:

```python title="markitdown_minimo.py"
from markitdown import MarkItDown

md = MarkItDown()                      # sin modelos ni servicios externos
resultado = md.convert("politica.docx")
print(resultado.text_content)
```

```text title="Salida"
# Política de devoluciones

Tienes 30 días desde la entrega para devolver un producto.

|  |  |
| --- | --- |
| Producto | Plazo |
| Portátil | 30 días |
| Software | 14 días |
```

La tabla del documento no marcaba su primera fila como cabecera, y MarkItDown generó una cabecera vacía. Es el tipo de detalle que solo ves revisando a mano unas cuantas conversiones de tus documentos reales ([[rag/ingesta]]).

## Alternativas

- [[herramientas/docling]]: maquetación, tablas y OCR con modelos propios, licencia MIT.
- [[herramientas/unstructured]]: particiona muchos formatos en elementos tipados.
- Pandoc: conversor general entre formatos de marcado.
- [[herramientas/llamaparse]]: servicio gestionado para documentos difíciles.

## Enlaces

- Repositorio, README y licencia: [github.com/microsoft/markitdown](https://github.com/microsoft/markitdown)
- Dónde sale en MoreContext: [[rag/ingesta]]. Los parsers con modelos, en [[docs/modelos-abiertos/06-ingesta-de-documentos]]
