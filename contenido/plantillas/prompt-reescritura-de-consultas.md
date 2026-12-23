---
titulo: Prompt de reescritura de consultas
descripcion: Prompt que reescribe la pregunta sin depender del historial, la divide en subpreguntas y separa para cada una la consulta semántica, las palabras clave para BM25 y los filtros, en JSON.
estado: publicado
creado: 2026-12-23
tipo: prompt
formato: md
archivo: reescritura.md
tags: [plantillas, rag, consultas, prompting]
relacionados: ["[[rag/consultas-y-routing]]", "[[glosario/reescritura-de-consulta]]", "[[cursos/rag-a-fondo/05-tecnicas-avanzadas-de-recuperacion]]", "[[plantillas/prompt-rag-con-citas]]"]
---

Un solo paso antes de buscar que hace tres transformaciones: condensa la pregunta para que se entienda sin la conversación, la descompone si mezcla varias preguntas y separa la parte que se busca por significado, la que se busca por palabras exactas y los filtros. Es la plantilla de [[rag/consultas-y-routing]], con las reglas que cubren sus riesgos.

## Cuándo usarla

- En un asistente conversacional, donde fallan las preguntas de seguimiento («¿y en Portugal?»).
- Con preguntas compuestas o comparativas, que piden varias búsquedas.
- Con un corpus de [[glosario/metadatos|metadatos]] ricos, donde el usuario mezcla condiciones exactas en lenguaje natural («contratos de 2025 de legal»).
- Cuando tus trazas muestran el fallo. Cada transformación es una llamada más antes de buscar: añádela si tu evaluación lo justifica.

## La plantilla

```markdown title="reescritura.md"
Eres un asistente de búsqueda para <DESCRIPCIÓN DEL CORPUS: normativa interna, documentación técnica de X…>.
Fecha de hoy: <AAAA-MM-DD>.

Dada la conversación y la última pregunta:
1. Reescribe la pregunta para que se entienda sin el historial.
2. Si combina varias preguntas, divídela en subpreguntas independientes (máximo 4).
3. Para cada subpregunta, da: consulta_semantica, palabras_clave (para BM25) y filtros (JSON).

Reglas:
- Conserva literalmente los códigos, números, siglas y nombres propios: no los corrijas ni los traduzcas.
- Convierte las fechas relativas («el año pasado», «este trimestre») en filtros con fechas absolutas.
- Usa solo estos filtros, con estos valores: <LISTA CERRADA: año (número), area (rrhh | legal | ventas), idioma (es | en)>.
  Si la pregunta no los menciona, deja filtros vacío.
- Si la pregunta ya se entiende sola y es simple, devuélvela con una sola subpregunta.

Devuelve solo JSON válido con esta forma:
{"pregunta_reescrita": "...", "subpreguntas": [{"consulta_semantica": "...", "palabras_clave": ["..."], "filtros": {}}]}

<conversacion>
<ÚLTIMOS TURNOS DE LA CONVERSACIÓN>
</conversacion>

Última pregunta: <PREGUNTA DEL USUARIO>
```

## Cómo rellenarla

- **Descripción del corpus**: una línea. Ayuda al modelo a elegir el vocabulario de los documentos, que no siempre es el del usuario.
- **Fecha de hoy**: la pone tu código. Sin ella no hay forma de convertir «el año pasado» en un año.
- **Lista de filtros**: cerrada, con los mismos nombres de campo que tu índice y los valores posibles. Un filtro que el índice no conoce falla en silencio o lo deja todo fuera.
- **Conversación**: los últimos turnos, no toda la sesión. Con dos o tres suele bastar para resolver referencias como «¿y en Portugal?».
- **Máximo de subpreguntas**: cada una es una búsqueda más, y la latencia crece con ellas. Cuatro es el límite de la plantilla original; bájalo si tu presupuesto de latencia es estricto.

## Ejemplo

Con la conversación «¿Cuántos días de vacaciones tengo en España?» y la última pregunta «¿y en Portugal, y el permiso por mudanza?», una salida válida tendría esta forma:

```json
{"pregunta_reescrita": "¿Cuántos días de vacaciones corresponden en Portugal y cuántos días de permiso por mudanza hay?",
 "subpreguntas": [
  {"consulta_semantica": "días de vacaciones anuales en Portugal", "palabras_clave": ["vacaciones", "Portugal"], "filtros": {"area": "rrhh"}},
  {"consulta_semantica": "permiso retribuido por cambio de domicilio", "palabras_clave": ["permiso", "mudanza", "traslado de domicilio"], "filtros": {"area": "rrhh"}}
 ]}
```

## Errores típicos

- **Buscar solo con la reescritura.** La consulta original entra siempre en la búsqueda y se guarda en la traza junto a sus transformaciones. Una reformulación puede cambiar lo que se pregunta ([[rag/consultas-y-routing]]).
- **Dejar que el modelo ponga los filtros de seguridad.** Los filtros que propone el modelo afinan la búsqueda; el cliente y los permisos salen de la sesión del usuario y los pone tu código siempre, por encima de lo que diga el JSON ([[rag/seguridad]]).
- **No validar la salida.** Pide la salida con un esquema y valídala en tu código: un filtro con un valor fuera de la lista se descarta.
- **Perder los códigos.** Si «TS-999» sale como «TS 999» o desaparece, la búsqueda exacta ya no lo encuentra. Compruébalo en código ([[problemas/el-rag-falla-con-codigos-y-siglas]]).
- **Usarla en todas las preguntas.** Las preguntas simples no la necesitan. Un router por reglas puede saltársela ([[rag/consultas-y-routing]]).

## Relacionadas

- [[rag/consultas-y-routing]]: las once transformaciones, sus riesgos y el enrutado.
- [[cursos/rag-a-fondo/05-tecnicas-avanzadas-de-recuperacion]]: multi-query, HyDE y extracción de filtros con código.
- [[plantillas/prompt-rag-con-citas]]: el prompt que responde con lo recuperado.
- [[glosario/reescritura-de-consulta]]
