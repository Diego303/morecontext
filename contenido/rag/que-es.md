---
titulo: Qué es RAG
descripcion: "Por qué un modelo necesita recuperar información al responder, de dónde sale el término, cómo ha evolucionado de 2017 a 2026 y cuándo conviene RAG, ajuste fino o contexto largo."
estado: publicado
creado: 2026-12-21
revisado: 2026-12-21
orden: 1
glifo: hojas
tags: [rag, fundamentos, contexto]
relacionados: ["[[glosario/rag]]", "[[biblioteca/rag-lewis-2020]]", "[[modelos/10-prompting-rag-o-fine-tuning]]", "[[docs/contexto/03-rag]]", "[[glosario/contexto-largo]]"]
consultas:
  - "por qué un modelo necesita buscar en mis documentos"
  - "recuperación aumentada frente a ajuste fino para meter conocimiento"
  - "de dónde viene el término retrieval augmented generation"
---

**RAG** (*retrieval-augmented generation*, generación aumentada por recuperación) consiste en darle a un [[glosario/llm|modelo de lenguaje]], en el momento de responder, la información que necesita y que no está en sus pesos, no es fiable o se ha quedado vieja. El modelo no aprende nada: lee lo que le pasas y responde con eso delante. Hoy el término cubre un campo entero, de la ingesta de documentos a los agentes que deciden qué buscar, y la regla práctica cabe en una línea: si el conocimiento cambia, hay que citarlo o depende de quién pregunta, va en la recuperación y no en el modelo.

## Memoria paramétrica y no paramétrica

Todo lo que un modelo «sabe» vive en dos sitios. La **memoria paramétrica** son sus pesos: consultarla es barato, pero está congelada en la fecha de corte del entrenamiento, comprimida con pérdida y sin procedencia, porque el modelo no puede decirte de dónde sacó un dato. La **memoria no paramétrica** es lo que le pones en el contexto: la actualizas cuando quieras, se puede auditar y es específica de tu caso, pero está limitada por la [[glosario/ventana-de-contexto|ventana de contexto]] y por la calidad de lo que eliges meter.

Los dos nombres vienen del paper que acuñó el término. Lewis et al. (Facebook AI Research, NeurIPS 2020) combinaron un generador preentrenado, la memoria paramétrica, con un índice vectorial denso de Wikipedia, la no paramétrica, al que se accede con un buscador neuronal ([arXiv 2005.11401](https://arxiv.org/abs/2005.11401); lo tienes comentado en [[biblioteca/rag-lewis-2020]]). Formalmente, RAG es condicionar la generación a documentos recuperados:

```text
P(y | x)  ≈   Σ   p_η(z | x) · p_θ(y | x, z)
            z ∈ top-k
```

Dicho en palabras: la probabilidad de la respuesta *y* a la pregunta *x* se aproxima sumando, para cada uno de los *k* documentos *z* que el buscador (p_η) puntúa más alto, la probabilidad que el buscador asigna a ese documento multiplicada por la probabilidad de que el generador (p_θ) produzca *y* leyendo la pregunta y ese documento. En el paper, buscador y generador se ajustaban juntos, de extremo a extremo. Hoy, con modelos que usas por API, se preparan por separado y lo recuperado se pega en el prompt.

## Lo que el modelo no sabe

El conocimiento de un modelo tiene tres límites. Está **congelado**: lo que pasó después del corte no existe para él. Es **limitado**: tus contratos, tu wiki interna o los tickets de ayer nunca estuvieron en sus datos. Y **no se puede verificar**: aunque acierte, no puede señalar la fuente. Recuperar en el momento de responder vuelve ese conocimiento actualizable, ampliable y citable sin reentrenar nada.

Cuando el modelo rellena el hueco con texto fluido pero falso, hablamos de [[glosario/alucinacion|alucinación]]. El survey de [Ji et al. (2022)](https://arxiv.org/abs/2202.03629) distingue dos tipos: la **intrínseca** contradice la fuente que el modelo tiene delante, y la **extrínseca** añade algo que la fuente ni respalda ni contradice. En un RAG la fuente es el contexto recuperado, así que las dos se pueden comprobar.

Lo contrario es el [[glosario/grounding]]: que cada afirmación de la respuesta esté respaldada por el contexto. Su medida en RAG se llama [[glosario/fidelidad]] (*faithfulness*). RAG reduce la alucinación, pero no la elimina: el modelo puede ignorar el contexto, mezclarlo con lo que trae de sus pesos o fiarse de un documento equivocado. Por eso un sistema serio mide la fidelidad y deja al modelo decir «no lo encuentro en las fuentes», como se ve en [[rag/generacion]].

> [!aviso] Con RAG también se alucina
> Un estudio de Stanford sobre herramientas jurídicas comerciales con RAG, cuyos proveedores decían eliminar o evitar las alucinaciones, midió entre un 17 % y un 33 % de respuestas con alucinaciones ([Magesh et al., 2024](https://arxiv.org/abs/2405.20362)). Recuperar ayuda; no sustituye a medir.

## De 2017 a 2026

La idea de buscar antes de responder es anterior al nombre. Estos son los hitos que más pesan en cómo se construye un RAG hoy.

| Año | Hitos | Por qué importa |
|---|---|---|
| 2017 | [DrQA](https://arxiv.org/abs/1704.00051) (Chen et al.) | Fija el patrón buscador + lector: un buscador elige artículos de Wikipedia y un lector extrae la respuesta |
| 2020 | [REALM](https://arxiv.org/abs/2002.08909) (Google), [DPR](https://arxiv.org/abs/2004.04906) (Facebook AI), [RAG](https://arxiv.org/abs/2005.11401) (Lewis et al.) y [FiD](https://arxiv.org/abs/2007.01282) | Se acuña el término RAG y la recuperación densa supera a [[glosario/bm25\|BM25]] en preguntas de dominio abierto |
| 2021 | [RETRO](https://arxiv.org/abs/2112.04426) (DeepMind) | El modelo recupera de una base de 2 billones de tokens dentro de su propia arquitectura |
| 2022 | [Atlas](https://arxiv.org/abs/2208.03299), [ReAct](https://arxiv.org/abs/2210.03629) y [HyDE](https://arxiv.org/abs/2212.10496) | Razonar intercalando búsquedas ([[biblioteca/react\|ReAct]]); buscar con un documento hipotético en lugar de con la pregunta ([[glosario/hyde\|HyDE]]) |
| 2023 | [FLARE](https://arxiv.org/abs/2305.06983), [Lost in the Middle](https://arxiv.org/abs/2307.03172), [Self-RAG](https://arxiv.org/abs/2310.11511) y el survey de [Gao et al.](https://arxiv.org/abs/2312.10997) | El modelo decide cuándo buscar y critica lo que usa; se descubre el [[glosario/lost-in-the-middle\|sesgo posicional]]; el campo se ordena en paradigmas |
| 2024 | [GraphRAG](https://arxiv.org/abs/2404.16130) (Microsoft), [RAPTOR](https://arxiv.org/abs/2401.18059), [CRAG](https://arxiv.org/abs/2401.15884), [ColPali](https://arxiv.org/abs/2407.01449), [Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval) (Anthropic), [late chunking](https://arxiv.org/abs/2409.04701) (Jina AI), [LightRAG](https://arxiv.org/abs/2410.05779) y [MCP](https://www.anthropic.com/news/model-context-protocol) (Anthropic, noviembre) | El campo se diversifica: grafos, jerarquías de resúmenes, páginas leídas como imagen y un protocolo abierto para conectar herramientas y datos |
| 2025 | [Context Rot](https://www.trychroma.com/research/context-rot) (Chroma, julio), [*Effective context engineering*](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents) (Anthropic, septiembre), [Search-R1](https://arxiv.org/abs/2503.09516) y productos de *[[glosario/deep-research\|deep research]]* como el de [OpenAI](https://openai.com/index/introducing-deep-research/) (febrero) | La ventana larga no sustituye a elegir bien el contexto; buscar pasa a ser una política que el modelo aprende con refuerzo |
| 2026 | Revisión de abril del survey de [Singh et al.](https://arxiv.org/abs/2501.09136) sobre RAG agéntico | El [[glosario/rag-agentico\|RAG agéntico]] se asienta como paradigma propio, organizado por patrones: reflexión, planificación, uso de herramientas y colaboración entre agentes |

Leída de arriba abajo, la tabla cuenta tres movimientos. Primero se mejora la búsqueda. Después el modelo gana la decisión de cuándo y qué buscar. Al final la recuperación pasa a ser una herramienta más de un agente, y la pregunta central se desplaza a qué entra en la ventana. [[glosario/self-rag|Self-RAG]], [[glosario/crag|CRAG]], [[glosario/raptor|RAPTOR]], [[glosario/rag-adaptativo|FLARE]] y [[glosario/cag|CAG]], por dentro y con cuándo merece la pena cada uno: [[rag/paradigmas-avanzados]].

## Cuatro paradigmas

El survey de Gao et al. ordena la evolución en tres paradigmas, y la literatura de 2025 y 2026 añade un cuarto. Se acumulan: un RAG agéntico sigue teniendo índice, *[[glosario/reranking|reranker]]* y prompt de generación; lo que cambia es quién decide.

- **Naive RAG**: indexar, recuperar y generar, sin optimizaciones; Gao lo describe como un esquema *retrieve-read*. Lo tienes desmontado pieza a pieza en [[rag/anatomia]].
- **Advanced RAG**: añade mejoras antes de recuperar (mejor indexación, metadatos, reescritura de la consulta) y después (reordenar y comprimir lo recuperado), que desarrollan [[rag/recuperacion]] y [[rag/reranking-y-contexto]].
- **Modular RAG**: el pipeline se rompe en módulos intercambiables (búsqueda, memoria, [[patrones/04-enrutado|enrutado]], fusión, predicción, adaptadores de tarea) que se combinan en flujos lineales, condicionales, ramificados o en bucle ([Gao et al., 2024](https://arxiv.org/abs/2407.21059)).
- **Agentic RAG**: un agente decide cuándo, dónde y cómo recuperar dentro de un bucle de razonamiento y uso de herramientas; es el tema de [[rag/agentico]].

## RAG, ajuste fino o contexto largo

Hay tres formas de que un modelo responda con conocimiento que no trae de serie: recuperarlo, entrenarlo en los pesos o meterlo entero en la ventana. Cada una sirve para una cosa.

| Necesidad | RAG | Ajuste fino | Contexto largo (meterlo todo) |
|---|---|---|---|
| Conocimiento que cambia a diario | Ideal | Malo: hay que reentrenar | Bueno si cabe |
| Citar fuentes y auditar | Ideal | No | Posible |
| Control de acceso por usuario | Ideal: se filtra al recuperar | Imposible | Difícil |
| Enseñar formato, estilo o tarea | Pobre | Ideal | Pobre (*[[glosario/few-shot\|few-shot]]*) |
| Corpus pequeño (menos de unos 200.000 tokens) | A menudo innecesario | No | Ideal, con *prompt caching* |
| Corpus enorme (millones de documentos) | La única opción viable | No | Imposible |

**El conocimiento va a la recuperación; el comportamiento, al ajuste fino.** Ovadia et al. (Microsoft, EMNLP 2024) compararon [[glosario/fine-tuning|ajuste fino]] no supervisado y RAG para inyectar conocimiento, y RAG ganó de forma consistente, tanto con conocimiento que el modelo ya había visto como con conocimiento nuevo ([Fine-Tuning or Retrieval?](https://aclanthology.org/2024.emnlp-main.15)). Además, los modelos aprenden mal hechos nuevos por ajuste fino, salvo que vean muchas variaciones del mismo hecho. El ajuste fino queda para formato, estilo y tarea; el árbol de decisión completo está en [[modelos/10-prompting-rag-o-fine-tuning]].

**Si tu corpus cabe en la ventana, prueba primero sin RAG.** Anthropic lo dice de forma explícita: si la base de conocimiento ocupa menos de 200.000 tokens (unas 500 páginas), puedes meterla entera en el prompt, y el [[docs/contexto/02-prompt-caching|prompt caching]] abarata y acelera las llamadas que repiten ese prefijo ([Introducing Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval)). Algunos papers llaman a esta variante CAG, *cache-augmented generation* ([Chan et al., 2024](https://arxiv.org/abs/2412.15605)). Si el corpus crece, cambia a diario o cada usuario ve una parte distinta, vuelves al RAG.

**[[glosario/contexto-largo|Contexto largo]] y RAG se combinan.** Una ventana grande no te ahorra elegir: en el informe [[biblioteca/context-rot|Context Rot]] de Chroma, con 18 modelos, el rendimiento se vuelve menos fiable a medida que crece la entrada, incluso en tareas sencillas. Anthropic trata el contexto como un recurso finito con rendimientos decrecientes ([[biblioteca/context-engineering-anthropic]]). El patrón maduro combina las tres piezas: un modelo ajustado o bien instruido para usar contexto, RAG para seleccionar el conocimiento y la ventana larga para razonar con lo seleccionado, por ejemplo con documentos completos en lugar de fragmentos diminutos.

> [!consejo] Para practicarlo
> Monta el RAG más pequeño que funciona con [[recetas/rag-minimo-viable]] y después recorre el bloque de la ruta [[roadmap/30-contexto-y-rag/index]], que va de los *[[glosario/embeddings|embeddings]]* a las respuestas con citas y la memoria entre sesiones.

## Ver también

- [[rag/anatomia]]: las ocho capas y los dos pipelines de un RAG.
- [[rag/agentico]]: cuando un agente decide qué buscar.
- [[rag/decidir]]: qué montar según tu caso.
- [[docs/contexto/03-rag]]: la referencia técnica, con un ejemplo completo.
- [[biblioteca/rag-lewis-2020]]: el paper que acuñó el término.
- [[modelos/10-prompting-rag-o-fine-tuning]]: prompting, RAG o ajuste fino.
- [[glosario/rag]]
