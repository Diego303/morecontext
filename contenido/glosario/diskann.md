---
titulo: DiskANN
descripcion: Índice de vecinos aproximados basado en un grafo pensado para SSD, con los vectores comprimidos en RAM y completos en disco, para colecciones enormes en una máquina.
estado: publicado
creado: 2026-12-23
categoria: contexto
ingles: DiskANN
aliases: [Disk ANN, Vamana, índice en disco]
tags: [rag, busqueda, bases-vectoriales]
relacionados: ["[[rag/indices]]", "[[glosario/ann]]", "[[glosario/hnsw]]"]
---

DiskANN es un índice [[glosario/ann|ANN]] que busca sobre un grafo guardado en SSD ([Subramanya et al., NeurIPS 2019](https://proceedings.neurips.cc/paper/2019/hash/09853c7fb1d3f8ee67a61b6bf4a7f8e6-Abstract.html)). En memoria solo viven versiones comprimidas de los vectores para guiar la búsqueda; el grafo y los vectores completos están en disco y se leen para afinar el resultado. El artículo presenta también Vamana, el grafo sobre el que se construye.

## En la práctica

Está pensado para miles de millones de vectores en una sola máquina, donde [[glosario/hnsw|HNSW]] necesitaría una cantidad de RAM inasumible. Con unos pocos millones de fragmentos sirve casi cualquier índice; DiskANN empieza a importar cuando la memoria es el límite y el coste por gigabyte de SSD compensa algo más de latencia. Milvus, por ejemplo, ofrece un índice `DISKANN` que combina el grafo Vamana con [[glosario/cuantizacion-de-producto|cuantización de producto]] ([documentación de Milvus](https://milvus.io/docs/diskann.md)); en otros motores, mira si lo implementan y con qué parámetros.

## No confundir con

- **[[glosario/hnsw|HNSW]]**: también es un grafo, pero vive entero en memoria. Más rápido y más caro en RAM.
- **[[glosario/ivf|IVF]]**: agrupa los vectores en *clusters* en lugar de enlazarlos en un grafo.

## Ver también

- [[rag/indices]]
- [[cursos/rag-a-fondo/04-bases-vectoriales-por-dentro]]
- [[glosario/cuantizacion-binaria]]
