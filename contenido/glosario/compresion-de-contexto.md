---
titulo: Compresión de contexto
descripcion: Podar o resumir los fragmentos recuperados antes de enviarlos al modelo, para quitar el texto que no responde a la pregunta y gastar menos tokens.
estado: publicado
creado: 2026-12-23
categoria: contexto
ingles: Context compression
aliases: [context compression, comprimir el contexto, poda de contexto, prompt compression, LLMLingua]
tags: [rag, contexto]
relacionados: ["[[rag/reranking-y-contexto]]", "[[glosario/context-rot]]", "[[glosario/compactacion]]"]
---

La compresión de contexto reduce lo recuperado antes de que llegue al modelo. Cuando los fragmentos traen mucho texto que no responde a la pregunta, se poda: se quitan tokens, se quedan solo las oraciones relevantes o se resume. Menos tokens abaratan la llamada y dejan menos ruido en el que el modelo pueda perderse ([[glosario/context-rot|context rot]]).

## En la práctica

Hay tres familias principales:

- **Poda por tokens**: un modelo pequeño quita los tokens poco informativos, como LLMLingua y LongLLMLingua, de Microsoft.
- **Extractiva por oraciones**: conserva solo las oraciones relevantes, como RECOMP extractivo o Provence, que une poda y reranking en un modelo.
- **Abstractiva**: un LLM reescribe o resume el texto, y puede inventar.

Si la respuesta tiene que citar fuentes, comprime de forma extractiva: una cita debe apuntar a un texto que existe en el documento, y un resumen reescrito ya no lo es. Mide la calidad de la respuesta con y sin compresión antes de dejarla puesta.

## No confundir con

- **[[glosario/compactacion|Compactación]]**: resume el historial de una conversación o de un agente cuando se acerca al límite de la ventana. La compresión de contexto actúa sobre lo recuperado en cada consulta.

## Ver también

- [[rag/reranking-y-contexto]]
- [[glosario/documento-padre]]
- [[glosario/kv-cache]]
