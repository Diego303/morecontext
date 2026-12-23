---
titulo: Ingesta y parsing
descripcion: "El parsing pone el techo de calidad de un RAG. Tipos de fuente y su reto, herramientas de 2026, metadatos desde el inicio, deduplicación, ingesta incremental y búsqueda federada sin copiar datos."
estado: publicado
creado: 2026-12-22
revisado: 2026-12-22
orden: 3
glifo: escaner
tags: [rag, ingesta, documentos]
relacionados: ["[[cursos/rag-a-fondo/02-indexar-bien]]", "[[cursos/rag-a-fondo/06-el-corpus-manda]]", "[[docs/modelos-abiertos/06-ingesta-de-documentos]]", "[[recetas/pdf-a-markdown-con-docling]]", "[[herramientas/docling]]"]
consultas:
  - "extraer tablas de un PDF sin romperlas"
  - "qué parser de documentos usar para un buscador interno"
  - "metadatos que guardar de cada documento al indexar"
---

Lo que no se extrae bien no se puede recuperar: el [[glosario/parsing|*parsing*]] pone el techo de calidad de todo el [[glosario/rag|RAG]]. Una tabla rota o un texto a dos columnas leído en el orden equivocado llegan rotos al índice, y ningún [[glosario/reranking|reranker]] los arregla después. Ni siquiera las mejores herramientas lo resuelven todo: ParseBench evaluó 14 métodos sobre unas 2.000 páginas de documentos de empresa y ninguno fue fuerte a la vez en tablas, gráficos, fidelidad del contenido, formato y anclaje visual ([ParseBench](https://arxiv.org/abs/2604.08538), 2026). Elige el parser con tus documentos delante y guarda los metadatos desde el primer día.

ParseBench está pensado para agentes que actúan sobre lo extraído. Por eso mide si la salida conserva la estructura y el significado, además de si están las palabras: la estructura de las tablas, los datos exactos de los gráficos, el formato que cambia el sentido (un tachado, un superíndice) y si cada dato se puede situar en la página. Sus páginas vienen de seguros, finanzas y administración pública.

## Cada fuente, su reto

Cada tipo de fuente falla de una forma distinta, y el enfoque cambia con ella.

| Fuente | Reto principal | Enfoque |
|---|---|---|
| PDF con texto | Orden de lectura, columnas, cabeceras y pies repetidos | Parser con análisis de maquetación |
| PDF escaneado o imagen | Hace falta [[glosario/ocr\|OCR]], con sus errores de caracteres | OCR con un modelo de visión, o recuperación visual ([[rag/multimodal]]) |
| Tablas | Celdas fusionadas, tablas que cruzan páginas | Extraer a Markdown, HTML o JSON; la tabla entera es un fragmento |
| Gráficos y diagramas | La información es visual | Descripción con un modelo de visión o *embeddings* de imagen |
| Office (DOCX, PPTX, XLSX) | La estructura está en los estilos | Conversores que conservan títulos y listas |
| HTML y web | Menús, anuncios y pies de página | Extraer el contenido principal y pasarlo a Markdown |
| Código | Sintaxis y dependencias entre ficheros | Trocear por funciones y clases, con búsqueda léxica |
| Datos estructurados (SQL, CSV) | No son texto libre | Consultarlos, sin embeber filas ([[rag/grafos-y-datos]]) |
| Correo, chat, tickets | Hilos, citas repetidas, firmas | Quitar las citas repetidas y agrupar por hilo |
| Audio y vídeo | Hay que transcribir | Transcripción con marcas de tiempo y separación de hablantes |

Las tablas merecen un trato propio. Extráelas enteras, con su título y sus cabeceras, y guárdalas como un fragmento aunque sea largo: partida por la mitad, la segunda parte pierde las columnas y nadie sabe qué significa cada número. Para buscarlas, indexa además una descripción en texto que diga qué contiene la tabla, y entrega la tabla original al modelo.

El curso dedica una lección entera a los casos difíciles, con PDF problemáticos, OCR, tablas y jerarquía documental: [[cursos/rag-a-fondo/06-el-corpus-manda]].

## Herramientas a finales de 2026

| Herramienta | Tipo | Puntos fuertes |
|---|---|---|
| [[herramientas/docling\|Docling]] (LF AI & Data) | Abierta, local | Estructura y orden de lectura, tablas, OCR; trae troceadores por estructura (`HierarchicalChunker`, `HybridChunker`) |
| [MinerU](https://github.com/opendatalab/MinerU) (OpenDataLab) | Abierta, licencia propia | PDF complejos, tablas y fórmulas |
| [marker](https://github.com/datalab-to/marker) | Código abierto, pesos con restricciones | PDF a Markdown o JSON con modelos, con OCR |
| [Unstructured](https://github.com/Unstructured-IO/unstructured) | Abierta y servicio gestionado | Muchos formatos, partidos en elementos con tipo (título, tabla, lista) |
| [[herramientas/llamaparse\|LlamaParse]] (LlamaIndex) | Servicio gestionado | Modos que usan modelos de lenguaje y de visión |
| Azure Document Intelligence, Google Document AI, AWS Textract | Servicios gestionados | Formularios, OCR y extracción estructurada |
| Modelos de visión generalistas (Claude, Gemini, GPT) | *Parsing* por visión | Documentos difíciles, a cambio de más coste por página |
| [[herramientas/markitdown\|MarkItDown]] (Microsoft), Pandoc | Conversores ligeros | Office y HTML a Markdown, rápido |

Las versiones y, sobre todo, las licencias de las opciones abiertas están en [[docs/modelos-abiertos/06-ingesta-de-documentos]]. Revísalas antes de meter una en un producto: los pesos de [[herramientas/marker|marker]] y la licencia de [[herramientas/mineru|MinerU]] añaden condiciones.

> [!aviso] Los rankings los publica quien vende
> ParseBench es de LlamaIndex, y en él su propio LlamaParse Agentic obtiene la mejor puntuación global, un 84,9 %. Muchas comparativas de parsers vienen de los fabricantes. Antes de elegir, convierte unas decenas de páginas representativas de tus documentos y revisa a mano las tablas y el orden de lectura, además de si están todas las palabras.

### Cómo probar un parser

1. Reúne unas decenas de páginas que representen tus documentos, incluidas las peores: escaneos, tablas largas, dos columnas.
2. Conviértelas con dos o tres candidatos.
3. Revisa a mano las tablas, el orden de lectura y los títulos. Una tabla con las celdas desplazadas pasa cualquier métrica de palabras y responde mal.
4. Mide lo que importa al final: indexa cada salida y compara el recall con tu conjunto de preguntas ([[rag/evaluacion]]).

## Ocho buenas prácticas

1. **Salida a Markdown estructurado.** Conserva títulos, listas y tablas. Facilita el troceado por estructura y los modelos lo leen bien.
2. **[[glosario/metadatos|Metadatos]] desde el inicio**: id del documento, título, ruta de secciones, página, fecha, autor, versión, idioma, tipo y, sobre todo, los permisos de acceso. Son la base de los filtros y de las citas; lo que no guardas al indexar no lo puedes filtrar al consultar.
3. **Limpieza.** Quita cabeceras y pies repetidos, numeración de página, guiones de corte de línea y textos legales que se repiten en cada documento.
4. **Deduplicación.** Exacta, con un hash del contenido, y aproximada, con MinHash o SimHash, para que el top-k no se llene de copias del mismo párrafo.
5. **Enriquecimiento.** Resúmenes por documento y sección, preguntas que responde cada fragmento, entidades y descripciones de imágenes. Sirven para la [[rag/chunking|indexación multirrepresentación]].
6. **Procedencia.** Guarda la página y las coordenadas de cada fragmento para poder resaltar la cita en el documento original.
7. **Ingesta incremental.** Detecta cambios con un hash del contenido, la fecha de modificación o la captura de cambios de la base de datos, y reindexa solo lo modificado. Los borrados también se propagan: un documento retirado no puede seguir respondiendo.
8. **Versionado del índice.** Cada índice registra el modelo de [[glosario/embeddings|embeddings]], el troceador y sus parámetros. Cambiar de modelo de embeddings obliga a reindexar todo el corpus.

Cada metadato paga una función concreta:

| Metadato | Qué permite |
|---|---|
| Id de documento y posición | Reconstruir vecinos, entregar el padre, reindexar sin duplicados |
| Ruta de títulos | Que «3.2 Requisitos» sepa de qué producto habla, y citar la sección |
| Página y coordenadas | Resaltar la cita en el original |
| Fecha y versión | Filtrar por vigencia y preferir la versión actual |
| Permisos | Filtrar en la consulta lo que cada usuario puede ver ([[cursos/rag-a-fondo/07-permisos-y-multi-tenant]]) |
| Idioma y tipo | Enrutar y filtrar por fuente |

La lección [[cursos/rag-a-fondo/02-indexar-bien]] implementa la limpieza, la [[glosario/deduplicacion|deduplicación]] y los metadatos paso a paso, y [[cursos/rag-a-fondo/08-mantener-el-indice]] cubre la ingesta incremental y el cambio de modelo.

## Conectores y búsqueda federada

En una empresa, el problema real suele ser llegar a los datos: SharePoint, Google Drive, Confluence, Notion, Slack, Jira, el CRM o las bases de datos. Hay tres caminos:

- **Conectores de los frameworks**, como los cargadores de documentos de [[herramientas/llamaindex|LlamaIndex]] y [[herramientas/langchain|LangChain]]. Rápidos para empezar; la sincronización y los permisos corren de tu cuenta.
- **Plataformas de ingesta**, que conectan, convierten, trocean y sincronizan como servicio. [[herramientas/unstructured|Unstructured]], por ejemplo, ofrece su plataforma gestionada además de la biblioteca abierta.
- **No indexar.** En vez de copiar los datos a un índice central, el agente consulta en el momento el buscador de cada sistema, como herramienta o a través de un [[glosario/servidor-mcp|servidor MCP]]. Respeta los permisos de origen y te ahorra la sincronización, a cambio de depender de la calidad de cada buscador y de sumar su latencia. Cómo se organiza un agente con varias herramientas de búsqueda está en [[rag/agentico]].

Si copias los datos, copia también sus permisos y mantenlos al día. Un documento al que alguien pierde el acceso en origen sigue visible en tu índice hasta que la sincronización lo refleje, así que el retraso de esa sincronización es una ventana de exposición. Trátalo como un requisito, con su plazo máximo y su prueba automática ([[rag/seguridad]]).

Lo habitual es combinar: un índice propio para el corpus que más se consulta y [[glosario/busqueda-federada|búsqueda federada]] para el resto.

## Datos estructurados: no se embeben

Una tabla de ventas, un CSV de inventario o una base de datos se consultan con SQL o con su API. Embeber sus filas como si fueran texto da respuestas aproximadas a preguntas que tienen una respuesta exacta, y un fragmento parecido no suma una columna. [[glosario/text-to-sql|Text-to-SQL]], capas semánticas y cuándo compensa un grafo: [[rag/grafos-y-datos]].

> [!consejo] Para practicarlo
> Convierte tus PDF a Markdown con su estructura en [[recetas/pdf-a-markdown-con-docling]] y monta la actualización del índice sin duplicados en [[recetas/reindexado-incremental]].

## Ver también

- [[rag/chunking]]: qué hacer con el Markdown una vez extraído.
- [[rag/anatomia]]: dónde encaja la ingesta en el sistema completo.
- [[rag/multimodal]]: cuando la página se recupera como imagen.
- [[docs/modelos-abiertos/06-ingesta-de-documentos]]: parsers abiertos, versiones y licencias.
- [[cursos/rag-a-fondo/06-el-corpus-manda]]: PDF, OCR, tablas y jerarquía, con ejercicios.
- [[herramientas/docling]]
