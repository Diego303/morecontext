---
titulo: ColPali (Faysse et al., 2024)
descripcion: "Recuperar páginas de documentos a partir de su imagen, sin parsing ni OCR, con un modelo de visión y lenguaje y vectores por parche. El artículo que también creó el benchmark ViDoRe."
estado: publicado
creado: 2026-12-23
tags: [biblioteca, rag, contexto, multimodal]
relacionados: ["[[glosario/colpali]]", "[[rag/multimodal]]", "[[glosario/interaccion-tardia]]", "[[rag/ingesta]]"]
autores: Faysse et al.
anio: 2024
url: https://arxiv.org/abs/2407.01449
tipo: paper
tema: contexto
nivel: avanzado
---

*ColPali: Efficient Document Retrieval with Vision Language Models* (Manuel Faysse y otros seis autores, de Illuin Technology, CentraleSupélec y Equall.ai; junio de 2024, publicado en ICLR 2025) parte de un problema que conoce quien haya indexado PDF: para buscar en documentos con tablas, gráficos o maquetación compleja, primero hay que extraer el texto, y ese proceso es lento, frágil y pierde parte de la información visual. La propuesta es saltárselo e indexar directamente la imagen de cada página.

## La idea clave

ColPali parte de PaliGemma-3B, un modelo de visión y lenguaje, y lo entrena para producir **un vector por cada parche** de la imagen de la página, en el estilo de ColBERT. La consulta se codifica también como un vector por token. Para comparar, cada token de la pregunta busca el parche más parecido de la página y se suman esas similitudes: es la [[glosario/interaccion-tardia|interacción tardía]]. El resultado se puede interpretar: el artículo muestra mapas de calor con los parches que activa cada palabra de la consulta.

Para medirlo crearon **ViDoRe**, un banco de pruebas de recuperación de páginas con documentos de varios dominios, en inglés y en francés. Frente a pipelines con Unstructured para detectar la maquetación, OCR o descripciones generadas de las imágenes y *embeddings* de texto, ColPali los superó con claridad, sobre todo en las tareas más visuales como infografías, figuras de artículos y tablas.

Las cifras de coste son las que más se citan:

- **Indexar es más rápido.** Unos 0,39 s por página, frente a unos 7,2 s de un pipeline con maquetación, OCR y descripción de imágenes, medidos en la misma GPU.
- **Consultar cuesta algo más.** Codificar una consulta lleva unos 30 ms, frente a unos 22 ms de BGE-M3.
- **Almacenar cuesta mucho más.** Con vectores de 128 dimensiones, una página ocupa unos 257,5 KB, frente a 8,6 KB con BGE-M3. Agrupar parches parecidos de tres en tres redujo los vectores un 66,7 % y mantuvo el 97,8 % del rendimiento; las páginas muy densas de texto pierden más.

El conjunto de entrenamiento, de 118.695 pares de consulta y página, es solo en inglés a propósito, para estudiar cómo generaliza a otros idiomas.

## Por qué importa hoy

Cambió la conversación sobre el *parsing*. Para documentos visuales, en lugar de perfeccionar la extracción de texto, puedes recuperar la página como imagen y dársela a un modelo que lea imágenes. De ahí salió una familia entera (ColQwen y otros modelos Col*) y una línea de bancos de pruebas que ya va por ViDoRe V3, que evalúa el RAG completo.

También muestra el compromiso de los modelos multivector: más precisión y un índice mucho más grande. Para usarlo a escala necesitas una base con soporte multivector o técnicas de compresión, como MUVERA o la cuantización.

## Qué leer primero

1. **La figura 1 y la sección 4**, con la arquitectura y el entrenamiento.
2. **La sección 3**, con ViDoRe y los pipelines de referencia.
3. **La sección 5**, con resultados, latencias y el agrupamiento de parches.
4. **La sección 5.3 y su apéndice**, con los mapas de interacción, para ver qué mira el modelo.
5. **La sección 6**, con las variantes: menos parches, otros modelos base y ColQwen2.

## Qué ha envejecido

- **El modelo base.** PaliGemma-3B fue el punto de partida; los propios autores ya entrenaron una variante sobre Qwen2-VL y vieron que un modelo de visión mejor da un recuperador mejor. Hoy hay modelos Col* más recientes.
- **El banco de pruebas.** El primer ViDoRe mide solo recuperación de páginas. ViDoRe V3 (enero de 2026) añade generación, varios idiomas y localización en la página, y encuentra que los recuperadores visuales superan a los textuales en documentos con mucha carga visual.
- **El almacenamiento.** Las cifras por página son de 2024. Las bases y las técnicas de compresión han avanzado; recalcula para tu volumen.

Si tus documentos son texto bien extraído, sigue con texto: ColPali compensa cuando la respuesta está en gráficos, tablas escaneadas o diapositivas.

## Dónde lo ves en MoreContext

- [[rag/multimodal]]: ColPali, la familia Col*, ViDoRe V3 y cómo reducir el almacenamiento.
- [[rag/ingesta]]: cuándo el *parsing* con modelos de visión es mejor opción.
- [[rag/fronteras]]: MUVERA y el multivector al coste de un vector.
- [[glosario/colpali]] y [[glosario/interaccion-tardia]].
