---
titulo: Las citas no respaldan la respuesta
descripcion: Por qué tu RAG cita un documento que no dice lo que afirma, cómo comprobar cada cita en código y con un modelo NLI, y qué hacer cuando la verificación falla.
estado: publicado
creado: 2026-12-23
sintoma: Cita un documento que no dice eso
tema: rag
nivel: intermedio
consultas: ["la fuente citada no contiene ese dato", "las referencias del asistente no cuadran con el texto", "comprobar que cada cita es correcta"]
tags: [rag, citas, fidelidad, verificacion]
relacionados: ["[[rag/generacion]]", "[[rag/confianza]]", "[[roadmap/30-contexto-y-rag/05-respuestas-con-citas]]", "[[glosario/fidelidad]]"]
---

La respuesta dice «el plazo es de 30 días [doc-4]». Abres el doc-4 y habla de devoluciones, sí, pero no menciona ningún plazo. O peor: no existe ningún doc-4 entre los fragmentos que recuperaste. La cita está bien escrita y no respalda nada.

## Causas

- **Nadie comprueba los ids.** Con citas por id en el prompt, el modelo escribe `[doc-3]` tras cada afirmación, pero puede inventarse un id o equivocarse de número ([[rag/generacion]]).
- **Una cita real que no respalda la frase.** El documento existe y trata del tema, pero la afirmación concreta, la cifra o el plazo, no sale de él. El modelo completó con su memoria y pegó la cita del párrafo más cercano. Es el fallo más difícil de ver.
- **Citas al final.** Una lista de fuentes al pie no dice qué frase sale de qué documento.
- **Fragmentos sin delimitar.** Texto pegado sin etiqueta ni id: el modelo no puede citar bien y tú no puedes comprobar.
- **Citas nativas y JSON a la vez.** Si pides solo JSON, la respuesta puede traer pocas citas o ninguna, y activar las citas en un `document` o un `search_result` a la vez que una [[glosario/salida-estructurada|salida estructurada]] devuelve un error 400.

## Cómo confirmarlo

Tres comprobaciones, de la más barata a la más cara:

1. **Que el id exista** entre los fragmentos que llegaron al prompt.
2. **Que la cita literal aparezca en su fuente**, con una búsqueda de subcadena. Es barata y determinista, pero no detecta una cita real que no respalda la afirmación.
3. **Que la fuente respalde la frase**, con un modelo NLI o un [[glosario/modelo-juez|modelo juez]] que compara cada afirmación con su fragmento. Es lo que mide la [[glosario/fidelidad|fidelidad]].

Pasa las tres por una muestra de respuestas y cuenta en cuál falla cada una. Si fallan en la tercera, el modelo está completando con su memoria.

## Arreglo

- **Pide citas comprobables**: una cita literal que tu código busque en la fuente, o las citas nativas de la API, que apuntan siempre a un documento que pasaste y devuelven el texto citado ([[roadmap/30-contexto-y-rag/05-respuestas-con-citas]]).
- **Extraer y luego responder**: primero las citas relevantes entre etiquetas, después la respuesta basada solo en ellas.
- **Verifica antes de mostrar.** Un modelo NLI pequeño basta para muchas respuestas: MiniCheck, en su artículo, alcanza la precisión de GPT-4 con un coste 400 veces menor ([Tang et al., EMNLP 2024](https://arxiv.org/abs/2404.10774)). Los detectores y cómo fijar sus umbrales están en [[rag/confianza]].
- **Plan B** si la verificación falla: regenera solo con lo respaldado, quita las frases sin respaldo o da una respuesta de reserva que diga qué no se pudo confirmar.
- **Si necesitas JSON**, mete un campo de cita literal en el esquema y verifícalo en tu código.

## Cómo evitarlo

- Mide la calidad de las citas en tu conjunto de evaluación: ¿cada cita existe y respalda su frase? ([[rag/evaluacion]]).
- Antes de fiarte de un juez de fidelidad, mídelo contra etiquetas humanas ([[recetas/validar-un-modelo-juez]]).
- Muestra las citas junto a la frase que respaldan, con el fragmento exacto a la vista. Las citas suben la confianza del usuario incluso cuando son aleatorias, así que una cita mal puesta hace más daño que ninguna ([[rag/producto]]).

## Ver también

- [[rag/generacion]]
- [[rag/confianza]]
- [[problemas/el-rag-encuentra-pero-responde-mal]]
- [[sistemas/rag-con-citas]]
