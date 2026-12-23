---
titulo: Prompt de RAG con citas y abstención
descripcion: Prompt de sistema y de usuario para un RAG con las seis piezas que aguantan en producción, citas comprobables por id y una política de abstención y conflictos.
estado: publicado
creado: 2026-12-23
tipo: prompt
formato: md
archivo: prompt-rag.md
tags: [plantillas, rag, prompting, citas]
relacionados: ["[[rag/generacion]]", "[[rag/anatomia]]", "[[roadmap/30-contexto-y-rag/05-respuestas-con-citas]]", "[[plantillas/checklist-de-rag]]", "[[problemas/las-citas-no-respaldan-la-respuesta]]"]
---

Un prompt de [[glosario/rag|RAG]] que responde solo con los documentos, cita cada afirmación con un id que tu código puede comprobar y sabe qué hacer cuando la información no basta o se contradice. Tiene las seis piezas de [[rag/generacion]]: rol y tarea, reglas de *grounding*, documentos delimitados, la pregunta al final, formato de salida y política de abstención.

## Cuándo usarla

- Al montar el primer prompt de un RAG, para no olvidar la abstención ni los conflictos.
- Al revisar un RAG que inventa datos o cita mal: compara tu prompt con este pieza a pieza.
- Cuando citas por id en el texto. Si usas las citas nativas de la API, la parte de los ids sobra (ver «Errores típicos»).

## La plantilla

```markdown title="prompt-rag.md"
# system

Eres <ROL: el asistente de soporte de ACME, el buscador de normativa interna…>.
Respondes a <QUIÉN PREGUNTA> sobre <DE QUÉ TRATAN LOS DOCUMENTOS>.
Fecha de hoy: <AAAA-MM-DD>.

Reglas:
1. Usa solo la información de <documentos>. Si deduces algo que no dicen, márcalo como deducción.
2. Cita cada afirmación con el id de su documento entre corchetes, justo después de la frase: [doc-2].
   No cites un id que no aparezca en <documentos>.
3. Si los documentos no bastan, responde lo que puedas y di qué falta. No completes con lo que sabes.
4. Si dos documentos se contradicen, <REGLA: da las dos versiones con su fecha y su fuente | da prioridad
   al de fecha más reciente y menciona el otro | da prioridad a la fuente oficial>.
5. Formato: <IDIOMA>, <LONGITUD: 150 palabras como máximo>, <ESTRUCTURA: un párrafo | lista de pasos>.
   Las citas literales, en el idioma de la fuente.

# user

<documentos>
<documento id="doc-1" titulo="<TÍTULO>" fecha="<AAAA-MM-DD>" fuente="<RUTA O URL>">
<TEXTO DEL FRAGMENTO>
</documento>
<documento id="doc-2" titulo="<TÍTULO>" fecha="<AAAA-MM-DD>" fuente="<RUTA O URL>">
<TEXTO DEL FRAGMENTO>
</documento>
</documentos>

<PREGUNTA DEL USUARIO>
```

## Cómo rellenarla

- **Rol y destinatario**: una línea concreta. «El asistente de soporte de ACME para clientes de la tienda web» orienta más que «un asistente útil».
- **Fecha de hoy**: la pone tu código. Sin ella, el modelo no sabe qué es reciente ni qué significa «este año».
- **Regla de conflictos**: elige una sola de las tres. Exponer las dos versiones es lo más seguro; «la más reciente» solo funciona si la fecha de cada documento es fiable.
- **Formato**: idioma, longitud y estructura. Si la respuesta va a una interfaz que pinta las citas, di exactamente cómo se escriben.
- **Documentos**: cada fragmento en su etiqueta, con id, título, fecha y fuente. El id permite citar; la fecha y la fuente permiten resolver conflictos. Pocos y ordenados: cuántos y en qué orden se decide antes, en el *reranking* ([[rag/reranking-y-contexto]]).
- **La pregunta, al final**, después de los documentos. Con entradas largas, ese orden mejora la calidad de la respuesta en las pruebas de Anthropic ([[rag/generacion]]).

## Ejemplo

El bloque `system` de un buscador de normativa interna, ya rellenado:

```text
Eres el buscador de normativa interna de una empresa de logística.
Respondes a empleados sobre políticas de personal, viajes y gastos.
Fecha de hoy: 2026-12-23.

Reglas:
1. Usa solo la información de <documentos>. Si deduces algo que no dicen, márcalo como deducción.
2. Cita cada afirmación con el id de su documento entre corchetes, justo después de la frase: [doc-2].
   No cites un id que no aparezca en <documentos>.
3. Si los documentos no bastan, responde lo que puedas y di qué falta. No completes con lo que sabes.
4. Si dos documentos se contradicen, da las dos versiones con su fecha y su fuente.
5. Formato: español, 120 palabras como máximo, un párrafo.
```

## Errores típicos

- **Validar las citas solo en el prompt.** La regla 2 reduce los ids inventados, pero no los elimina: comprueba en código que cada id existe y, si pides citas literales, que aparecen en su fuente ([[roadmap/30-contexto-y-rag/05-respuestas-con-citas]]).
- **Citas nativas y JSON a la vez.** Con las citas nativas de Claude activadas en bloques `document` o `search_result`, pedir una salida estructurada devuelve un error 400. Si necesitas JSON, mete un campo de cita literal en el esquema ([[rag/generacion]]).
- **Documentos sin fecha.** La regla de conflictos no tiene con qué trabajar ([[problemas/el-rag-mezcla-fuentes-contradictorias]]).
- **Demasiados fragmentos «por si acaso».** Sube el coste y el ruido, y empeora la respuesta.
- **Fiarse de la regla 3.** El contexto empuja a responder aunque no baste. Añade un umbral en el *reranker* y, si hace falta, un juez de [[glosario/contexto-suficiente|contexto suficiente]] ([[rag/confianza]]).

## Relacionadas

- [[rag/generacion]]: las seis piezas, las formas de citar y la abstención.
- [[rag/anatomia]]: dónde encaja el prompt en el pipeline.
- [[plantillas/prompt-reescritura-de-consultas]]: el paso anterior, transformar la pregunta.
- [[plantillas/conjunto-de-evaluacion-rag]]: cómo medir si el prompt funciona.
- [[problemas/las-citas-no-respaldan-la-respuesta]]
