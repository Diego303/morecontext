---
titulo: RAPTOR (Sarthi et al., 2024)
descripcion: "Un árbol de resúmenes construido agrupando y resumiendo fragmentos de forma recursiva, para responder preguntas que piden ver un documento largo entero. Cómo funciona, qué ganó y cuánto cuesta."
estado: publicado
creado: 2026-12-23
tags: [biblioteca, rag, contexto, resumenes]
relacionados: ["[[glosario/raptor]]", "[[rag/paradigmas-avanzados]]", "[[biblioteca/graphrag-local-a-global]]", "[[rag/grafos-y-datos]]"]
autores: Sarthi et al.
anio: 2024
url: https://arxiv.org/abs/2401.18059
tipo: paper
tema: contexto
nivel: intermedio
---

*RAPTOR: Recursive Abstractive Processing for Tree-Organized Retrieval* (Parth Sarthi, Salman Abdullah, Aditi Tuli, Shubh Khanna, Anna Goldie y Christopher D. Manning; publicado en ICLR 2024) ataca un límite del RAG que trocea: recupera unos pocos fragmentos cortos y seguidos, y eso no basta cuando la respuesta está repartida por todo un documento. Su ejemplo es la Cenicienta: los mejores fragmentos para «¿cómo llegó Cenicienta a su final feliz?» no contienen la historia completa.

## La idea clave

RAPTOR construye, al indexar, un árbol de resúmenes de abajo arriba:

1. Trocea el texto en fragmentos de unos 100 tokens, sin partir frases, y los embebe. Son las hojas.
2. Agrupa los fragmentos parecidos con modelos de mezcla gaussiana sobre los vectores reducidos con UMAP. El agrupamiento es blando: un fragmento puede estar en varios grupos.
3. Resume cada grupo con un modelo de lenguaje (en el artículo, gpt-3.5-turbo) y embebe los resúmenes.
4. Repite sobre los resúmenes hasta que ya no se puede agrupar más.

Para consultar proponen dos estrategias. Recorrer el árbol nivel a nivel, eligiendo los nodos más parecidos en cada uno, o **colapsarlo** (*collapsed tree*): poner todos los nodos de todos los niveles en un mismo conjunto y llenar un presupuesto de tokens con los más parecidos a la pregunta. En una prueba con 20 documentos de QASPER, la versión colapsada funcionó mejor, y la usaron con 2.000 tokens, unos 20 nodos.

Así, una pregunta concreta encuentra fragmentos de las hojas y una pregunta temática encuentra resúmenes de niveles altos, en la misma búsqueda.

Los resultados más citados: con GPT-4 como lector, RAPTOR mejoró en 20 puntos absolutos el mejor resultado publicado en QuALITY, preguntas de opción múltiple sobre textos de unos 5.000 tokens (82,6 % frente a 62,3 %). En QASPER, preguntas sobre artículos científicos completos, llegó a un F1 de 55,7 frente a 53,9 de CoLT5 XL. En comparaciones controladas, con el mismo lector, mejoró a BM25 y a DPR sin el árbol.

## Por qué importa hoy

Es la respuesta más sencilla a las preguntas de visión de conjunto sobre documentos largos: no necesita un grafo ni un agente, solo resúmenes precalculados que se indexan junto a los fragmentos. Por eso aparece en el nivel 8 de la escalera de [[rag/decidir]], al lado de [[glosario/graphrag|GraphRAG]], como alternativa más barata de montar.

La versión colapsada además encaja con cualquier base vectorial: los resúmenes son vectores como los demás, y no hace falta cambiar el pipeline de consulta.

## Qué leer primero

1. **La figura 1 y la sección 3**, con la construcción del árbol y las dos formas de consultar.
2. **La figura 3**, con la comparación entre recorrer el árbol y colapsarlo.
3. **El análisis cualitativo con la Cenicienta** (figura 4), que muestra qué recupera cada método.
4. **Las tablas de resultados** de QuALITY, QASPER y NarrativeQA.

El apéndice sobre alucinaciones en los resúmenes merece la pena si vas a montarlo: anotaron que alrededor del 4 % de los resúmenes tenían alucinaciones menores, que no se propagaron a los niveles superiores ni afectaron a las respuestas en sus pruebas.

## Qué ha envejecido

- **El coste de mantenerlo.** Los autores dicen que la construcción escala de forma lineal en tiempo y en tokens. Aun así, cada grupo y cada nivel es una llamada al modelo, y cuando cambian los documentos hay que rehacer los resúmenes afectados. En un corpus que cambia a diario, pesa.
- **Los lectores y los conjuntos.** UnifiedQA, GPT-3 y GPT-4 de 2023, con contextos cortos. Con las ventanas actuales, parte de lo que resolvía RAPTOR se resuelve metiendo el documento entero, si cabe.
- **El alcance de la evaluación.** Son documentos largos de uno en uno: novelas, cuentos y artículos. Para preguntas globales sobre un corpus de miles de documentos, compáralo con GraphRAG en tus datos.

El código está publicado con licencia MIT en el repositorio de los autores.

## Dónde lo ves en MoreContext

- [[rag/paradigmas-avanzados]]: RAPTOR paso a paso y cuándo merece la pena frente a otras técnicas.
- [[rag/grafos-y-datos]]: la otra forma de responder preguntas globales, con grafos.
- [[rag/chunking]]: el troceado jerárquico y otras formas de dar contexto a un fragmento.
- [[biblioteca/graphrag-local-a-global]]: el enfoque con grafo y comunidades.
- [[glosario/raptor]] y [[glosario/graphrag]].
