---
titulo: Biblioteca
descripcion: Papers y textos que conviene haber leído (o saber de qué van) para construir agentes, comentados con qué leer primero y qué ha envejecido.
creado: 2026-10-29
orden: 15
tags: [biblioteca]
relacionados: ["[[glosario/index]]", "[[cursos/la-ia-por-dentro/index]]", "[[paginas/fuentes]]"]
---

La biblioteca reúne **los textos de los que sale lo que enseña MoreContext**: papers clásicos, ensayos de los laboratorios y alguna especificación. No pretende ser exhaustiva. Entra un texto si cambió cómo se construye o si explica algo que usas a diario, y siempre enlazamos al original, que en casi todos los casos es gratuito.

## Cómo están comentadas

Cada ficha tiene la misma forma, para que decidas en dos minutos si merece tu tarde:

1. **De qué va**, en dos o tres frases.
2. **La idea clave**, explicada con nuestras palabras.
3. **Por qué importa hoy**, conectado con construir agentes en 2026.
4. **Qué leer primero**: secciones concretas y qué puedes saltarte.
5. **Qué ha envejecido**, porque ningún paper se lee igual años después.
6. **Dónde lo ves en MoreContext**: lecciones, glosario y patrones relacionados.

La cabecera indica autores, año, tipo (paper, ensayo, especificación o libro), tema y nivel. Las cifras que citamos salen del propio texto.

## Orden sugerido

**Cómo funciona por dentro.** [[biblioteca/el-perceptron]] → [[biblioteca/backpropagation]] → [[biblioteca/lstm]] → [[biblioteca/atencion-bahdanau]] → [[biblioteca/attention-is-all-you-need]]. Acompáñalo con [[cursos/la-ia-por-dentro/index]].

**Del modelo de lenguaje al asistente.** [[biblioteca/gpt-3-few-shot]] → [[biblioteca/leyes-de-escalado-y-chinchilla]] → [[biblioteca/instructgpt]] → [[biblioteca/constitutional-ai]].

**Razonar.** [[biblioteca/chain-of-thought]] → [[biblioteca/deepseek-r1]].

**Contexto y RAG.** [[biblioteca/rag-lewis-2020]] → [[biblioteca/lost-in-the-middle]] → [[biblioteca/context-rot]] → [[biblioteca/context-engineering-anthropic]].

**RAG a fondo.** [[biblioteca/survey-rag-gao]] → [[biblioteca/seven-failure-points]] → [[biblioteca/reciprocal-rank-fusion]] → [[biblioteca/contextual-retrieval]] → [[biblioteca/self-rag]] → [[biblioteca/corrective-rag]] → [[biblioteca/graphrag-local-a-global]].

**Dónde falla el RAG.** [[biblioteca/limites-de-los-embeddings]] → [[biblioteca/bright]] → [[biblioteca/clasheval]] → [[biblioteca/contexto-suficiente]] → [[biblioteca/alucinaciones-en-herramientas-juridicas]].

**Agentes y herramientas.** [[biblioteca/react]] → [[biblioteca/toolformer]] → [[biblioteca/building-effective-agents]] → [[biblioteca/multi-agent-research-system]] → [[biblioteca/effective-harnesses]] → [[biblioteca/harness-engineering-openai]].

**Seguridad.** [[biblioteca/inyeccion-indirecta-greshake]] → [[biblioteca/patrones-contra-inyeccion]] → [[biblioteca/camel]].

**Evals y especificación.** [[biblioteca/llm-as-a-judge]] → [[biblioteca/demystifying-evals]] → [[biblioteca/ears]].

> [!consejo] Si solo tienes una tarde
> Lee [[biblioteca/building-effective-agents]], [[biblioteca/lost-in-the-middle]] y [[biblioteca/inyeccion-indirecta-greshake]]. Cubren cómo diseñar, qué meter en el contexto y qué puede salir mal.
