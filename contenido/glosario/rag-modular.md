---
titulo: RAG modular
descripcion: Paradigma de RAG que rompe el pipeline en módulos intercambiables, como búsqueda, memoria, enrutado o fusión, y los combina en flujos con ramas o bucles.
estado: publicado
creado: 2026-12-23
categoria: contexto
ingles: Modular RAG
aliases: [modular RAG, RAG por módulos]
tags: [rag]
relacionados: ["[[rag/que-es]]", "[[glosario/naive-rag]]", "[[glosario/rag-agentico]]", "[[patrones/04-enrutado]]"]
---

El RAG modular es el tercero de los paradigmas que ordena el survey de Gao et al., después del [[glosario/naive-rag|naive]] y el avanzado. El pipeline deja de ser una línea fija y se rompe en módulos intercambiables (búsqueda, memoria, [[patrones/04-enrutado|enrutado]], fusión, predicción, adaptadores de tarea) que se combinan en flujos lineales, condicionales, ramificados o en bucle ([Gao et al., 2024](https://arxiv.org/abs/2407.21059)).

## En la práctica

Es como están construidos casi todos los RAG serios aunque nadie los llame así: un router que decide la fuente, una búsqueda híbrida, un reranker que se puede cambiar por otro y un paso de verificación que a veces vuelve a buscar. Pensar en módulos ayuda a sustituir una pieza y medir su efecto sin tocar el resto.

## No confundir con

- **[[glosario/rag-agentico|RAG agéntico]]**: en el modular el flujo lo diseñas tú, aunque tenga ramas; en el agéntico lo decide el modelo en cada paso.

## Ver también

- [[rag/que-es]]
- [[rag/anatomia]]
- [[rag/consultas-y-routing]]
- [[glosario/rag-adaptativo]]
