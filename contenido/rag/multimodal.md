---
titulo: RAG multimodal
descripcion: "Recuperar sobre tablas, gráficos, diapositivas, imágenes, audio y vídeo sin perder información. Tres estrategias, ColPali y la familia Col*, ViDoRe V3, otras modalidades y generación con modelos de visión."
estado: publicado
creado: 2026-12-22
revisado: 2026-12-22
orden: 13
glifo: imagen
tags: [rag, multimodal]
relacionados: ["[[cursos/rag-a-fondo/09-cuando-el-rag-vectorial-no-basta]]", "[[glosario/interaccion-tardia]]", "[[rag/ingesta]]"]
consultas:
  - "buscar en documentos escaneados con gráficos"
  - "indexar páginas como imagen en lugar de texto"
  - "buscar dentro de podcasts y vídeos"
---

Cuando la información vive en tablas, gráficos, diapositivas, planos o escaneos, convertirlo todo a texto pierde parte de ella. El RAG multimodal recupera la página o la imagen tal cual y se la entrega a un modelo de visión. Funciona: en ViDoRe V3, un banco de pruebas de RAG sobre documentos con mucha carga visual, los recuperadores visuales superaron a los textuales ([ViDoRe V3](https://arxiv.org/abs/2601.08620), 2026). Si tus documentos son sobre todo texto bien extraído, sigue con texto; si las respuestas están en gráficos o en tablas escaneadas, prueba la recuperación visual con tus propias páginas.

## Tres estrategias

| Estrategia | Cómo | A favor | En contra |
|---|---|---|---|
| Todo a texto | [[glosario/ocr\|OCR]] y descripción de cada imagen con un modelo de visión; después, RAG de texto | Reutiliza toda tu infraestructura | Pierde la maquetación y el detalle visual; describir cada imagen cuesta |
| *Embeddings* multimodales compartidos | Texto e imagen en el mismo espacio vectorial (CLIP, SigLIP y los modelos multimodales de los proveedores) | Búsqueda cruzada entre texto e imagen | Calidad desigual en páginas densas de texto |
| Recuperación visual de documentos | Indexar la imagen de cada página con un modelo de visión ([[glosario/colpali\|ColPali]], ColQwen, [VisRAG](https://arxiv.org/abs/2410.10594), [DSE](https://arxiv.org/abs/2406.11251)) y entregar la página como imagen al generador | Sin [[glosario/parsing\|*parsing*]]; conserva tablas y gráficos | Más almacenamiento y un generador que lea imágenes |

La primera es la que ya tienes si sigues [[rag/ingesta]]: un parser con OCR y una descripción de cada figura. La segunda está en la tabla de familias de [[rag/embeddings]]. La tercera es la que cambia el planteamiento, y se explica a continuación.

Para elegir, mira dónde están las respuestas de tu conjunto de evaluación:

- **En el texto**, aunque el documento tenga imágenes: convierte a texto con un buen parser.
- **En tablas y gráficos** que el parser rompe o no describe bien: prueba la recuperación visual sobre esas páginas.
- **En fotos, planos o catálogos**, sin apenas texto: *embeddings* multimodales con metadatos.

Se pueden combinar: un índice de texto para la mayoría de los documentos y uno visual para los informes con más gráficos, unidos con [[glosario/rrf|RRF]] como cualquier otra búsqueda híbrida ([[rag/recuperacion]]).

## ColPali y la familia Col*

[ColPali](https://arxiv.org/abs/2407.01449) (Faysse et al., ICLR 2025) parte de PaliGemma-3B, un modelo de visión y lenguaje, y produce un vector por cada parche de la imagen de la página. La comparación con la consulta es de [[glosario/interaccion-tardia|interacción tardía]], como en ColBERT: cada token de la pregunta busca su parche más parecido y se suman esas similitudes. Sus autores muestran que supera ampliamente a los pipelines de *parsing* más *embeddings* de texto, con un proceso más simple y más rápido de indexar: en su medición, unos 0,39 s por página, frente a unos 7,2 s de un pipeline con detección de maquetación, OCR y descripción de imágenes. Al presentarlo publicaron también el primer ViDoRe.

Después llegaron variantes sobre otros modelos de visión, como ColQwen, y modelos de otros equipos que siguen la misma idea.

**ViDoRe V3** (enero de 2026) evalúa ya el RAG completo: 10 conjuntos de datos de dominios profesionales, unas 26.000 páginas y 3.099 consultas verificadas por personas, cada una disponible en 6 idiomas, con anotaciones de relevancia, cuadros de localización en la página y respuestas de referencia. Sus conclusiones:

- Los recuperadores visuales superan a los textuales.
- Los modelos de interacción tardía y un reranker textual mejoran mucho el resultado.
- Entregar al generador la página como imagen, sola o junto al texto, mejora las respuestas.
- Los modelos actuales siguen fallando con los elementos que no son texto, con las preguntas abiertas y al señalar con precisión la región de la página que respalda la respuesta.

### El coste es el almacenamiento

ColPali guarda muchos vectores por página. En su artículo, con vectores de 128 dimensiones, una página ocupa unos 257,5 KB, frente a 8,6 KB con los *embeddings* densos de BGE-M3 en la misma comparación. Hay tres formas de reducirlo:

- **Agrupar parches parecidos** (*token pooling*). Muchos parches comparten información, como el fondo blanco. En el artículo de ColPali, agrupar de tres en tres redujo el número de vectores un 66,7 % y mantuvo el 97,8 % del rendimiento. Las páginas muy densas de texto son la excepción: pierden más.
- **Cuantizar a binario** los vectores, como en [[rag/embeddings]].
- **Una primera etapa con un solo vector por página** y el MaxSim completo solo sobre los candidatos. [MUVERA](https://arxiv.org/abs/2405.19504) (Google) convierte el conjunto de vectores en uno de tamaño fijo para hacer esa primera etapa.

Qué base guarda bien muchos vectores por documento lo cuenta [[rag/indices]].

## Otras modalidades

- **Audio y podcasts.** Transcribe con un modelo de reconocimiento de voz, con marcas de tiempo y separación de hablantes, e indexa por segmentos. La cita apunta al minuto exacto.
- **Vídeo.** Transcripción más una descripción de los fotogramas clave de cada escena, o *embeddings* de vídeo nativos. Los modelos que aceptan vídeo largo permiten recuperar por escenas.
- **Imágenes** (catálogos, planos, imagen médica). *Embeddings* de imagen con sus [[glosario/metadatos|metadatos]], para buscar imagen a imagen o de texto a imagen.
- **Código.** Es texto, pero se trata aparte: árbol sintáctico, símbolos, grafos de llamadas y búsqueda léxica. Los agentes de código buscan sobre todo con grep y lectura de ficheros ([[rag/agentico]]).

## Generar con imágenes

El generador tiene que ser un modelo capaz de leer las páginas o imágenes recuperadas. Tres prácticas:

1. **Limita el número de imágenes.** Cada página cuesta muchos tokens; entrega pocas y bien elegidas.
2. **Entrega la página completa y, si puedes, el recorte relevante.** La página da el contexto; el recorte, el detalle.
3. **Pide citas a página y región.** El usuario tiene que poder ver de dónde sale cada dato, y ViDoRe V3 muestra que los modelos aún fallan al señalar la región exacta.

Hay piezas abiertas para no empezar de cero, como RAG-Anything, construido sobre [[herramientas/lightrag|LightRAG]], o [[herramientas/byaldi|Byaldi]], que simplifica el uso de ColPali. Para guardar muchos vectores por página a escala, mira bases con soporte multivector como [[herramientas/vespa|Vespa]] o [[herramientas/qdrant|Qdrant]].

> [!consejo] Para practicarlo
> La lección [[cursos/rag-a-fondo/09-cuando-el-rag-vectorial-no-basta]] trata las imágenes, las tablas escaneadas y el audio dentro de un RAG, y [[recetas/pdf-a-markdown-con-docling]] cubre la estrategia de convertirlo todo a texto con OCR.

## Ver también

- [[rag/ingesta]]: OCR, tablas y la estrategia de convertir a texto.
- [[rag/embeddings]]: las familias multivector y multimodal.
- [[rag/indices]]: dónde guardar muchos vectores por página.
- [[rag/grafos-y-datos]]: cuando la información está en tablas de una base de datos.
- [[glosario/interaccion-tardia]]
