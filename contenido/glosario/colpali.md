---
titulo: ColPali
descripcion: "Modelo de recuperación visual que indexa la imagen de cada página con un vector por parche y la compara con la consulta por interacción tardía, sin parsing."
estado: publicado
creado: 2026-12-23
categoria: contexto
ingles: ColPali
aliases: [ColQwen, familia Col, recuperación visual de documentos]
tags: [rag, multimodal]
relacionados: ["[[rag/multimodal]]", "[[glosario/interaccion-tardia]]", "[[glosario/muvera]]", "[[glosario/embeddings]]"]
---

ColPali es un modelo que recupera páginas de documentos a partir de su imagen. Parte de PaliGemma-3B, un modelo de visión y lenguaje, y produce un vector por cada parche de la página. La consulta se compara por [[glosario/interaccion-tardia|interacción tardía]], como en ColBERT: cada token de la pregunta busca su parche más parecido y se suman esas similitudes ([Faysse et al., ICLR 2025](https://arxiv.org/abs/2407.01449)).

## En la práctica

Sirve cuando la información está en tablas, gráficos, diapositivas o escaneos que se pierden al convertirlos a texto. Se salta el *parsing*: en la medición de sus autores, indexar costó unos 0,39 s por página, frente a unos 7,2 s de un pipeline con detección de maquetación, OCR y descripción de imágenes. El precio es el almacenamiento: con vectores de 128 dimensiones, una página ocupa unos 257,5 KB, frente a 8,6 KB con los *embeddings* densos de BGE-M3. Se reduce agrupando parches parecidos, cuantizando a binario o con una primera etapa de un solo vector como [[glosario/muvera|MUVERA]]. El generador tiene que leer imágenes. Después llegaron variantes sobre otros modelos de visión, como ColQwen.

## Ver también

- [[rag/multimodal]]
- [[rag/embeddings]]
- [[glosario/interaccion-tardia]]
- [[glosario/cuantizacion-binaria]]
- [[biblioteca/colpali]]
