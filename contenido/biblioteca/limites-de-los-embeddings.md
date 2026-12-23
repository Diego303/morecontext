---
titulo: Los límites teóricos de los embeddings (Weller et al., 2025)
descripcion: "El artículo que demostró que un solo vector por documento no puede devolver cualquier combinación de documentos, y lo comprobó con LIMIT, un conjunto sencillo en el que fallan los modelos punteros."
estado: publicado
creado: 2026-12-23
tags: [biblioteca, rag, embeddings, recuperacion]
relacionados: ["[[rag/fronteras]]", "[[rag/embeddings]]", "[[glosario/embeddings]]", "[[glosario/interaccion-tardia]]", "[[biblioteca/bright]]"]
autores: Weller, Boratko, Naim y Lee
anio: 2025
url: https://arxiv.org/abs/2508.21038
tipo: paper
tema: contexto
nivel: avanzado
---

*On the Theoretical Limitations of Embedding-Based Retrieval*, de Orion Weller, Michael Boratko, Iftekhar Naim y Jinhyuk Lee (Google DeepMind y Johns Hopkins), aceptado en ICLR 2026, pone a prueba una suposición muy extendida: que si un modelo de [[glosario/embeddings|embeddings]] falla con ciertas consultas, basta con más datos y un modelo más grande. Los autores muestran que hay un límite que no depende del entrenamiento, sino de la **dimensión del vector**, y que aparece con consultas sencillas.

## La idea clave

El argumento tiene tres pasos.

1. **Teoría.** Conectan resultados conocidos de la teoría del aprendizaje con la recuperación: el número de subconjuntos de *k* documentos que un modelo de un solo vector puede devolver como sus primeros resultados está limitado por la dimensión del vector. Para una dimensión fija, siempre hay combinaciones de documentos que ninguna consulta puede devolver juntas.
2. **El mejor caso.** Optimizan los vectores directamente sobre el conjunto de prueba, sin modelo de lenguaje de por medio. Incluso así, devolver todos los pares de documentos exige una dimensión relativamente alta.
3. **Un conjunto realista.** Construyen LIMIT: 50.000 documentos que describen qué le gusta a cada persona («a Jon le gusta la pizza hawaiana») y 1.000 consultas del tipo «¿a quién le gusta X?», cada una con dos documentos relevantes. La tarea es trivial para una persona y está diseñada para que haya muchas combinaciones distintas de pares.

El resultado: con el conjunto completo, los modelos punteros no llegan ni al 20 % de recall@100, y en la versión pequeña, de solo 46 documentos, no resuelven la tarea ni con recall@20. El rendimiento sube con la dimensión del vector. [[glosario/bm25|BM25]], que equivale a un vector disperso de dimensión muy alta, se acerca a la puntuación perfecta; un modelo multivector, GTE-ModernColBERT, mejora mucho a los de un solo vector sin resolverlo, y un reranker de contexto largo, Gemini 2.5 Pro, resolvió las 1.000 consultas de la versión pequeña.

Entrenar con datos de LIMIT apenas ayuda, lo que descarta que sea un problema de dominio.

## Por qué importa hoy

Da una base teórica a una práctica que ya funcionaba: no confiar la recuperación a un único vector.

- **La [[glosario/busqueda-hibrida|búsqueda híbrida]] gana un argumento.** BM25 no tiene el mismo techo.
- **El reranking cubre lo que el vector no puede.** Un [[glosario/cross-encoder|cross-encoder]] o un modelo de lenguaje que lee consulta y documento juntos no depende de un producto escalar.
- **Las consultas que combinan condiciones** («documentos que mencionan A y B») son las más expuestas. Si tus usuarios preguntan así, sepáralas en filtros o en subconsultas.
- **Cuidado al recortar dimensiones.** Los autores recuerdan que los embeddings de búsqueda a gran escala suelen truncarse o cuantizarse por debajo de 1.000 dimensiones, por ejemplo con [[glosario/matryoshka|Matryoshka]], y que eso acerca el techo.

## Qué leer primero

1. **La figura 1 y la sección 1**: el planteamiento y el ejemplo de LIMIT.
2. **La sección 5.2**: cómo se construye LIMIT y los resultados por modelo y dimensión.
3. **La sección 5.3**: alternativas al vector único (cross-encoders, multivector y modelos dispersos). Es la más útil si construyes un RAG.
4. **«Limitations»**: lo que el artículo no demuestra.

La sección 3 y el apéndice D tienen la demostración formal. Puedes saltarlos si te basta con el resultado.

## Qué ha envejecido

Es de 2025 y su versión revisada, de marzo de 2026. La parte teórica no caduca. La lista de modelos evaluados sí: en una tabla de 2027 habrá otros, aunque mientras sean de un solo vector el límite sigue ahí.

Los propios autores marcan dos huecos. La teoría no cubre los modelos multivector, aunque los resultados empíricos les sean favorables. Y no dice de antemano en qué combinaciones fallará un modelo concreto: demuestra que existen, sin señalarlas. En la práctica, eso significa que **tienes que medir con tus consultas** para saber si te afecta.

## Dónde lo ves en MoreContext

- [[rag/fronteras]]: el techo de un vector y lo que cambia en la práctica.
- [[rag/embeddings]]: cómo elegir modelo sabiendo que existe este límite.
- [[rag/recuperacion]]: búsqueda híbrida y cascada con reranking.
- [[glosario/interaccion-tardia]] y [[glosario/busqueda-dispersa-aprendida]]: las dos familias que escapan en parte al límite.
- [[biblioteca/bright]]: el otro banco de pruebas que muestra dónde fallan los embeddings.
