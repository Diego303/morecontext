---
titulo: El RAG responde con información obsoleta
descripcion: Por qué tu RAG contesta con la versión vieja de una política aunque la nueva esté indexada, cómo confirmarlo en la traza y en el índice, y cómo retirar lo viejo y ordenar por vigencia.
estado: publicado
creado: 2026-12-23
sintoma: Me contesta con la política del año pasado
tema: rag
nivel: intermedio
consultas: ["el asistente cita una normativa ya derogada", "los documentos actualizados no salen en las respuestas", "sigue respondiendo con un pdf que ya borré"]
tags: [rag, conocimiento, metadatos, indexacion]
relacionados: ["[[rag/conocimiento]]", "[[recetas/reindexado-incremental]]", "[[cursos/rag-a-fondo/08-mantener-el-indice]]", "[[problemas/el-rag-mezcla-fuentes-contradictorias]]", "[[problemas/el-rag-no-encuentra-el-documento]]"]
---

Preguntas por el plazo de devolución y el asistente responde «30 días», con su cita y todo. La política nueva, publicada hace tres meses, dice 14. Las dos están en la intranet, o la vieja ni siquiera existe ya en el origen, y el asistente sigue citándola sin dudar.

## Causas

- **La versión vieja sigue en el índice.** Al actualizar el documento se indexó la nueva, pero nadie borró ni marcó la anterior. O el documento se borró en el origen y el índice no se enteró: los borrados son lo que más se olvida al reindexar ([[rag/produccion]]).
- **No hay fechas en los metadatos.** Sin fecha de publicación, vigencia ni versión en cada fragmento, no hay nada con que filtrar ni ordenar ([[glosario/metadatos]]).
- **La similitud no sabe qué día es.** «¿Quién dirige el departamento?» recupera igual la nota de 2019 que la de 2026, y si la antigua está mejor escrita puede quedar primera.
- **El modelo no sabe la fecha actual.** Sin ella en el prompt, no puede saber qué es «reciente» ni resolver «este año».
- **Una caché que no caduca.** Una [[glosario/cache-semantica|caché semántica]] de respuestas sigue sirviendo la respuesta calculada con el documento viejo.

El efecto está medido. HoH, presentado en ACL 2025 como el primer benchmark centrado en información desactualizada en RAG, con 96.124 pares de pregunta y respuesta, encontró que la información obsoleta distrae al modelo de la correcta y baja la precisión, y que puede llevarle a respuestas dañinas aunque la información vigente también esté en el contexto ([HoH](https://arxiv.org/abs/2503.04800)).

## Cómo confirmarlo

1. **Mira la traza.** ¿Qué fragmentos llegaron al prompt y de qué documento y versión eran? Si la versión vigente no está entre los candidatos, el problema es de índice o de recuperación; si está y pierde, es de orden o de prompt.
2. **Pregunta al índice por el documento.** Busca por su identificador y cuenta cuántas versiones devuelve. Más de una sin marca de vigencia es la causa.
3. **Compara con el origen.** El número de documentos del índice frente al del sistema de origen, y los borrados de la última semana: ¿siguen en el índice?
4. **Salta la caché.** Repite la pregunta sin caché. Si la respuesta cambia, la caché sirve datos viejos.

## Arreglo

- **Retira lo viejo.** Borrado lógico o una etiqueta de obsoleto en cada versión anterior, para que no compita con la vigente. Y reindexa con un proceso que detecte cambios con un *hash* del contenido y propague los borrados ([[recetas/reindexado-incremental]]).
- **Fecha y vigencia en cada fragmento**, y en el prompt junto a cada documento, para que el modelo pueda aplicar la regla «manda la más reciente» ([[rag/generacion]]).
- **Separa la restricción temporal de la consulta.** «El año pasado» es un filtro, y conviene sacarlo del texto que se busca ([[rag/consultas-y-routing]]).
- **Combina relevancia y recencia en el ranking** en lugar de usar la fecha como filtro rígido, que dejaría fuera documentos antiguos que siguen vigentes.
- **Pon la fecha actual** en el prompt de sistema.
- **Invalida la caché** cuando cambian los documentos que sostienen una respuesta.

## Cómo evitarlo

- Haz obligatorios la fecha, la vigencia y la versión en la ingesta: un documento sin ellos no entra.
- Vigila el retraso entre un cambio en el origen y su indexado, igual que vigilas la latencia ([[cursos/rag-a-fondo/08-mantener-el-indice]]).
- Mete en tu conjunto de evaluación preguntas cuya respuesta haya cambiado en tu corpus, y repítelas en cada reindexado ([[rag/evaluacion]]).
- Dale a cada fuente un propietario y un ciclo de revisión ([[rag/conocimiento]]).

## Ver también

- [[rag/conocimiento]]
- [[problemas/el-rag-mezcla-fuentes-contradictorias]]
- [[problemas/el-rag-encuentra-pero-responde-mal]]
- [[problemas/el-rag-no-encuentra-el-documento]]
- [[recetas/reindexado-incremental]]
