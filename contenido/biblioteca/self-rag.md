---
titulo: Self-RAG (Asai et al., 2023)
descripcion: "El trabajo que entrenó a un modelo para decidir cuándo recuperar y para criticar lo recuperado y su propia respuesta con tokens de reflexión. Qué aporta y por qué casi nadie lo usa tal cual."
estado: publicado
creado: 2026-12-23
tags: [biblioteca, rag, contexto, autocritica]
relacionados: ["[[glosario/self-rag]]", "[[rag/paradigmas-avanzados]]", "[[biblioteca/corrective-rag]]", "[[glosario/rag-adaptativo]]"]
autores: Asai et al.
anio: 2023
url: https://arxiv.org/abs/2310.11511
tipo: paper
tema: contexto
nivel: avanzado
---

*Self-RAG: Learning to Retrieve, Generate, and Critique through Self-Reflection* (Akari Asai, Zeqiu Wu, Yizhong Wang, Avirup Sil y Hannaneh Hajishirzi, de la Universidad de Washington, el Allen Institute for AI e IBM; publicado en ICLR 2024) parte de una crítica al RAG de siempre: recupera un número fijo de pasajes para cada pregunta, haga falta o no, y no comprueba si la respuesta se apoya en ellos. La propuesta es entrenar al propio modelo para que tome esas decisiones mientras escribe.

## La idea clave

El modelo aprende a generar, además del texto, unos **tokens de reflexión** que responden a cuatro preguntas:

| Token | Pregunta | Valores |
|---|---|---|
| *Retrieve* | ¿Conviene recuperar ahora? | Sí, no o continuar |
| *IsRel* | ¿Este pasaje es relevante? | Relevante o irrelevante |
| *IsSup* | ¿Lo que acabo de escribir está respaldado por el pasaje? | Del todo, en parte o nada |
| *IsUse* | ¿Cómo de útil es la respuesta? | De 1 a 5 |

Para enseñárselo, los autores entrenan primero un crítico con etiquetas que genera GPT-4 (entre 4.000 y 20.000 ejemplos por tipo de token) y comprueban que el crítico coincide con GPT-4 en más del 90 % de los casos en casi todas las categorías. Con ese crítico insertan los tokens en 150.000 pares de instrucción y respuesta, y ajustan sobre ellos modelos Llama 2 de 7.000 y 13.000 millones de parámetros. Al final, el generador emite los tokens él solo, sin crítico en la inferencia.

Al generar, el modelo trabaja frase a frase. Si decide recuperar, procesa varios pasajes en paralelo, escribe una continuación con cada uno y las ordena con una búsqueda en haz que pondera sus propias críticas. Esos pesos se ajustan en la inferencia: puedes primar que cada frase esté respaldada o que la respuesta sea completa sin volver a entrenar. Como recuperador usaron Contriever-MS MARCO, con hasta diez documentos por entrada.

En seis tareas de preguntas abiertas, razonamiento, verificación de hechos y generación larga, Self-RAG superó a Llama 2-chat y a Alpaca en todas, y a ChatGPT con recuperación en cuatro. En las tareas largas mejoró sobre todo la factualidad y la precisión de las citas.

## Por qué importa hoy

Puso en el mapa tres ideas que hoy se usan aunque no se entrene nada: no todas las preguntas necesitan recuperar, la relevancia de cada pasaje se puede juzgar por separado y cada frase de la respuesta se puede comprobar contra su fuente. El survey de Gao lo pone como ejemplo de [[glosario/rag-adaptativo|recuperación adaptativa]], junto a FLARE.

La versión que se usa en producción es más modesta: un grafo con un [[glosario/modelo-juez|modelo juez]] en cada paso, que evalúa lo recuperado, reescribe la pregunta si hace falta y comprueba la respuesta. Es el bucle correctivo del nivel 6 de la escalera de [[rag/decidir]].

## Qué leer primero

1. **La figura 1 y la tabla 1**, con el flujo y los cuatro tipos de tokens. Con eso tienes la idea.
2. **La sección 3.3**, sobre la inferencia: la búsqueda en haz por segmentos y cómo se ponderan las críticas.
3. **La sección 3.2**, si te interesa cómo se entrenan el crítico y el generador.
4. **La sección 5.2**, con los análisis: qué aporta cada pieza y cómo influye el tamaño de los datos de entrenamiento.

## Qué ha envejecido

- **Exige ajustar el modelo.** Hay que entrenar el generador con los tokens nuevos, así que no se aplica tal cual a un modelo por API. Los autores de [[biblioteca/corrective-rag|CRAG]] lo señalan: con cada modelo nuevo, Self-RAG necesita otro ajuste con instrucciones.
- **Los modelos.** Llama 2 y las comparaciones con ChatGPT de 2023 se han quedado atrás. Los modelos actuales siguen instrucciones de verificación con prompts, sin tokens especiales.
- **El coste de la inferencia.** Generar varias continuaciones por frase y ordenarlas multiplica las llamadas frente a un RAG lineal.

Las ideas siguen vigentes; la implementación con tokens entrenados se ve poco fuera de la investigación.

## Dónde lo ves en MoreContext

- [[rag/paradigmas-avanzados]]: Self-RAG y CRAG por dentro, y su versión práctica sin entrenar.
- [[rag/consultas-y-routing]]: decidir si hace falta recuperar.
- [[rag/generacion]]: comprobar que cada frase se apoya en su fuente.
- [[glosario/self-rag]], [[glosario/crag]] y [[glosario/rag-adaptativo]].
- [[biblioteca/corrective-rag]]: el mismo problema con un evaluador externo y sin tocar el generador.
