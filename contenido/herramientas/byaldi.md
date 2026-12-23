---
titulo: Byaldi
descripcion: Envoltorio Apache-2.0 de Answer.AI que indexa y busca páginas de documentos como imágenes con modelos de tipo ColPali en pocas líneas. Prelanzamiento, sin cambios desde noviembre de 2024.
estado: publicado
creado: 2026-12-23
tags: [rag, multimodal]
relacionados: ["[[rag/multimodal]]", "[[glosario/colpali]]", "[[biblioteca/colpali]]", "[[glosario/interaccion-tardia]]"]
categoria: framework
licencia: Apache-2.0
open_source: true
lenguajes: [Python]
url: https://github.com/AnswerDotAI/byaldi
repositorio: https://github.com/AnswerDotAI/byaldi
version: "0.0.7"
revisado: 2026-12-23
---

Byaldi es una librería de Python, de Answer.AI y con licencia Apache-2.0, que simplifica el uso de [[glosario/colpali|ColPali]] y modelos parecidos: indexa las páginas de tus documentos como imágenes y las busca por [[glosario/interaccion-tardia|interacción tardía]], sin pasar antes por un parser ni por OCR. Admite los modelos de la librería `colpali-engine`, incluidos los ColQwen2 como `vidore/colqwen2-v1.0`. La versión comprobada es la 0.0.7, del 13 de noviembre de 2024, que también es el último cambio de su rama principal a 23 de diciembre de 2026.

**Estado.** El propio README la presenta como una librería de prelanzamiento, con índices sin comprimir y sin otras mejoras. Más de dos años sin cambios es una señal: úsala para aprender y prototipar, y fija la versión si la pruebas.

## Para qué sirve

- Probar en una tarde la recuperación visual de documentos de [[rag/multimodal]]: páginas con tablas, gráficos o maquetación compleja donde el texto extraído pierde información ([[biblioteca/colpali]]).
- Comparar, con tus documentos, recuperar sobre imágenes de página frente a recuperar sobre texto extraído.

## Cuándo usarla

En prototipos y pruebas de concepto. El README recomienda GPU: los modelos tienen miles de millones de parámetros y en CPU o MPS codificar la colección va lento. Para leer PDF necesita `poppler` instalado en el sistema.

## Cuándo no

- En producción con muchos documentos: los índices sin comprimir guardan muchos vectores por página. Mira bases con soporte multivector como [[herramientas/vespa|Vespa]], [[herramientas/qdrant|Qdrant]] o [[herramientas/weaviate|Weaviate]] y técnicas como [[glosario/muvera|MUVERA]] ([[rag/multimodal]]).
- Si tus documentos son texto limpio: un parser y un índice de texto bastan y salen más baratos.

## Ejemplo mínimo

Con la API del README y de su clase `Result`, sin ejecutar aquí: el modelo tiene miles de millones de parámetros y el README recomienda GPU.

```python title="byaldi_minimo.py"
from byaldi import RAGMultiModalModel

RAG = RAGMultiModalModel.from_pretrained("vidore/colqwen2-v1.0")
RAG.index(
    input_path="docs/",                 # carpeta con PDF o imágenes
    index_name="contratos",             # se guarda en .byaldi/contratos/
    store_collection_with_index=False,  # no guardar las páginas en base64
    overwrite=True,
)
resultados = RAG.search("¿qué penalización hay por cancelar antes de tiempo?", k=3)
for r in resultados:
    print(r.doc_id, r.page_num, r.score)  # page_num empieza en 1
```

Lo que devuelve son páginas, no fragmentos de texto: para generar la respuesta necesitas un modelo que lea imágenes.

## Alternativas

- `colpali-engine`: la librería de los modelos, sin el envoltorio.
- RAG-Anything, sobre [[herramientas/lightrag|LightRAG]], para documentos mixtos de texto, imágenes y tablas ([[rag/multimodal]]).
- Un parser con modelos de maquetación, como [[herramientas/docling|Docling]], si prefieres seguir con texto.

## Enlaces

- Repositorio, README y licencia: [github.com/AnswerDotAI/byaldi](https://github.com/AnswerDotAI/byaldi)
- Dónde sale en MoreContext: [[rag/multimodal]], [[biblioteca/colpali]]
