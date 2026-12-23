---
titulo: El RAG mezcla fuentes contradictorias
descripcion: Por qué tu RAG combina dos versiones o dos fuentes que dicen cosas distintas en una sola respuesta, y cómo fijar qué fuente manda, detectar la contradicción y enseñarla.
estado: publicado
creado: 2026-12-23
sintoma: Mezcla dos versiones del mismo documento
tema: rag
nivel: intermedio
consultas: ["la respuesta junta datos de dos versiones", "dos documentos dicen cosas distintas y el bot las combina", "qué fuente debe prevalecer en un asistente con documentos"]
tags: [rag, conocimiento, citas, prompting]
relacionados: ["[[rag/conocimiento]]", "[[rag/generacion]]", "[[glosario/conflicto-de-conocimiento]]", "[[problemas/el-rag-responde-con-informacion-obsoleta]]"]
---

El asistente responde que el teletrabajo es de «dos días a la semana, con aprobación previa del responsable». El acuerdo de 2025 decía dos días; el de 2026 dice tres, sin aprobación. La respuesta coge una mitad de cada uno, cita los dos y no avisa de que no coinciden.

## Causas

- **No hay regla de prioridad.** El prompt no dice qué manda cuando dos documentos se contradicen: la fuente oficial, la más reciente o la de mayor rango. El modelo elige, o mezcla.
- **Los metadatos no llegan al prompt.** La regla «manda la más reciente» solo funciona si la fecha y la fuente de cada documento están en el prompt ([[rag/generacion]]).
- **Varias versiones indexadas sin marca.** Borradores, versiones anteriores y copias en carpetas distintas compiten en la búsqueda. Dos políticas de devoluciones en el índice son un conflicto asegurado.
- **Fuentes de distinta autoridad.** Un hilo del foro interno y la normativa oficial pesan igual para la similitud.
- **Choque con la memoria del modelo.** El modelo llega con lo que aprendió en el entrenamiento. En ClashEval, GPT-4o adoptó el dato erróneo del contexto, por encima de lo que sabía bien, el 60,8 % de las veces; también pasa al revés, y un modelo puede insistir en su error con la evidencia correcta delante ([ClashEval](https://arxiv.org/abs/2404.10198), [[glosario/conflicto-de-conocimiento]]).

## Cómo confirmarlo

Abre el prompt exacto que recibió el modelo, no solo la lista de ids. Busca:

1. Si los fragmentos de las dos versiones están en el contexto a la vez.
2. Si cada documento lleva fecha, fuente y versión visibles en el prompt.
3. Si las instrucciones dicen qué hacer ante una contradicción.

Después repite la pregunta dejando en el contexto solo la versión vigente. Si la respuesta sale limpia, el problema es la mezcla; si sigue saliendo el dato viejo, mira la memoria del modelo o la caché.

## Arreglo

1. **Fija en el prompt qué manda** y pide que señale las discrepancias en lugar de resolverlas en silencio: «Si dos documentos se contradicen, da las dos versiones con su fecha y su fuente» o, si tienes una regla clara, «da prioridad al de fecha más reciente y menciona el otro».
2. **Haz de la autoridad un metadato.** Marca en la ingesta qué fuentes son oficiales y úsalo como señal en el *reranking*.
3. **Detecta la contradicción antes de generar**, con un modelo NLI o un [[glosario/modelo-juez|modelo juez]] sobre los fragmentos finales, y trátala como una señal más de la política de confianza ([[rag/confianza]]).
4. **Deduplica** antes de indexar y retira las versiones viejas ([[problemas/el-rag-responde-con-informacion-obsoleta]]).

## Cómo evitarlo

- Una fuente de verdad por tema, con un propietario que responde de que sea exacta y siga vigente ([[rag/conocimiento]]).
- Preguntas con fuentes en conflicto en tu conjunto de evaluación, con la respuesta esperada según tu regla ([[rag/evaluacion]]).
- Un botón para que el usuario marque una fuente como errónea u obsoleta, que llegue al dueño del contenido ([[rag/producto]]).

## Ver también

- [[rag/conocimiento]]
- [[rag/generacion]]
- [[problemas/el-rag-encuentra-pero-responde-mal]]
- [[problemas/las-citas-no-respaldan-la-respuesta]]
