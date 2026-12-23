---
titulo: Conjunto de evaluación para un RAG
descripcion: Plantilla YAML para un conjunto de evaluación de RAG con preguntas por tipo, documentos relevantes, respuesta de referencia, preguntas sin respuesta y las métricas que se calculan con cada campo.
estado: publicado
creado: 2026-12-23
tipo: checklist
formato: yaml
archivo: evaluacion-rag.yaml
tags: [plantillas, rag, evals]
relacionados: ["[[rag/evaluacion]]", "[[glosario/conjunto-de-evaluacion]]", "[[cursos/rag-a-fondo/10-evaluar-un-rag]]", "[[cursos/evals-para-agentes/02-datasets-de-evaluacion]]"]
---

Un [[glosario/conjunto-de-evaluacion|conjunto de evaluación]] en un solo archivo: cada caso dice qué se pregunta, de qué tipo es, qué documentos lo responden y qué debería contestar el sistema, incluido «no lo sé». Con esos campos calculas las métricas de recuperación y de respuesta de [[rag/evaluacion]], por separado y por tipo de pregunta.

## Cuándo usarla

- Antes de tocar nada de un RAG: sin conjunto, cada cambio se juzga por intuición.
- Al comparar dos configuraciones (troceado, modelo de *embeddings*, *reranker*, prompt) con las mismas preguntas.
- Como suite de regresión: cada fallo de producción entra como caso nuevo.

## La plantilla

```yaml title="evaluacion-rag.yaml"
# Conjunto de evaluación de RAG · versión del formato 1
sistema: "<NOMBRE DEL SISTEMA>"
version_conjunto: "<AAAA-MM-DD o número>"
corpus:
  version_indice: "<VERSIÓN O FECHA DEL ÍNDICE CONTRA EL QUE SE ETIQUETÓ>"
  granularidad_juicios: documento   # documento | fragmento

# Qué se calcula y con qué umbral se da por bueno. Los umbrales los fijas tú con la línea base.
metricas:
  recuperacion:
    - {nombre: recall_at_k, k: 10, umbral: null}   # la más importante: lo que no se recupera no existe
    - {nombre: mrr, umbral: null}                  # cuando importa que el primero sea bueno
    - {nombre: ndcg_at_k, k: 10, umbral: null}     # si hay grados de relevancia
  respuesta:
    - {nombre: fidelidad, necesita_referencia: false, umbral: null}
    - {nombre: correccion, necesita_referencia: true, umbral: null}
    - {nombre: calidad_citas, necesita_referencia: false, umbral: null}      # se comprueba con código
    - {nombre: abstencion_correcta, necesita_referencia: true, umbral: null} # solo casos sin respuesta

# Tipos de pregunta: reparte los casos entre todos los que se den en tu uso real.
tipos: [factual, varios_saltos, comparativa, sin_respuesta, con_filtros, ambigua, identificador, temporal]

casos:
  - id: "<f-001>"
    tipo: factual
    origen: real                 # real | sintetica | regresion
    pregunta: "<LA PREGUNTA, TAL COMO LA ESCRIBE EL USUARIO>"
    relevantes:                  # documentos o fragmentos que la responden, con su grado
      - {id: "<doc-12>", grado: 2}   # 2 responde · 1 ayuda · 0 no sirve
    respuesta_referencia: "<LA RESPUESTA CORRECTA, CORTA>"
    debe_abstenerse: false
    filtros: {}
    notas: ""

  - id: "<s-001>"
    tipo: sin_respuesta
    origen: sintetica
    pregunta: "<UNA PREGUNTA PLAUSIBLE QUE TU CORPUS NO PUEDE RESPONDER>"
    relevantes: []
    respuesta_referencia: null
    debe_abstenerse: true
    filtros: {}
    notas: "<POR QUÉ NO ESTÁ EN EL CORPUS>"
```

## Cómo rellenarla

- **`version_indice`**: contra qué índice se etiquetaron los relevantes. Si reindexas con otro troceado, los ids de fragmento cambian y los juicios por fragmento hay que rehacerlos.
- **`granularidad_juicios`**: por documento es más barato de etiquetar y basta para empezar; por fragmento hace falta para comparar troceados.
- **`umbral`**: déjalo en `null` hasta tener la línea base. Después, fija el mínimo que aceptas por métrica y, si quieres, por tipo de pregunta.
- **`tipo`**: cada caso con uno. Las métricas se miran por tipo para ver en cuál mejora o empeora cada cambio.
- **`origen`**: las preguntas reales de usuarios (registros, tickets, búsquedas internas) son las más valiosas. Las sintéticas, generadas a partir de fragmentos, cubren los tipos que faltan; revísalas a mano y quita las que copian el vocabulario del fragmento.
- **`relevantes`**: con grado si vas a calcular nDCG; si no, basta con el id.
- **`debe_abstenerse`**: `true` en las preguntas sin respuesta. Son las que miden si el sistema se abstiene en lugar de inventar.
- **Tamaño**: Anthropic recomienda empezar con 20 a 50 tareas sacadas de fallos reales; después, crecer por tipos de pregunta ([[rag/evaluacion]]).

## Ejemplo

Dos casos de un asistente de recursos humanos:

```yaml
casos:
  - id: "f-014"
    tipo: temporal
    origen: regresion
    pregunta: "¿cuántos días de teletrabajo tengo a la semana?"
    relevantes:
      - {id: "acuerdo-teletrabajo-2026", grado: 2}
    respuesta_referencia: "Tres días a la semana, según el acuerdo de 2026."
    debe_abstenerse: false
    filtros: {}
    notas: "Antes respondía con el acuerdo de 2025 (dos días)."

  - id: "s-003"
    tipo: sin_respuesta
    origen: sintetica
    pregunta: "¿cuál es el plus de nocturnidad en la planta de Oporto?"
    relevantes: []
    respuesta_referencia: null
    debe_abstenerse: true
    filtros: {}
    notas: "El corpus no tiene el convenio de Portugal."
```

## Errores típicos

- **Solo preguntas fáciles.** Si todas son de un hecho y copian el vocabulario del documento, todo sale verde. Mete varios saltos, identificadores, preguntas temporales y preguntas sin respuesta.
- **Sin preguntas sin respuesta.** No puedes medir la [[glosario/abstencion|abstención]], y el sistema que siempre responde parece el mejor.
- **Medir solo la respuesta final.** Calcula también las métricas de recuperación: si el recall de la primera etapa es bajo, el *reranker* no tiene qué ordenar.
- **Un conjunto congelado.** El conjunto evoluciona con el producto, y cada fallo de producción entra como caso de regresión.
- **Fiarse de un juez sin calibrar** para la fidelidad o la corrección. Mídelo antes contra etiquetas humanas ([[recetas/validar-un-modelo-juez]]).

## Relacionadas

- [[rag/evaluacion]]: las métricas, el juez y cómo construir el conjunto.
- [[cursos/rag-a-fondo/10-evaluar-un-rag]]: el conjunto en código, con sus métricas.
- [[plantillas/prompt-rag-con-citas]]
- [[plantillas/checklist-de-rag]]
