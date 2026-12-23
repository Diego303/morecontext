---
titulo: TruLens
descripcion: Biblioteca MIT para trazar y evaluar aplicaciones con LLM y agentes, con trazas OpenTelemetry y la tríada RAG de relevancia del contexto, groundedness y relevancia de la respuesta.
estado: publicado
creado: 2026-12-23
tags: [evals, observabilidad, rag]
relacionados: ["[[rag/evaluacion]]", "[[glosario/modelo-juez]]", "[[glosario/fidelidad]]", "[[herramientas/ragas]]"]
categoria: evals
licencia: MIT
open_source: true
lenguajes: [Python]
url: https://www.trulens.org
repositorio: https://github.com/truera/trulens
version: "2.17.2"
revisado: 2026-12-23
---

TruLens es una biblioteca de Python, con licencia MIT, para instrumentar y evaluar aplicaciones con modelos de lenguaje y agentes. Registra cada paso como un *span* de OpenTelemetry, así que las trazas se pueden exportar a cualquier backend compatible con OTLP, y puntúa esos pasos con [[glosario/modelo-juez|modelos juez]] que explican su nota. Las evaluaciones corren a medida que llegan las trazas o después, sobre un conjunto de datos. La versión comprobada es la 2.17.2, del 14 de diciembre de 2026.

## Para qué sirve

- La **tríada RAG**: relevancia del contexto, *groundedness* (si la respuesta se apoya en el contexto, la [[glosario/fidelidad|fidelidad]]) y relevancia de la respuesta. Son las tres comprobaciones sin referencia que resume [[rag/evaluacion]].
- Comparar versiones de una aplicación por calidad, latencia y coste, con la traza de cada respuesta para encontrar dónde falla.
- Evaluar agentes, con evaluadores específicos para sus pasos.

## Cuándo usarla

Cuando ya tienes un RAG funcionando y quieres medir cada etapa sin escribir los jueces desde cero, con trazas que puedes llevar a tu sistema de [[glosario/observabilidad|observabilidad]]. Los jueces llaman a un proveedor que eliges al instalar: OpenAI, LiteLLM (con Anthropic, Cohere, Mistral y otros), Google, Bedrock o Snowflake Cortex.

## Cuándo no

- Si todavía no tienes un [[glosario/conjunto-de-evaluacion|conjunto de evaluación]] propio: la herramienta no lo sustituye.
- Para fiarte de las puntuaciones sin calibrarlas: un juez también se equivoca. Mide su acierto con etiquetas humanas antes de usarlo para decidir ([[rag/confianza]]).
- Si tu equipo ya trabaja con otra librería de evaluación: cambiar cuesta más que lo que ganas. Dos librerías pueden calcular la misma métrica de forma distinta; lee cómo la calcula cada una ([[rag/evaluacion]]).

## Ejemplo mínimo

Instrumentar la etapa de recuperación, del README oficial (sin ejecutar aquí). El decorador marca la función como un *span* de recuperación y guarda la consulta y los contextos devueltos, que luego usan los jueces de la tríada:

```python title="rag_instrumentado.py"
from trulens.core.otel.instrument import instrument
from trulens.otel.semconv.trace import SpanAttributes

class MyRAG:
    @instrument(
        span_type=SpanAttributes.SpanType.RETRIEVAL,
        attributes={
            SpanAttributes.RETRIEVAL.QUERY_TEXT: "query",
            SpanAttributes.RETRIEVAL.RETRIEVED_CONTEXTS: "return",
        },
    )
    def retrieve(self, query: str) -> list: ...
```

Se instala con `pip install trulens` más el paquete del proveedor de los jueces, por ejemplo `trulens-providers-litellm`. El *quickstart* del repositorio monta un RAG desde cero y lo evalúa con la tríada.

## Alternativas

- [[herramientas/ragas]]: métricas de RAG sin anotaciones, con un modelo como juez.
- [[herramientas/deepeval]] y [[herramientas/promptfoo]]: evaluación como tests.
- [[herramientas/arize-phoenix]] y [[herramientas/langfuse]]: trazas y evaluación en un panel.

## Enlaces

- Web y documentación: [trulens.org](https://www.trulens.org)
- La tríada RAG: [trulens.org/getting_started/core_concepts/rag_triad](https://www.trulens.org/getting_started/core_concepts/rag_triad/)
- Repositorio y *releases*: [github.com/truera/trulens](https://github.com/truera/trulens)
