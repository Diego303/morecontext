---
titulo: Entropía semántica
descripcion: "Medida de incertidumbre que muestrea varias respuestas, las agrupa por significado y calcula la entropía sobre los significados. Detecta confabulaciones."
estado: publicado
creado: 2026-12-23
categoria: evals
ingles: Semantic entropy
aliases: [semantic entropy, incertidumbre semántica, semantic entropy probes]
tags: [alucinacion, evals]
relacionados: ["[[rag/confianza]]", "[[glosario/alucinacion]]", "[[glosario/fidelidad]]", "[[glosario/temperatura]]"]
---

La entropía semántica mide cuánto duda un modelo sobre el significado de su respuesta, y no sobre sus palabras. Se generan varias respuestas a la misma pregunta, se agrupan las que significan lo mismo y se calcula la entropía sobre esos grupos ([Farquhar et al., Nature 2024](https://doi.org/10.1038/s41586-024-07421-0)). Si el modelo dice lo mismo con frases distintas, la entropía es baja; si cada vez dice una cosa, es alta.

## En la práctica

Detecta confabulaciones, respuestas arbitrarias e incorrectas, y funciona con preguntas nuevas sin conocer la respuesta de antemano. Mira al modelo y no a los documentos, así que sirve también sin RAG. Su problema es el coste: según los autores de las *Semantic Entropy Probes*, multiplica el cómputo entre 5 y 10 veces. Esas sondas aproximan la misma señal desde los estados ocultos de una sola generación, con un sobrecoste casi nulo, a cambio de necesitar acceso a los pesos del modelo ([Kossen et al., 2024](https://arxiv.org/abs/2406.15927)). En producción, resérvala para las respuestas de alto riesgo.

## No confundir con

- **Verificación de [[glosario/fidelidad|fidelidad]]**: comprueba que cada afirmación sale de los documentos. La entropía semántica mide la seguridad del modelo, que puede estar muy seguro de algo falso.

## Ver también

- [[rag/confianza]]
- [[glosario/alucinacion]]
- [[glosario/modelo-juez]]
