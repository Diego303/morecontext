---
titulo: Self-query (auto-recuperación)
descripcion: Técnica en la que un modelo separa la pregunta en el texto que hay que buscar y un filtro estructurado sobre los metadatos, como el año o la ciudad.
estado: publicado
creado: 2026-12-23
categoria: contexto
ingles: Self-query retrieval
aliases: [self-query, self-querying, auto-recuperación, autoconsulta, extracción de filtros]
tags: [rag, busqueda, consulta, metadatos]
relacionados: ["[[rag/recuperacion]]", "[[rag/consultas-y-routing]]", "[[glosario/metadatos]]", "[[rag/seguridad]]"]
---

En el *self-query*, un modelo traduce la pregunta en dos partes: lo que hay que buscar por significado y un filtro sobre los [[glosario/metadatos|metadatos]]. «Contratos firmados en 2025 con proveedores de Madrid» se convierte en una búsqueda semántica sobre «contratos con proveedores» más `{año: 2025, ciudad: Madrid}`.

## En la práctica

Es útil cuando los usuarios mezclan condiciones exactas en lenguaje natural y el corpus tiene metadatos ricos y fiables. Pide la salida con [[glosario/salida-estructurada|salida estructurada]], valida que los campos y valores existen en tu esquema y, si el filtro deja la búsqueda vacía, vuelve a buscar sin él. Lo más importante: el filtro que propone el modelo afina la búsqueda y nunca decide el acceso. El filtro de permisos lo pone tu código a partir de la sesión del usuario, en cada consulta ([[rag/seguridad]]).

## No confundir con

- **Filtro de permisos**: obligatorio y fuera del alcance del modelo. Una consulta manipulada puede pedir otro cliente; no puede quitar el filtro que pone el servidor.
- **[[glosario/reescritura-de-consulta|Reescritura de consulta]]**: cambia el texto que se busca; el *self-query* además saca filtros.

## Ver también

- [[rag/recuperacion]]
- [[rag/consultas-y-routing]]
- [[cursos/rag-a-fondo/05-tecnicas-avanzadas-de-recuperacion]]
