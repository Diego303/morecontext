---
titulo: Abstención
descripcion: Que el sistema diga que no tiene información suficiente en lugar de responder, cuando lo recuperado no basta o se contradice.
estado: publicado
creado: 2026-12-23
categoria: contexto
ingles: Abstention
aliases: [abstenerse, abstention, no lo sé, respuesta de reserva, sin información]
tags: [rag, alucinacion]
relacionados: ["[[rag/generacion]]", "[[rag/confianza]]", "[[glosario/alucinacion]]", "[[glosario/contexto-suficiente]]"]
---

La abstención es la respuesta «no lo sé» bien dada: el sistema reconoce que no tiene con qué responder, en lugar de completar con lo que el modelo cree saber. En un RAG ocurre cuando ningún fragmento supera el umbral de relevancia, cuando lo recuperado no basta para una respuesta definitiva o cuando las fuentes se contradicen sin una regla que decida.

## En la práctica

Se monta en tres sitios. En el **código**: si ningún candidato supera la puntuación mínima del *reranker*, devuelve «sin información» sin llamar al modelo. En el **prompt**: pide que responda la parte respaldada y diga qué falta, con algún ejemplo de abstención correcta. Y **después**, con un juez de [[glosario/contexto-suficiente|contexto suficiente]] o un verificador. Hace falta forzarla porque el contexto empuja a responder: en el estudio de Google sobre contexto suficiente, Claude 3.5 Sonnet se abstenía en el 84,1 % de las preguntas sin RAG y en el 52 % con RAG ([Sufficient Context](https://arxiv.org/abs/2411.06037)). Cuánto abstenerse es una decisión de producto, y los umbrales se calibran con preguntas que tu corpus no puede responder.

## No confundir con

- **[[glosario/rechazo|Rechazo]]**: el modelo se niega a una petición por motivos de seguridad o de política. La abstención es por falta de evidencia.

## Ver también

- [[rag/generacion]]
- [[rag/confianza]]
- [[rag/reranking-y-contexto]]
- [[glosario/alucinacion]]
