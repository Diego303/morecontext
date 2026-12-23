---
titulo: RAG for Large Language Models, el survey (Gao et al., 2023)
descripcion: "El survey que ordenó el RAG en tres paradigmas, naive, avanzado y modular, y en recuperación iterativa, recursiva y adaptativa. El mapa que casi todo el mundo usa para hablar de RAG."
estado: publicado
creado: 2026-12-23
tags: [biblioteca, rag, contexto, survey]
relacionados: ["[[rag/que-es]]", "[[glosario/naive-rag]]", "[[glosario/rag-modular]]", "[[biblioteca/rag-lewis-2020]]"]
autores: Gao et al.
anio: 2023
url: https://arxiv.org/abs/2312.10997
tipo: paper
tema: contexto
nivel: inicial
---

*Retrieval-Augmented Generation for Large Language Models: A Survey* (Yunfan Gao y nueve coautores, de las universidades de Tongji y Fudan) apareció en arXiv en diciembre de 2023 y tuvo su última versión en marzo de 2024. Su aportación es un mapa: ordena la investigación sobre [[glosario/rag|RAG]] hasta finales de 2023 por paradigma, por componente y por forma de recuperar, y muchas de sus categorías se han quedado como vocabulario común.

## La idea clave

El survey describe la evolución del RAG en tres paradigmas:

- **[[glosario/naive-rag|RAG naive]].** Indexar, recuperar y generar, en una cadena fija. Los autores lo llaman también *Retrieve-Read*. Sus problemas: la recuperación falla en precisión y en *recall*, el modelo alucina o repite información, y una sola búsqueda con la pregunta original a menudo no basta.
- **RAG avanzado.** Mantiene la cadena y añade pasos antes y después de recuperar. Antes: mejores índices (ventana deslizante, troceado más fino, [[glosario/metadatos|metadatos]]) y consultas reescritas o ampliadas. Después: reordenar los fragmentos para llevar lo más relevante a los extremos del prompt y comprimir el contexto.
- **[[glosario/rag-modular|RAG modular]].** Rompe la cadena en módulos que se sustituyen o se reordenan: búsqueda sobre otras fuentes, RAG-Fusion, memoria, enrutado, predicción y adaptadores de tarea. Los flujos dejan de ser lineales y aparecen la recuperación iterativa y la adaptativa.

Los tres no se excluyen: el modular hereda los principios de los anteriores. El survey distingue además tres formas de repetir la recuperación. La **iterativa** busca varias veces con la pregunta y con lo que ya se ha generado. La **recursiva** refina la consulta con lo que va encontrando. La **adaptativa** deja que el modelo decida cuándo y qué recuperar, con FLARE y Self-RAG como ejemplos.

Para evaluar, resume 26 tareas y casi 50 conjuntos de datos, y separa la calidad de la recuperación (relevancia del contexto) de la de la generación (fidelidad y relevancia de la respuesta), más cuatro capacidades: robustez al ruido, rechazo cuando no hay respuesta, integración de varias fuentes y robustez ante información falsa.

## Por qué importa hoy

Te da el vocabulario para leer lo que vino después. Cuando un artículo dice «advanced RAG» o habla de un RAG «modular», usa las categorías de este survey. También ayuda a ordenar las mejoras: casi todo lo que puedes añadir a un RAG sencillo cae antes de recuperar, después de recuperar o en el control del flujo.

La sección de retos sigue abierta en 2026. Plantea si el contexto largo hace innecesario el RAG y responde que no, por la velocidad de inferencia y porque recuperar permite enseñar al usuario de dónde sale cada dato. También señala la robustez ante información errónea y los retos de llevar el RAG a producción: eficiencia, *recall* en bases grandes y seguridad de los datos.

## Qué leer primero

1. **La sección II**, con los tres paradigmas y la figura 3 que los compara. Es la parte que más se cita.
2. **La sección V**, sobre recuperación iterativa, recursiva y adaptativa.
3. **La sección VI**, con las métricas y las capacidades que se evalúan.
4. **La sección VII**, con los retos abiertos.

Las secciones III y IV, sobre técnicas de recuperación y generación, funcionan como catálogo: consúltalas cuando busques algo concreto.

## Qué ha envejecido

- **El catálogo de técnicas.** Recoge el estado de finales de 2023. Faltan la [[glosario/recuperacion-contextual|recuperación contextual]], [[glosario/graphrag|GraphRAG]], la recuperación visual de páginas y casi todo el RAG agéntico, que ya tiene sus propios surveys.
- **Los patrones de flujo.** Los flujos lineales, condicionales, ramificados y en bucle no están en este survey; los desarrolló después parte del mismo equipo en *Modular RAG* (julio de 2024).
- **Las referencias a modelos y herramientas**, como el contexto de 200.000 tokens presentado como frontera, se han quedado cortas.

Lo que no caduca es la estructura: los tres paradigmas y las tres formas de recuperar siguen siendo la forma más rápida de situar una técnica nueva.

## Dónde lo ves en MoreContext

- [[rag/que-es]]: los paradigmas, con el RAG agéntico como cuarto, y la línea temporal del campo.
- [[rag/paradigmas-avanzados]]: recuperación iterativa, recursiva y adaptativa por dentro.
- [[rag/evaluacion]]: qué medir en la recuperación y qué en la generación.
- [[glosario/naive-rag]], [[glosario/rag-modular]] y [[glosario/rag-adaptativo]].
- [[biblioteca/rag-lewis-2020]]: el artículo que dio nombre al RAG.
