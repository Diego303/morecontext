---
titulo: Introducing Contextual Retrieval (Anthropic, 2024)
descripcion: "El artículo de Anthropic que propuso anteponer a cada fragmento un contexto escrito por un modelo antes de indexarlo, y que midió cuánto bajan los fallos de recuperación con BM25 y reranking."
estado: publicado
creado: 2026-12-23
tags: [biblioteca, rag, contexto, recuperacion]
relacionados: ["[[glosario/recuperacion-contextual]]", "[[rag/recuperacion]]", "[[rag/chunking]]", "[[cursos/rag-a-fondo/03-recuperar-bien]]", "[[rag/reranking-y-contexto]]"]
autores: Anthropic (Daniel Ford)
anio: 2024
url: https://www.anthropic.com/news/contextual-retrieval
tipo: ensayo
tema: contexto
nivel: intermedio
---

*Introducing Contextual Retrieval* (Anthropic, 19 de septiembre de 2024) ataca un fallo que aparece en cuanto troceas documentos: un fragmento suelto pierde el sujeto. «Los ingresos de la empresa crecieron un 3 % respecto al trimestre anterior» no dice qué empresa ni qué trimestre, y ni los *embeddings* ni [[glosario/bm25|BM25]] pueden recuperarlo para una pregunta sobre ACME en el segundo trimestre de 2023. La propuesta es que un modelo escriba, para cada fragmento, el contexto que le falta.

## La idea clave

La técnica tiene dos partes que comparten el mismo paso previo. Un modelo recibe el documento entero y uno de sus fragmentos, y devuelve un texto breve que sitúa el fragmento en su documento. Ese texto, de 50 a 100 tokens según el artículo, se antepone al fragmento antes de embeberlo (*contextual embeddings*) y antes de indexarlo en BM25 (*contextual BM25*). El prompt que publicaron, el que usaron con Claude 3 Haiku, pide un contexto breve que sitúe el fragmento dentro del documento para mejorar su recuperación, y que el modelo no responda nada más.

Como el documento entero se repite en cada llamada, el [[glosario/prompt-caching|prompt caching]] lo carga una vez y abarata el resto. Es lo que hace viable la técnica con miles de fragmentos.

Lo midieron en varios dominios (código, ficción, artículos de arXiv y artículos científicos) con la tasa de fallos de recuperación en el top-20: el porcentaje de documentos relevantes que no aparecen entre los veinte primeros fragmentos. Frente a *embeddings* simples:

| Configuración | Fallos en el top-20 | Reducción |
|---|---|---|
| *Embeddings* simples | 5,7 % | |
| *Embeddings* contextuales | 3,7 % | 35 % |
| *Embeddings* y BM25 contextuales | 2,9 % | 49 % |
| Lo anterior más [[glosario/reranking\|reranking]] | 1,9 % | 67 % |

El 67 % es la combinación de las tres piezas; el reranking solo no da esa cifra. Probaron también a añadir resúmenes genéricos del documento a cada fragmento y la indexación basada en resúmenes, y cuentan que ganaron poco o rindieron mal.

## Por qué importa hoy

Es la mejora de recuperación más fácil de adoptar que hay: cambia la indexación y deja intacto el pipeline de consulta. En la escalera de [[rag/decidir]] es parte del paso que lleva de una búsqueda híbrida básica a una con reranker.

El artículo deja además dos ideas que se citan aparte. La primera: si tu base de conocimiento cabe en unos 200.000 tokens, unas 500 páginas, prueba antes a meterla entera en el prompt, sin RAG. La segunda: las mejoras se acumulan, y la mejor configuración que probaron junta *embeddings* contextuales, BM25 contextual, reranking y veinte fragmentos en el contexto.

## Qué leer primero

1. **«The context conundrum in traditional RAG»**, con el ejemplo del fragmento sin sujeto.
2. **«Implementing Contextual Retrieval»**, con el prompt y el flujo de preprocesado.
3. **Los resultados con reranking** y la conclusión, que resume todas las combinaciones.
4. **«Implementation considerations»**: tamaño y frontera de los fragmentos, modelo de *embeddings*, prompts adaptados al dominio y número de fragmentos.

El apéndice desglosa los resultados por conjunto y por modelo de *embeddings*; consúltalo si dudas de cómo se comporta en un dominio parecido al tuyo.

## Qué ha envejecido

- **Los precios.** El artículo calcula el coste de generar los contextos con los precios de 2024 y un modelo concreto. Recalcúlalo con el modelo y la tarifa que uses hoy.
- **Los modelos.** Las pruebas usan Claude 3 Haiku para los contextos y los *embeddings* de 2024 (los de Gemini y Voyage fueron los más eficaces de los que probaron). Los números exactos cambiarán con modelos actuales.
- **El ámbito de la evaluación.** Son pruebas de Anthropic con sus conjuntos y miden recuperación. Mide en tu corpus cuánto mejora la respuesta final.

Lo que se mantiene es el diagnóstico: un fragmento que no dice de qué habla es difícil de encontrar, y el contexto se añade mejor al indexar que al consultar.

## Dónde lo ves en MoreContext

- [[rag/recuperacion]]: el escalón 35 %, 49 % y 67 %, dentro de la cascada de recuperación.
- [[rag/chunking]]: el prompt literal y cómo encaja con el troceado.
- [[cursos/rag-a-fondo/03-recuperar-bien]]: el código con la caché del documento.
- [[rag/paradigmas-avanzados]]: por qué es la técnica avanzada más fácil de adoptar.
- [[glosario/recuperacion-contextual]], [[glosario/prompt-caching]] y [[glosario/busqueda-hibrida]].
