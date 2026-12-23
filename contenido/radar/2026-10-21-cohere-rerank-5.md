---
titulo: "Cohere Rerank 5: puntuaciones calibradas y solo los pasajes que importan"
descripcion: Rerank 5 llega en versiones Pro y Fast, con puntuaciones calibradas y una opción que devuelve solo los pasajes relevantes. Qué cambia en el umbral de abstención y en el contexto que mandas al modelo.
creado: 2026-10-21
estado: publicado
categoria: herramientas
tags: [rag, reranking, abstencion, contexto]
fuente:
  titulo: Announcing Cohere's Rerank 5 Models · Notas de versión de Cohere
  url: https://docs.cohere.com/v2/changelog/rerank-v5
relacionados: ["[[rag/reranking-y-contexto]]", "[[glosario/reranking]]", "[[glosario/abstencion]]", "[[rag/generacion]]"]
---

## Qué es

Cohere publicó el 21 de octubre de 2026 Rerank 5, su familia de [[glosario/reranking|rerankers]] gestionados, en dos versiones: `rerank-v5.0-pro`, para la mejor calidad, y `rerank-v5.0-fast`, para baja latencia y mucho volumen ([notas de la versión](https://docs.cohere.com/v2/changelog/rerank-v5)). Según su [documentación](https://docs.cohere.com/v2/docs/rerank), admiten 32.768 tokens por par de consulta y documento y más de 100 idiomas, con el español entre los prioritarios, y devuelven cada documento con una puntuación calibrada entre 0 y 1. Una opción nueva, Context Focus, devuelve además en la misma llamada los pasajes más relevantes de cada documento, como rangos de caracteres con su puntuación.

## Qué cambia en la práctica

- **Un umbral para todas las consultas.** Cohere afirma que las puntuaciones son consistentes entre consultas y dominios, así que un solo corte decide qué llega al modelo y cuándo [[glosario/abstencion|abstenerte]].
- **Menos contexto sin un paso más.** Con Context Focus mandas al modelo los pasajes en lugar del documento entero, una forma de [[glosario/compresion-de-contexto|compresión de contexto]] dentro del reranker. Viene desactivado. La documentación avisa de que funciona mejor con preguntas concretas: resumir pide el documento completo, y tablas, formularios y código se parten peor que la prosa.
- **Cambiar de versión no obliga a reindexar.** El reranker lee el texto al consultar: basta con cambiar el nombre del modelo.
- **Sus límites.** Solo acepta texto (los datos semiestructurados, como cadenas YAML) y no admite instrucciones que cambien cómo se juzga la relevancia.

## Qué hacer

1. Si usas un Rerank anterior, compara el 5 con tu [[plantillas/conjunto-de-evaluacion-rag|conjunto de evaluación]] antes de cambiar. Las comparativas de cada fabricante salen de sus propios datos ([[rag/reranking-y-contexto]]).
2. Recalibra el umbral de abstención con las puntuaciones nuevas y comprueba que «no lo sé» salta donde debe ([[rag/generacion]]).
3. Si pruebas Context Focus, mide la [[glosario/fidelidad|fidelidad]] de las respuestas con y sin él: menos texto también puede dejar fuera la frase que hacía falta.
