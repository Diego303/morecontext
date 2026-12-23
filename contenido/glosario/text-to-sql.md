---
titulo: Text-to-SQL
descripcion: "Un modelo traduce una pregunta en lenguaje natural a una consulta SQL sobre una base de datos, para responder con la cifra exacta en lugar de con filas parecidas."
estado: publicado
creado: 2026-12-23
categoria: herramientas
ingles: Text-to-SQL
aliases: [text to SQL, NL2SQL, lenguaje natural a SQL]
tags: [rag, datos]
relacionados: ["[[rag/grafos-y-datos]]", "[[cursos/rag-a-fondo/09-cuando-el-rag-vectorial-no-basta]]", "[[sistemas/asistente-de-datos-con-mcp]]"]
---

Text-to-SQL es la técnica en la que el modelo recibe el esquema de una base de datos, con tablas, columnas, descripciones y valores de ejemplo, y genera la consulta SQL que responde a la pregunta. Es la forma de recuperar cuando el dato vive en una tabla: embeber filas da respuestas aproximadas a preguntas que tienen una respuesta exacta.

## En la práctica

Ayudan un esquema documentado, ejemplos [[glosario/few-shot|few-shot]] recuperados por similitud, validar el SQL antes de ejecutarlo, una conexión de solo lectura y un límite de filas. Con miles de tablas, primero se recuperan las relevantes por sus descripciones y luego se genera el SQL solo con ellas. Los bancos de prueba de referencia son [Spider](https://arxiv.org/abs/1809.08887) y [BIRD](https://arxiv.org/abs/2305.03111). Antes de dejar que el modelo escriba SQL libre, prueba herramientas con parámetros: consultas fijas que escribes tú y en las que el modelo solo rellena los argumentos.

## No confundir con

- **Capa semántica**: métricas definidas de antemano que el agente consulta sin escribir SQL. «Ingresos» significa lo mismo cada vez, y se cometen menos errores de negocio.

## Ver también

- [[rag/grafos-y-datos]]
- [[cursos/rag-a-fondo/09-cuando-el-rag-vectorial-no-basta]]
- [[sistemas/asistente-de-datos-con-mcp]]
- [[glosario/function-calling]]
