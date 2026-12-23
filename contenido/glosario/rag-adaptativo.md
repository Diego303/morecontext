---
titulo: RAG adaptativo
descripcion: RAG que decide en cada pregunta si recuperar, cuántas veces y con qué estrategia, en lugar de buscar siempre igual. Incluye Adaptive-RAG y FLARE.
estado: publicado
creado: 2026-12-23
categoria: contexto
ingles: Adaptive RAG
aliases: [Adaptive-RAG, adaptive retrieval, recuperación adaptativa, FLARE, recuperación activa]
tags: [rag]
relacionados: ["[[rag/paradigmas-avanzados]]", "[[rag/consultas-y-routing]]", "[[glosario/self-rag]]", "[[glosario/rag-agentico]]"]
---

El RAG adaptativo ajusta la recuperación a cada pregunta: no recuperar si no hace falta, recuperar una vez o recuperar en varios pasos. Recuperar sin necesidad añade ruido y latencia; no recuperar cuando hacía falta produce alucinaciones. Dos trabajos lo representan:

- **[Adaptive-RAG](https://arxiv.org/abs/2403.14403)** (Jeong et al., NAACL 2024): un clasificador pequeño predice la complejidad de la pregunta y elige entre no recuperar, un paso o varios.
- **[FLARE](https://arxiv.org/abs/2305.06983)** (EMNLP 2023): predice la siguiente frase y, si contiene tokens de baja probabilidad, la usa como consulta y la regenera con lo recuperado.

## En la práctica

Con modelos por API, lo habitual es un router delante: reglas baratas, un clasificador o un modelo con [[glosario/salida-estructurada|salida estructurada]] que elige la estrategia. Ahorra latencia en las preguntas fáciles, que suelen ser la mayoría. FLARE necesita leer las probabilidades del modelo, algo que no todas las API ofrecen. Llevado al extremo, un sistema adaptativo es un agente que decide en cada paso si busca, dónde y con qué consulta.

## No confundir con

- **[[glosario/rag-agentico|RAG agéntico]]**: el modelo dirige todo el bucle con herramientas. El adaptativo suele decidir la estrategia una vez, al principio.

## Ver también

- [[rag/consultas-y-routing]]
- [[rag/paradigmas-avanzados]]
- [[patrones/04-enrutado]]
