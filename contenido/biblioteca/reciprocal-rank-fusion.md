---
titulo: Reciprocal Rank Fusion (Cormack, Clarke y Büttcher, 2009)
descripcion: "El artículo de dos páginas que propuso RRF: fusionar varios rankings sumando 1/(k + posición), sin calibrar puntuaciones. Es el método por defecto para combinar BM25 y vectores en una búsqueda híbrida."
estado: publicado
creado: 2026-12-23
tags: [biblioteca, rag, recuperacion, busqueda-hibrida]
relacionados: ["[[rag/recuperacion]]", "[[glosario/rrf]]", "[[glosario/busqueda-hibrida]]", "[[recetas/fusionar-rankings-con-rrf]]"]
autores: Cormack, Clarke y Büttcher
anio: 2009
url: https://plg.uwaterloo.ca/~gvcormac/cormacksigir09-rrf.pdf
tipo: paper
tema: contexto
nivel: inicial
---

*Reciprocal Rank Fusion outperforms Condorcet and individual Rank Learning Methods*, de Gordon V. Cormack y Charles L. A. Clarke (Universidad de Waterloo) y Stefan Büttcher (Google), es un artículo corto de SIGIR 2009: dos páginas. Lo buscaban como línea base para otros métodos y acabó siendo el resultado principal. Hoy es la forma habitual de combinar [[glosario/bm25|BM25]] y búsqueda vectorial en una [[glosario/busqueda-hibrida|búsqueda híbrida]].

## La idea clave

Tienes varios rankings del mismo conjunto de documentos, cada uno de un sistema distinto. [[glosario/rrf|RRF]] los combina con una fórmula:

```text
RRF(d) = Σ  1 / (k + posición de d en cada ranking)
```

con las posiciones empezando en 1 y `k = 60`. Se ordena por la suma. Un documento que sale tercero en un ranking y séptimo en otro suma 1/63 + 1/67.

La intuición de los autores: los documentos de arriba importan más, pero la importancia de los de abajo no debe desaparecer, como pasaría con una función exponencial. La constante `k` amortigua el peso de un único sistema que pone un documento muy arriba.

Lo que la hace práctica:

- **Solo usa posiciones.** No necesita que las puntuaciones de los sistemas sean comparables, así que no hay que calibrar escalas distintas, como la de BM25 y la del coseno.
- **No necesita entrenamiento** ni información global: se puede calcular sistema a sistema.
- **La `k` no es delicada.** Fijaron `k = 60` en un experimento piloto y no la cambiaron después. En la tabla del piloto, cualquier valor entre 10 y 100 daba resultados muy parecidos; los autores escriben que 60 estaba cerca del óptimo, pero que la elección no era crítica.

Los experimentos combinan ejecuciones de TREC y métodos de aprendizaje de ranking sobre LETOR 3. RRF superó a Condorcet Fuse, el método de referencia para combinar rankings, en todos los casos, a CombMNZ en casi todos y al mejor sistema individual salvo en uno, donde el mejor ranking tenía intervención humana. De media, la mejora fue del 4 % al 5 % frente a esas tres referencias. Aplicado a los métodos de aprendizaje de ranking de LETOR 3, dio el mejor resultado publicado hasta entonces en ese conjunto.

Los autores lo explican así: RRF aprovecha mejor la diversidad de los rankings. Uno o dos sistemas que ponen un documento muy arriba pueden subirlo mucho, mientras que en Condorcet una mayoría de preferencias débiles puede tapar a otras fuertes.

## Por qué importa hoy

Porque la búsqueda híbrida necesita fusionar dos listas con puntuaciones que no se parecen en nada, y RRF lo hace sin ajustar nada. Por eso la sección de RAG de MoreContext la propone como punto de partida.

No es el final del camino. Una combinación lineal de puntuaciones bien calibrada puede superarlo, pero exige normalizar y ajustar el peso con consultas anotadas. Empieza con RRF y cambia solo si tu evaluación lo justifica ([[rag/recuperacion]]).

## Qué leer primero

Es tan corto que conviene leerlo entero. Si vas con prisa:

1. **La fórmula de la sección 1** y la frase sobre cómo se eligió `k`.
2. **La tabla 1**: el efecto de `k` sobre la calidad. Es la mejor prueba de que no hace falta ajustarla.
3. **La sección 2**: por qué funciona mejor que Condorcet y CombMNZ.

## Qué ha envejecido

Los sistemas combinados: ejecuciones de TREC de los noventa y los dos mil y métodos de aprendizaje de ranking de 2009. Nadie fusionaba entonces un ranking léxico con uno de *embeddings*, que es su uso principal hoy. La métrica es MAP, aunque los autores dicen que P@k, R-precision y NDCG daban resultados parecidos. La fórmula y su motivo siguen vigentes.

## Dónde lo ves en MoreContext

- [[rag/recuperacion]]: búsqueda híbrida y fusión con RRF, con un ejemplo de cálculo.
- [[glosario/rrf]]: la definición corta.
- [[recetas/fusionar-rankings-con-rrf]]: RRF en código, con pruebas.
- [[recetas/busqueda-hibrida-con-bm25]]: una búsqueda híbrida completa que lo usa.
