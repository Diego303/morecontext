---
titulo: El RAG falla con códigos y siglas
descripcion: Por qué la búsqueda por vectores no encuentra un código de error, un SKU o una sigla interna que sí están en los documentos, y cómo arreglarlo con BM25, búsqueda híbrida y un router.
estado: publicado
creado: 2026-12-23
sintoma: No encuentra el error TS-999 aunque está en la documentación
tema: rag
nivel: intermedio
consultas: ["la búsqueda vectorial no encuentra un número de pedido", "no recupera nada al preguntar por una sigla interna", "busco un código de error exacto y no sale"]
tags: [rag, recuperacion, bm25, busqueda-hibrida]
relacionados: ["[[rag/recuperacion]]", "[[recetas/busqueda-hibrida-con-bm25]]", "[[glosario/busqueda-hibrida]]", "[[problemas/el-rag-no-encuentra-el-documento]]"]
---

Preguntas «¿qué significa el error TS-999?» y el asistente responde con la página general de errores de sincronización, o con la de TS-998. La página de TS-999 existe, está indexada y su título lo dice. Con «¿cómo configuro el SSO?» pasa algo parecido: la sigla está en tres documentos y no sale ninguno.

## Causas

- **Solo hay vectores.** La búsqueda densa acierta cuando la consulta y el texto dicen lo mismo con palabras distintas, y falla a menudo con identificadores: un código de error, un SKU, «artículo 14.3 b». Con nombres propios raros y siglas nuevas es irregular. [[glosario/bm25|BM25]], que cuenta términos exactos, acierta en esos casos ([[rag/recuperacion]]).
- **El analizador parte el código.** Según cómo se tokenice, «TS-999» puede quedar como «ts» y «999», y entonces compite con cualquier documento que mencione 999. Mayúsculas, guiones y espacios («TS 999», «ts-999») pueden ser términos distintos si no se normalizan igual al indexar y al buscar.
- **La reescritura cambia el código.** Un paso de [[glosario/reescritura-de-consulta|reescritura de consulta]] puede «corregir» el código o quitarlo. Los códigos y números deben conservarse literalmente ([[rag/consultas-y-routing]]).
- **La sigla es interna.** El modelo de *embeddings* no la ha visto nunca, y el documento usa la forma larga («inicio de sesión único») mientras el usuario escribe la corta.
- **El fragmento no dice de qué habla.** El código está en el título del documento, pero el fragmento recuperado solo dice «reinicia el servicio».

## Cómo confirmarlo

1. **Busca el literal en el corpus**, con `grep` sobre el texto extraído o con una consulta exacta. Si no aparece, el problema es de ingesta ([[problemas/el-rag-no-encuentra-el-documento]]).
2. **Lanza la consulta solo con BM25 y solo con vectores**, y mira en qué posición sale el fragmento bueno en cada una. Si BM25 lo encuentra y la densa no, ya tienes la causa.
3. **Mira cómo tokeniza tu analizador** el código y la sigla, al indexar y al consultar.
4. **Compara la consulta original con la reescrita** en la traza.

## Arreglo

- **Búsqueda híbrida**: BM25 y vectores en paralelo, fusionados con [[glosario/rrf|RRF]], que no necesita calibrar puntuaciones. Es el punto de partida razonable en producción ([[recetas/busqueda-hibrida-con-bm25]], [[recetas/fusionar-rankings-con-rrf]]).
- **Un router por reglas**: si la consulta contiene algo con forma de código de producto o de error, va a la búsqueda exacta. Es el escalón más barato de enrutado ([[rag/consultas-y-routing]]).
- **Campos exactos en los metadatos**: el código de error, el SKU o el número de artículo como campo propio, para filtrar o buscar por igualdad.
- **Un diccionario de siglas** del dominio para expandir la consulta: «SSO», «inicio de sesión único».
- **Conserva los literales** en la reescritura: pídelo en el prompt y compruébalo en código.
- **Contexto en cada fragmento**: el título y la ruta del documento dentro del texto que se indexa, o la [[glosario/recuperacion-contextual|recuperación contextual]].

## Cómo evitarlo

- Mete en tu conjunto de evaluación preguntas con identificadores exactos, siglas y nombres propios, y mide su recall por separado ([[rag/evaluacion]]).
- Usa el mismo analizador y la misma normalización al indexar y al consultar.
- Revisa las preguntas sin respuesta del registro: muchas son códigos y siglas.

## Ver también

- [[rag/recuperacion]]
- [[problemas/el-rag-no-encuentra-el-documento]]
- [[recetas/busqueda-hibrida-con-bm25]]
- [[roadmap/30-contexto-y-rag/03-busqueda-hibrida]]
