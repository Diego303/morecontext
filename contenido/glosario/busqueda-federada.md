---
titulo: Búsqueda federada
descripcion: "Consultar en el momento el buscador de cada sistema de origen, con las credenciales del usuario, en lugar de copiar los datos a un índice central."
estado: publicado
creado: 2026-12-23
categoria: contexto
ingles: Federated search
aliases: [federated search, búsqueda sin indexar, consulta en origen]
tags: [rag, ingesta, permisos]
relacionados: ["[[rag/ingesta]]", "[[rag/agentico]]", "[[glosario/mcp]]", "[[glosario/servidor-mcp]]", "[[sistemas/buscador-interno-con-permisos]]"]
---

La búsqueda federada lleva la pregunta a los datos: en vez de copiar SharePoint, Drive o Confluence a un índice propio, el agente consulta el buscador de cada sistema en el momento, como herramienta o a través de un [[glosario/servidor-mcp|servidor MCP]], y combina los resultados.

## En la práctica

Su ventaja principal son los permisos: consulta con las credenciales del usuario y hereda los del origen tal cual, sin sincronizar listas de acceso ni arrastrar un retraso en el que un permiso retirado sigue vivo en tu índice. También te ahorra la ingesta. A cambio, la calidad depende del buscador de cada sistema, que no controlas, y la latencia es la de la fuente más lenta si consultas en paralelo (en serie, se suman). Lo habitual es combinar: un índice propio para el corpus que más se consulta y búsqueda federada para el resto. [[glosario/mcp|MCP]] es la vía natural: cada fuente se publica una vez como servidor y la usa cualquier agente compatible.

## No confundir con

- **RAG federado**: una línea de investigación que busca recuperar sin centralizar los datos para proteger la privacidad. La búsqueda federada es una práctica de integración que ya se usa.

## Ver también

- [[rag/ingesta]]
- [[rag/seguridad]]
- [[rag/agentico]]
- [[glosario/multi-tenant]]
