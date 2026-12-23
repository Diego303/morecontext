---
titulo: Precision@K
descripcion: Métrica de recuperación que mide qué fracción de los K primeros resultados es relevante. Dice cuánto ruido llega al contexto del modelo.
estado: publicado
creado: 2026-12-23
categoria: contexto
ingles: Precision@K
aliases: [precision@k, precision at k, precisión@K]
tags: [rag, evals, metricas]
relacionados: ["[[rag/evaluacion]]", "[[glosario/recall-at-k]]", "[[glosario/mrr]]", "[[glosario/ndcg]]"]
---

Precision@K responde a la pregunta inversa de [[glosario/recall-at-k|Recall@K]]: de los K fragmentos que devolvió el buscador, ¿cuántos son relevantes? Se calcula como `relevantes en el top K / K` y se promedia sobre las preguntas del banco de evaluación.

## En la práctica

```python
def precision_at_k(recuperados: list[str], relevantes: set[str], k: int) -> float:
    return len(set(recuperados[:k]) & relevantes) / k

precision_at_k(["d7", "d2", "d9", "d4"], {"d2", "d5"}, k=3)   # 0.333…: solo d2 es relevante
```

Mide el ruido que llega al modelo: con Precision@5 baja, el contexto va lleno de fragmentos que no responden y que pueden distraerlo. Léela junto a Recall@K, porque se mueven en sentidos opuestos: subir K suele ganar cobertura y perder precisión. Si una pregunta tiene un solo fragmento relevante, Precision@5 nunca pasa de 0,2, así que compárala entre versiones de tu sistema y no con un umbral absoluto.

## No confundir con

- **[[glosario/recall-at-k|Recall@K]]**: qué parte de los relevantes está en el top K. Mide cobertura.
- **[[glosario/mrr|MRR]]**: en qué posición sale el primer relevante.

## Ver también

- [[rag/evaluacion]]
- [[glosario/conjunto-de-evaluacion]]
- [[cursos/rag-a-fondo/10-evaluar-un-rag]]
