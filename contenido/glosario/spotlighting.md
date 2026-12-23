---
titulo: Spotlighting
descripcion: "Transformar el texto no confiable antes de pasarlo al modelo, con delimitadores, marcas entre palabras o base64, para que distinga los datos de las instrucciones."
estado: publicado
creado: 2026-12-23
categoria: seguridad
ingles: Spotlighting
aliases: [datamarking, marcado de datos, delimitadores aleatorios]
tags: [seguridad, prompt-injection]
relacionados: ["[[rag/seguridad]]", "[[glosario/inyeccion-de-prompt]]", "[[docs/seguridad/03-patrones-contra-inyeccion]]"]
---

*Spotlighting* es una familia de transformaciones que marcan de dónde viene cada texto, para que el modelo trate como datos lo que llega de un documento, una web o un correo. Hay tres variantes: rodear el texto con delimitadores aleatorios, intercalar un carácter especial entre sus palabras (*datamarking*) o codificarlo en base64 ([Hines et al., 2024](https://arxiv.org/abs/2403.14720)).

## En la práctica

Con modelos de la familia GPT, sus autores bajaron la tasa de éxito de los ataques de [[glosario/inyeccion-de-prompt|inyección indirecta]] de más del 50 % a menos del 2 %, con poco impacto en la tarea. Azure lo ofrece en vista previa dentro de Prompt Shields, codificando los documentos en base64, lo que sube los tokens y puede hacer que un documento grande supere el límite de entrada. Es una defensa probabilística: reduce el riesgo pero no lo elimina, así que va encima de una arquitectura que limita lo que el sistema puede hacer si lo engañan, como la [[glosario/regla-de-dos|regla de dos]].

## No confundir con

- **Clasificador de inyección**: un modelo aparte que detecta y bloquea textos sospechosos. *Spotlighting* deja pasar el texto y lo marca.

## Ver también

- [[rag/seguridad]]
- [[docs/seguridad/03-patrones-contra-inyeccion]]
- [[glosario/trifecta-letal]]
- [[glosario/guardrails]]
