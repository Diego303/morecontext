---
titulo: ARES
descripcion: Marco de evaluación de RAG de Stanford, Apache-2.0, que entrena jueces ligeros con datos sintéticos y corrige su error con unos cientos de anotaciones humanas mediante inferencia asistida por predicción.
estado: publicado
creado: 2026-12-23
tags: [evals, rag, metricas]
relacionados: ["[[rag/evaluacion]]", "[[glosario/modelo-juez]]", "[[glosario/fidelidad]]", "[[herramientas/ragas]]"]
categoria: evals
licencia: Apache-2.0
open_source: true
lenguajes: [Python]
url: https://ares-ai.vercel.app
repositorio: https://github.com/stanford-futuredata/ARES
version: "0.6.6"
revisado: 2026-12-23
---

ARES (*Automated RAG Evaluation System*) evalúa un [[glosario/rag|RAG]] en tres dimensiones: relevancia del contexto, [[glosario/fidelidad|fidelidad]] de la respuesta y relevancia de la respuesta. Genera sus propios datos sintéticos, ajusta con ellos [[glosario/modelo-juez|jueces]] ligeros para cada dimensión y, para corregir los errores de esos jueces, usa un conjunto pequeño de anotaciones humanas con inferencia asistida por predicción (PPI), que da intervalos de confianza. Según el artículo (Saad-Falcon et al., NAACL 2024), evaluó bien sistemas RAG en ocho tareas de KILT, SuperGLUE y AIS con solo unos cientos de anotaciones humanas.

La librería es Apache-2.0 y se instala con `pip install ares-ai`. La versión comprobada en PyPI es la 0.6.6, de julio de 2024, y el último cambio de su rama principal es del 28 de marzo de 2025: trátala como código de investigación con poco mantenimiento.

## Para qué sirve

- Entender una idea que sigue vigente: un juez automático barato, más unos cientos de etiquetas humanas, da una estimación con intervalo de confianza en lugar de una nota sin error conocido ([[rag/evaluacion]]).
- Comparar configuraciones de un RAG con la misma vara cuando etiquetarlo todo a mano no es viable.

## Cuándo usarla

Cuando tienes las tres piezas que pide el README: un conjunto de validación con preferencias humanas sobre tripletas de pregunta, documento y respuesta (al menos 50 ejemplos, idealmente varios cientos), unos ejemplos *few-shot* para puntuar cada dimensión y un conjunto mucho mayor de tripletas sin etiquetar salidas de tu RAG.

## Cuándo no

- Si quieres una librería mantenida y fácil de integrar en CI: [[herramientas/ragas|Ragas]], [[herramientas/deepeval|DeepEval]], [[herramientas/trulens|TruLens]] o [[herramientas/promptfoo|promptfoo]].
- Sin GPU para ajustar los jueces: el apéndice del README pide una GPU de la clase A100 y unos 100 GB de disco si no usas la API de OpenAI.

## Ejemplo mínimo

La configuración de PPI del README, sin ejecutar aquí: necesita sus ficheros de ejemplo y una API o un servidor vLLM. Los ejemplos del README usan modelos de OpenAI de 2023 y 2024; cambia `llm_judge` por el que uses.

```python title="ares_ppi.py"
from ares import ARES

ppi_config = {
    "evaluation_datasets": ["nq_unlabeled_output.tsv"],          # salidas sin etiquetar de tu RAG
    "few_shot_examples_filepath": "nq_few_shot_prompt_for_judge_scoring.tsv",
    "llm_judge": "gpt-3.5-turbo-1106",                            # el modelo juez
    "labels": ["Context_Relevance_Label"],                        # qué dimensión evaluar
    "gold_label_path": "nq_labeled_output.tsv",                   # anotaciones humanas para PPI
}
ares = ARES(ppi=ppi_config)
print(ares.evaluate_RAG())
```

## Alternativas

- [[herramientas/ragas]]: métricas de RAG sin referencia con jueces LLM.
- [[herramientas/trulens]]: tríada RAG sobre trazas OpenTelemetry.
- [[recetas/validar-un-modelo-juez]]: medir tu propio juez contra etiquetas humanas, que es la parte de ARES que más importa.

## Enlaces

- Artículo: [ARES, arXiv 2311.09476](https://arxiv.org/abs/2311.09476)
- Repositorio, README y licencia: [github.com/stanford-futuredata/ARES](https://github.com/stanford-futuredata/ARES)
- Documentación: [ares-ai.vercel.app](https://ares-ai.vercel.app)
- Dónde sale en MoreContext: [[rag/evaluacion]]
