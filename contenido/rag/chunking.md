---
titulo: Chunking
descripcion: "Cómo trocear documentos para recuperar bien. La tensión entre trozos pequeños y grandes, trece estrategias, parámetros de partida, late chunking, contexto antepuesto e indexación multirrepresentación."
estado: publicado
creado: 2026-12-22
revisado: 2026-12-22
orden: 4
glifo: lonchas
tags: [rag, chunking]
relacionados: ["[[roadmap/30-contexto-y-rag/02-chunking]]", "[[recetas/trocear-documentos]]", "[[recetas/chunks-padre-hijo]]", "[[glosario/chunking]]", "[[glosario/late-chunking]]"]
consultas:
  - "tamaño de fragmento y solapamiento para empezar"
  - "trozos pequeños para buscar y grandes para responder"
  - "el fragmento pierde de quién habla al cortarlo"
---

El [[glosario/chunking|chunking]] decide la unidad que se recupera, y la decisión se nota en las métricas. Chroma comparó estrategias populares con una evaluación a nivel de token y encontró diferencias de hasta un 9 % en recall entre unas y otras. También vio que los valores por defecto de algunas estrategias rinden mal, y que un troceador sencillo como el recursivo funciona bien si se ajustan sus parámetros ([Evaluating Chunking Strategies for Retrieval](https://www.trychroma.com/research/evaluating-chunking), julio de 2024). Empieza por cortar según la estructura del documento, mide con tus preguntas y separa lo que se busca de lo que se entrega al modelo.

## La tensión del tamaño

Un trozo pequeño, de una o dos frases, da un vector preciso pero pierde el contexto: «Electrónica: 15 días» ya no dice de qué, y «la empresa» o «este método» quedan sin referente. Un trozo grande conserva el contexto, pero su vector promedia varios temas, ocupa más ventana y sube la latencia. En las pruebas de NVIDIA, con 30 peticiones a la vez, el tiempo al primer token pasó de unos 2 s con fragmentos de 256 tokens a unos 7,1 s con fragmentos de 1.024 ([Enterprise RAG Retrieval](https://docs.nvidia.com/enterprise-reference-architectures/enterprise-rag-retrieval-scaling-and-sizing-guide/latest/rag-retrieval-accuracy-performance.html)).

La salida general es desacoplar la unidad que se **busca** de la que se **entrega** al modelo: buscar con trozos pequeños y entregar su padre, la sección o la página. Es lo que hacen el patrón padre-hijo, la ventana de oraciones, el *late chunking* y la indexación multirrepresentación de más abajo. La lección [[roadmap/30-contexto-y-rag/02-chunking]] explica el problema desde cero, con un troceador por párrafos escrito a mano.

## Trece estrategias

| Estrategia | Cómo funciona | Cuándo |
|---|---|---|
| Tamaño fijo | Corta cada N tokens o caracteres, con solapamiento | Línea base; texto homogéneo |
| Recursivo por separadores | Intenta cortar por párrafo, luego por línea, luego por frase y por último por espacio | Por defecto razonable para texto general |
| Por oraciones o párrafos | Agrupa oraciones completas hasta un tamaño | Prosa; evita cortar frases |
| Estructural | Corta por secciones de Markdown o HTML y guarda la ruta de títulos como metadato | Documentación, manuales, normativa |
| Por elementos del documento | Cada tabla, lista o figura es un fragmento | Salida de parsers como Docling o [[herramientas/unstructured\|Unstructured]] |
| Semántico | Embebe las oraciones y corta donde cae la similitud entre vecinas | Texto sin estructura clara; más caro |
| Por código | Corta por función, clase o módulo con el árbol sintáctico | Repositorios |
| Con un modelo de lenguaje | Un modelo decide los límites o extrae [[glosario/chunking-por-proposiciones\|proposiciones]] | Corpus pequeño y valioso; caro |
| Proposicional | Descompone el texto en afirmaciones atómicas que se entienden solas ([Dense X Retrieval](https://arxiv.org/abs/2312.06648)) | Preguntas factuales de grano fino |
| Jerárquico o padre-hijo | Indexa hijos pequeños y devuelve el padre grande | Cuando el fragmento encontrado no basta para responder |
| Ventana de oraciones | Indexa cada oración y devuelve la oración con sus vecinas | Respuestas precisas con contexto local |
| *Late chunking* | Embebe el documento entero y corta después | Modelos de *embeddings* de contexto largo |
| Contextual | Un modelo antepone a cada trozo un texto breve que lo sitúa | Fragmentos que pierden el sujeto |

Dense X Retrieval comparó unidades de indexación y encontró que las proposiciones superaban a los pasajes en recuperación. El coste es generar las proposiciones con un modelo antes de indexar.

## Parámetros de partida

- **Tamaño según el tipo de pregunta.** NVIDIA probó fragmentos de 128 a 2.048 tokens y por páginas en cinco conjuntos de datos. Las preguntas factuales rindieron mejor con 256 a 512 tokens, y las analíticas, con 1.024 o con la página entera. Dividir por páginas dio la mejor exactitud media (0,648) y la más estable entre conjuntos ([Finding the Best Chunking Strategy for Accurate AI Responses](https://developer.nvidia.com/blog/finding-the-best-chunking-strategy-for-accurate-ai-responses/), junio de 2025). Es un estudio con su propio pipeline: tómalo como punto de partida.
- **Solapamiento.** En el mismo estudio, con fragmentos de 1.024 tokens en FinanceBench, un 15 % de solapamiento funcionó mejor que un 10 % o un 20 %. Los autores advierten de que no fue una búsqueda completa y lo sitúan dentro del 10–20 % habitual.
- **El límite del modelo de embeddings.** Nunca superes la entrada máxima del modelo: lo que sobra se trunca sin avisar y esa parte del fragmento no cuenta en el vector.
- **Estructura antes que longitud.** Un estudio de marzo de 2026 comparó 36 métodos de troceado en seis dominios y con cinco modelos de [[glosario/embeddings|embeddings]]. Los que respetan el contenido superaron con claridad al corte de longitud fija: el mejor, agrupar párrafos, llegó a un nDCG@5 medio de 0,459, y el corte fijo por caracteres se quedó por debajo de 0,244. El mejor método cambió según el dominio, y los modelos grandes no compensan un mal troceado ([A Systematic Investigation of Document Chunking Strategies and Embedding Sensitivity](https://arxiv.org/abs/2603.06976)).

### Lo que midió Chroma

Chroma generó 474 preguntas con sus pasajes exactos y midió recall, precisión e IoU a nivel de token, recuperando 5 fragmentos con text-embedding-3-large. El troceador recursivo con fragmentos de 200 tokens y sin solapamiento no fue el mejor en ninguna métrica, pero rindió alto en todas, con un recall de 88,1. Quitar solapamiento mejoró el IoU, porque esa métrica penaliza los tokens repetidos. El troceador semántico de Kamradt con sus valores por defecto quedó algo por debajo de la media, con un recall de 83,6, y el que pide los cortes a un modelo de lenguaje logró el recall más alto, 91,9, con resultados medios en el resto ([Evaluating Chunking Strategies for Retrieval](https://www.trychroma.com/research/evaluating-chunking)).

Más fragmentos y más pequeños también cuestan: el índice crece y la consulta tarda más, como recoge ese mismo estudio. Elige con tu [[glosario/conjunto-de-evaluacion|conjunto de evaluación]], midiendo el recall a nivel de token o de pasaje, como se explica en [[rag/evaluacion]].

## Cómo elegir en la práctica

1. **Empieza por la estructura.** Si tus documentos tienen títulos, corta por secciones; si no, usa el troceador recursivo. Guarda la ruta de títulos en cada fragmento.
2. **Prueba dos o tres tamaños**, no más, y mide el recall con tu conjunto de preguntas.
3. **Separa por tipo de pregunta.** Si conviven preguntas de un dato y preguntas analíticas, mira el resultado de cada grupo por separado: un tamaño intermedio puede no servir bien a ninguno. Si puedes enrutar por tipo de pregunta, hazlo ([[rag/consultas-y-routing]]).
4. **Añade el padre o la ventana** si el fragmento encontrado es correcto pero se queda corto para responder.
5. **Reindexa y compara** cada vez que cambies el troceador, con el mismo conjunto y el mismo modelo de *embeddings*.

## Late chunking

El troceado normal embebe cada trozo aislado. Günther et al. lo ilustran con un artículo de Wikipedia sobre Berlín: la frase «Its more than 3.85 million inhabitants…» habla de la ciudad sin nombrarla, y su vector se parece poco al de «Berlin». El [[glosario/late-chunking|late chunking]] pasa el documento entero por el modelo y aplica el corte justo antes del *pooling*, de modo que cada vector de fragmento se calcula con tokens que ya han visto todo el documento. En su ejemplo, la similitud de esa frase con «Berlin» sube de 0,7084 a 0,8249 ([Late Chunking](https://arxiv.org/abs/2409.04701), Jina AI, 2024).

No necesita reentrenar y sirve con cualquier modelo de *embeddings* de contexto largo. La condición es esa: el documento, o la ventana que embebes de una vez, tiene que caber en la entrada del modelo.

## Contexto antepuesto

La [[glosario/recuperacion-contextual|recuperación contextual]] de Anthropic ataca el mismo problema en la indexación: un modelo escribe, para cada trozo, un texto breve que lo sitúa en su documento, y ese texto se antepone al trozo antes de embeberlo y de indexarlo en [[glosario/bm25|BM25]]. Este es el prompt que publicaron, el que usaron con Claude 3 Haiku:

```text
<document>
{{WHOLE_DOCUMENT}}
</document>
Here is the chunk we want to situate within the whole document
<chunk>
{{CHUNK_CONTENT}}
</chunk>
Please give a short succinct context to situate this chunk within the overall document for the purposes of improving search retrieval of the chunk. Answer only with the succinct context and nothing else.
```

El contexto resultante suele tener entre 50 y 100 tokens. Como el documento entero se repite en cada llamada, el [[glosario/prompt-caching|prompt caching]] lo carga una vez en caché y abarata el resto ([Introducing Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval)). Lo que gana en recuperación, escalón a escalón, está en [[rag/recuperacion]], y el código con la caché, en [[cursos/rag-a-fondo/03-recuperar-bien]].

## Multirrepresentación

Un mismo contenido se puede indexar de varias formas que apuntan al mismo fragmento original:

- **Resumen**: se busca sobre el resumen y se devuelve el texto completo.
- **Preguntas hipotéticas**: un modelo genera las preguntas que responde cada fragmento y se indexan las preguntas. La búsqueda queda pregunta contra pregunta, más simétrica.
- **Tablas e imágenes**: se indexa una descripción en texto y se entrega la tabla o la imagen original.
- **Varios vectores por documento**: resumen, secciones y preguntas que resuelven al mismo id.

El patrón padre-hijo es el caso más sencillo: buscas en el hijo, entregas el padre. La receta [[recetas/chunks-padre-hijo]] lo implementa de principio a fin.

> [!aviso] Lo que no guardas no se reconstruye
> Guarda en cada fragmento su id de documento, la ruta de títulos y sus posiciones en el original. Sin ellas no puedes recuperar los vecinos, entregar el padre ni resaltar la cita. Si cambias el troceador, reindexa todo y anota sus parámetros con el índice.

## Errores comunes

- Cortar una tabla por la mitad o separarla de su título.
- Perder la ruta de títulos: «3.2 Requisitos» sin saber de qué producto.
- Usar el mismo tamaño para contratos, código y preguntas frecuentes.
- No guardar las posiciones de cada fragmento, y no poder reconstruir vecinos ni resaltar citas.
- Elegir el troceado sin medirlo con tus propias preguntas.

> [!consejo] Para practicarlo
> Escribe un troceador por párrafos y compáralo con el de tamaño fijo en [[roadmap/30-contexto-y-rag/02-chunking]]. Después separa lo que buscas de lo que entregas con [[recetas/chunks-padre-hijo]].

## Ver también

- [[rag/ingesta]]: el Markdown con estructura que este paso necesita.
- [[rag/embeddings]]: el modelo que convierte cada fragmento en vector, y su límite de entrada.
- [[rag/recuperacion]]: cuánto gana la recuperación contextual, escalón a escalón.
- [[recetas/trocear-documentos]]: troceado con solapamiento, paso a paso.
- [[cursos/rag-a-fondo/02-indexar-bien]]: troceado por estructura y metadatos, con ejercicios.
- [[glosario/late-chunking]]
