---
titulo: Unstructured
descripcion: Biblioteca Apache-2.0 que parte PDF, HTML, Word, correos y muchos formatos más en elementos con tipo (título, párrafo, lista, tabla) para un RAG.
estado: publicado
creado: 2026-12-23
tags: [ingesta, rag]
relacionados: ["[[rag/ingesta]]", "[[rag/chunking]]", "[[docs/modelos-abiertos/06-ingesta-de-documentos]]", "[[herramientas/docling]]"]
categoria: ingesta
licencia: Apache-2.0 (biblioteca); la plataforma gestionada es de pago
open_source: true
lenguajes: [Python]
url: https://unstructured.io
repositorio: https://github.com/Unstructured-IO/unstructured
version: "0.27.40"
revisado: 2026-12-23
---

Unstructured es una biblioteca de Python, con licencia Apache-2.0, que convierte documentos en una lista de **elementos con tipo**: título, texto, elemento de lista, tabla, imagen. Lee PDF, HTML, Word, PowerPoint, correos y muchos formatos más con una función, `partition`, que detecta el tipo de fichero. La empresa que la mantiene vende además una plataforma gestionada que conecta fuentes, convierte, trocea y embebe como servicio. La versión comprobada de la biblioteca es la 0.27.40, del 20 de diciembre de 2026.

## Para qué sirve

- La [[rag/ingesta|ingesta]] de corpus con formatos mezclados, con una sola interfaz.
- Trocear por elementos del documento: cada tabla, lista o título como unidad, en lugar de cortar por número de caracteres ([[rag/chunking]]).
- Conservar las tablas: cada elemento `Table` guarda su HTML en los metadatos.

## Cuándo usarla

Cuando tu corpus mezcla HTML, Office, correos y PDF, y quieres elementos con tipo para decidir cómo trocear. Para texto plano, HTML, XML, JSON y correos no necesita dependencias extra; para el resto se instalan extras por formato, como `unstructured[docx,pptx]`, o todos con `unstructured[all-docs]`. Los PDF y las imágenes necesitan además Tesseract y Poppler en el sistema.

## Cuándo no

- Si tus documentos son sobre todo PDF difíciles, con tablas complejas o escaneos: compara con [[herramientas/docling|Docling]], [[herramientas/mineru|MinerU]] o [[herramientas/marker|marker]] con tus propios documentos.
- Si quieres conectores, sincronización y troceado ya resueltos como servicio: eso es la plataforma, que es de pago.

## Ejemplo mínimo

Ejecutado con `unstructured` 0.27.40 y Python 3.12, sobre un HTML pequeño (`aviso.html`, con un título, un párrafo, una lista de dos elementos y una tabla):

```python title="unstructured_minimo.py"
from unstructured.partition.html import partition_html

elements = partition_html(filename="aviso.html")
for el in elements:
    print(f"{el.category:<18} {el.text[:50]}")

tabla = next(el for el in elements if el.category == "Table")
print(tabla.metadata.text_as_html)
```

```text
# salida real (con UNSTRUCTURED_DISABLE_NOTICE=1 para ocultar un aviso promocional)
Title              Política de devoluciones
UncategorizedText  Tienes 30 días para devolver un producto sin usar.
ListItem           Producto con su embalaje
ListItem           Ticket o factura
Table              Producto Plazo Ropa 30 días
<table><tr><th>Producto</th><th>Plazo</th></tr><tr><td>Ropa</td><td>30 días</td></tr></table>
```

Fíjate en dos cosas. El párrafo corto sale como `UncategorizedText` y no como `NarrativeText`: no te fíes del tipo para filtrar sin mirarlo antes en tus documentos. Y el texto de la tabla aplanado pierde la estructura, mientras que `text_as_html` la conserva: indexa esa versión, o una descripción de la tabla, en lugar del texto plano.

## Alternativas

- [[herramientas/docling]]: maquetación, tablas y OCR, con código MIT.
- [[herramientas/mineru]] y [[herramientas/marker]]: PDF complejos, con licencias que añaden condiciones.
- Comparativa con versiones y licencias: [[docs/modelos-abiertos/06-ingesta-de-documentos]].

## Enlaces

- Documentación de la biblioteca: [docs.unstructured.io/open-source](https://docs.unstructured.io/open-source/introduction/overview)
- Repositorio y *releases*: [github.com/Unstructured-IO/unstructured](https://github.com/Unstructured-IO/unstructured)
- Web de la plataforma: [unstructured.io](https://unstructured.io)
