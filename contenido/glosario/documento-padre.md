---
titulo: Documento padre
descripcion: Patrón de troceado que busca con fragmentos pequeños y entrega al modelo el bloque mayor que los contiene, como la sección o la página.
estado: publicado
creado: 2026-12-23
categoria: contexto
ingles: Parent document retrieval
aliases: [small-to-big, padre-hijo, chunks padre-hijo, parent document, parent-child chunking, de pequeño a grande]
tags: [rag, chunking]
relacionados: ["[[rag/chunking]]", "[[recetas/chunks-padre-hijo]]", "[[glosario/chunking]]", "[[glosario/late-chunking]]"]
---

El patrón del documento padre (también *small-to-big* o padre-hijo) separa la unidad que se **busca** de la que se **entrega**. Se indexan fragmentos pequeños, los hijos, porque su vector representa una idea concreta y se encuentran bien; cuando uno coincide, al modelo le llega su padre: la sección, la página o un bloque mayor que lo contiene.

## En la práctica

Resuelve la tensión del tamaño del [[glosario/chunking|troceado]]: con fragmentos pequeños la búsqueda acierta pero el texto se queda corto para responder, y con fragmentos grandes pasa lo contrario. Añádelo cuando el fragmento encontrado es correcto y aun así no basta. Para que funcione, cada hijo guarda en sus [[glosario/metadatos|metadatos]] el id de su padre y sus posiciones en el original; sin eso no hay padre que entregar. Si varios hijos comparten padre, entrégalo una sola vez.

## No confundir con

- **[[glosario/late-chunking|Late chunking]]**: también da contexto a los fragmentos pequeños, pero embebiendo el documento entero antes de trocear, sin cambiar lo que se entrega.

## Ver también

- [[rag/chunking]]
- [[recetas/chunks-padre-hijo]]
- [[rag/reranking-y-contexto]]
