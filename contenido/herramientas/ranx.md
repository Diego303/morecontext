---
titulo: ranx
descripcion: Librería MIT de Python para evaluar y comparar rankings con métricas de recuperación (recall, MRR, nDCG), tests estadísticos y fusión de listas como RRF, sin modelo juez.
estado: publicado
creado: 2026-12-23
tags: [evals, rag, metricas]
relacionados: ["[[rag/evaluacion]]", "[[glosario/recall-at-k]]", "[[glosario/ndcg]]", "[[glosario/rrf]]"]
categoria: evals
licencia: MIT
open_source: true
lenguajes: [Python]
url: https://amenra.github.io/ranx/
repositorio: https://github.com/AmenRa/ranx
version: "0.3.21"
revisado: 2026-12-23
---

ranx es una librería de Python, con licencia MIT, para evaluar la parte de recuperación de un [[glosario/rag|RAG]] como se hace en recuperación de información: le das qué documentos son relevantes para cada pregunta (*qrels*) y qué devolvió tu buscador (*run*), y calcula métricas como [[glosario/recall-at-k|recall@k]], [[glosario/mrr|MRR]] o [[glosario/ndcg|nDCG]]. Compara varios buscadores con tests de significación estadística y fusiona listas con métodos como [[glosario/rrf|RRF]]. Usa Numba para que el cálculo sea rápido. La versión comprobada es la 0.3.21, del 7 de agosto de 2025, que también es el último cambio del repositorio a 23 de diciembre de 2026: funciona, pero no esperes novedades.

## Para qué sirve

- Medir el recuperador con métricas deterministas y baratas, sin [[glosario/modelo-juez|modelo juez]], como recomienda [[rag/evaluacion]].
- Decidir con números si la [[glosario/busqueda-hibrida|búsqueda híbrida]], un *reranker* o un cambio de [[rag/chunking|chunking]] mejora de verdad, con un test estadístico en vez de una diferencia que puede ser ruido.
- Probar la fusión de listas antes de configurarla en tu base vectorial.

## Cuándo usarla

En cuanto tengas un [[glosario/conjunto-de-evaluacion|conjunto de evaluación]] con los documentos relevantes de cada pregunta. Si tu recuperador devuelve fragmentos, etiqueta a nivel de fragmento o agrega por documento antes de medir.

## Cuándo no

- Para evaluar la respuesta generada (fidelidad, relevancia): eso pide un juez, como en [[herramientas/ragas|Ragas]] o [[herramientas/deepeval|DeepEval]].
- Si ya usas ir_measures o pytrec_eval y no necesitas fusión ni tests: hacen el mismo cálculo de métricas.

## Ejemplo mínimo

Ejecutado con ranx 0.3.21 y Python 3.12. Dos preguntas, dos buscadores y su fusión con RRF:

```python title="ranx_minimo.py"
from ranx import Qrels, Run, evaluate, fuse

# Documentos relevantes de cada pregunta (tu conjunto de evaluación)
qrels = Qrels({"q1": {"doc_7": 1}, "q2": {"doc_3": 1, "doc_9": 1}})

# Lo que devolvió cada buscador, con su puntuación
bm25 = Run({"q1": {"doc_7": 12.1, "doc_2": 9.4}, "q2": {"doc_1": 8.0, "doc_3": 7.5}}, name="bm25")
densa = Run({"q1": {"doc_2": 0.83, "doc_7": 0.80}, "q2": {"doc_9": 0.91, "doc_3": 0.88}}, name="densa")

hibrida = fuse(runs=[bm25, densa], method="rrf")  # Reciprocal Rank Fusion
for run in (bm25, densa, hibrida):
    m = evaluate(qrels, run, ["recall@2", "mrr", "ndcg@2"])
    print(run.name, {k: round(float(v), 3) for k, v in m.items()})
```

```text title="Salida"
bm25 {'recall@2': 0.75, 'mrr': 0.75, 'ndcg@2': 0.693}
densa {'recall@2': 1.0, 'mrr': 0.75, 'ndcg@2': 0.815}
rrf {'recall@2': 0.75, 'mrr': 1.0, 'ndcg@2': 0.807}
```

La fusión pone primero un documento relevante en las dos preguntas (MRR de 1) pero pierde `doc_9` del top 2 en la segunda. Con dos preguntas esto es solo una ilustración: con un conjunto real, `compare()` te dice si las diferencias son significativas. En algunos entornos Numba imprime avisos al compilar; no afectan al resultado.

## Alternativas

- ir_measures o pytrec_eval: las métricas de recuperación clásicas ([[rag/evaluacion]]).
- [[herramientas/ragas]]: métricas de contexto con un modelo juez, cuando no tienes etiquetas de relevancia.

## Enlaces

- Documentación: [amenra.github.io/ranx](https://amenra.github.io/ranx/)
- Repositorio, README y licencia: [github.com/AmenRa/ranx](https://github.com/AmenRa/ranx)
- Dónde sale en MoreContext: [[rag/evaluacion]]
