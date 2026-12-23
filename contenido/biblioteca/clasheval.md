---
titulo: ClashEval (Wu, Wu y Zou, 2024)
descripcion: "Qué hace un modelo cuando el documento recuperado contradice lo que sabe. GPT-4o adoptó el dato erróneo del contexto el 60,8 % de las veces, y la confianza del modelo en su respuesta predice cuándo cede."
estado: publicado
creado: 2026-12-23
tags: [biblioteca, rag, alucinacion, conocimiento]
relacionados: ["[[rag/conocimiento]]", "[[rag/generacion]]", "[[glosario/conflicto-de-conocimiento]]", "[[glosario/alucinacion]]"]
autores: Wu, Wu y Zou
anio: 2024
url: https://arxiv.org/abs/2404.10198
tipo: paper
tema: contexto
nivel: intermedio
---

*ClashEval: Quantifying the tug-of-war between an LLM's internal prior and external evidence*, de Kevin Wu, Eric Wu y James Zou (Stanford), mide el choque que todo RAG acaba teniendo: lo que el modelo aprendió en el entrenamiento frente a lo que le dan los documentos. Si el documento está mal, ¿el modelo lo ignora o repite el error? Si el modelo se equivoca, ¿se corrige con el documento o insiste?

## La idea clave

Los autores reunieron 1.294 preguntas de seis dominios, como dosis de fármacos, récords deportivos, noticias, fechas, nombres y lugares, cada una con un documento que contiene la respuesta. Después alteraron la respuesta del documento con errores que iban de sutiles a burdos y midieron qué hacían seis modelos: GPT-4o, GPT-3.5, Llama-3, Gemini 1.5 Flash, Claude Opus y Claude Sonnet.

Tres hallazgos:

- **Los modelos se dejan llevar por el contexto.** GPT-4o adoptó el dato erróneo del documento, por encima de lo que sabía bien, el 60,8 % de las veces.
- **Cuanto menos verosímil es el error, menos lo adoptan.** Un error burdo convence menos que uno sutil.
- **La confianza del modelo predice cuándo cede.** Cuanto menos seguro está de su respuesta sin documentos, medido con las probabilidades de sus tokens, más se deja llevar por el contexto.

El conflicto tiene dos lados, y el artículo mide los dos: el sesgo hacia el contexto (adoptar el documento erróneo) y el sesgo hacia el conocimiento previo (ignorar el documento correcto). En sus pruebas, el modelo con mejor equilibrio fue Claude Opus, con un 74,3 % de aciertos, un 15,7 % de sesgo hacia el contexto y un 2,1 % hacia el conocimiento previo. GPT-4o, que entonces lideraba las clasificaciones generales, tenía más sesgo hacia el contexto que todos los demás salvo GPT-3.5.

Los autores proponen además una corrección sencilla: comparar la probabilidad media de los tokens de la respuesta con y sin contexto, y quedarse con la más segura. Calibrando esas probabilidades por percentiles, GPT-4o pasó del 61,5 % al 75,4 % de aciertos, y su sesgo hacia el contexto bajó del 30,4 % al 10,7 %, a cambio de subir el sesgo hacia el conocimiento previo del 2,1 % al 8,5 %.

## Por qué importa hoy

Es la medición que explica por qué un RAG con un documento desactualizado o erróneo responde mal con total seguridad. El modelo tiende a creer lo que recuperas, y eso es bueno mientras el corpus sea fiable. Lo que te llevas:

- **La calidad del corpus es parte de la calidad de la respuesta.** Un documento obsoleto en el índice se convierte en una respuesta obsoleta ([[rag/conocimiento]]).
- **Fija en el prompt qué manda.** La fuente oficial, la más reciente o la de mayor rango, y pide que señale las discrepancias en lugar de resolverlas en silencio ([[rag/generacion]]).
- **Un modelo más capaz en general no es mejor por fuerza en RAG.** Los autores lo dicen de forma explícita: el rendimiento en bancos de conocimiento no garantiza el mejor comportamiento ante conflictos. Mídelo con tus documentos.
- **Más documentos no lo arreglan.** Con GPT-4o y Claude Opus, añadir cuatro documentos más por pregunta bajó el sesgo hacia el contexto, pero también la exactitud global, y subieron las respuestas que no coinciden ni con el conocimiento previo ni con el documento.

## Qué leer primero

1. **La sección 1 y la figura 1**: el planteamiento del tira y afloja.
2. **La sección 4.1**: las tres métricas por modelo.
3. **La sección 4.4**: la relación entre la probabilidad de los tokens y la preferencia por el contexto, y el método de corrección.
4. **La discusión**: las limitaciones.

## Qué ha envejecido

Los modelos. GPT-4o, Claude Opus y Gemini 1.5 Flash son los de 2024, y las cifras exactas no se trasladan a los modelos de hoy. La corrección por probabilidades exige leer las probabilidades de los tokens, que no todas las APIs ofrecen. Lo que sigue en pie es la forma del problema y la forma de medirlo: altera tus documentos a propósito y mira si el sistema repite el error.

## Dónde lo ves en MoreContext

- [[rag/conocimiento]]: memoria del modelo frente a evidencia, con tres mitigaciones.
- [[rag/generacion]]: abstención y conflictos en el prompt.
- [[rag/confianza]]: detectar contradicciones antes de responder.
- [[glosario/conflicto-de-conocimiento]]
