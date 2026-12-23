---
titulo: semantic-router
descripcion: Librería MIT de Aurelio AI que decide la ruta de una pregunta comparando su embedding con frases de ejemplo de cada ruta, sin llamar a un modelo de lenguaje.
estado: publicado
creado: 2026-12-23
tags: [rag, enrutado]
relacionados: ["[[rag/consultas-y-routing]]", "[[patrones/04-enrutado]]", "[[glosario/embeddings]]", "[[glosario/similitud-coseno]]"]
categoria: framework
licencia: MIT
open_source: true
lenguajes: [Python]
url: https://www.aurelio.ai/semantic-router
repositorio: https://github.com/aurelio-labs/semantic-router
version: "1.5.0"
revisado: 2026-12-23
---

semantic-router es una librería de Python, con licencia MIT, que elige la ruta de una pregunta por significado. Defines cada ruta con unas cuantas frases de ejemplo, la librería calcula sus [[glosario/embeddings|embeddings]] una vez y compara cada pregunta nueva con ellas. Así decides en milisegundos si una consulta va a tu [[glosario/rag|RAG]] de políticas, a la API de pedidos o a ningún sitio, sin pagar una llamada a un modelo de lenguaje. La mantiene Aurelio AI; la versión comprobada es la 1.5.0, publicada el 23 de diciembre de 2026, y pide Python de la 3.10 a la 3.13.

La línea 1.x es la activa. Según el README, la 0.x termina en la 0.3.0 y solo recibe correcciones; hay una guía de migración.

## Para qué sirve

- El router semántico de [[rag/consultas-y-routing]]: mandar cada pregunta a su fuente o a su flujo ([[patrones/04-enrutado]]).
- Filtrar lo que no es de tu dominio antes de buscar.
- Una capa barata entre las reglas fijas y un clasificador con un modelo de lenguaje.

## Cuándo usarla

Cuando las rutas se distinguen bien por el tema de la pregunta y puedes escribir ejemplos de cada una. Los *encoders* pueden ser locales (FastEmbed, con modelos ONNX) o de proveedores como OpenAI, Cohere, Mistral o Voyage.

## Cuándo no

- Si la ruta depende de razonar sobre la pregunta (¿hace falta comparar varios documentos?, ¿hay que dar varios pasos?): un clasificador con un modelo de lenguaje acierta más.
- Sin calibrar el umbral: por defecto gana siempre la ruta más parecida, también con preguntas que no encajan en ninguna. El README enseña a ajustarlo con `router.fit(X, y)` sobre preguntas etiquetadas, incluidas algunas que no deben ir a ninguna ruta, y a fijar `confidence_threshold`.

## Ejemplo mínimo

Ejecutado con semantic-router 1.5.0, FastEmbed 0.10.0 y Python 3.12, con un modelo multilingüe local y sin claves:

```python title="router_minimo.py"
from semantic_router import IndexedRouter, Route
from semantic_router.encoders import FastEmbedEncoder

documentos = Route(name="documentos", utterances=[
    "¿cuántos días tengo para devolver un producto?",
    "¿qué cubre la garantía?",
    "¿cuál es la política de teletrabajo?",
])
pedidos = Route(name="pedidos", utterances=[
    "¿dónde está mi pedido?",
    "quiero cambiar la dirección de entrega",
    "cancela mi último pedido",
])

encoder = FastEmbedEncoder(name="sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2")
router = IndexedRouter(encoder=encoder, routes=[documentos, pedidos])

for pregunta in ["¿puedo devolver un portátil abierto?", "mi paquete no ha llegado"]:
    print(pregunta, "->", router(pregunta).name)
```

```text title="Salida"
¿puedo devolver un portátil abierto? -> documentos
mi paquete no ha llegado -> pedidos
```

Se instala con `pip install "semantic-router[fastembed]"`. En la misma prueba, sin calibrar, «¿qué tiempo hace hoy en Marte?» salió por `pedidos` con una confianza de 0,06: sin umbral, el router no dice «ninguna». Dos aciertos con dos preguntas no miden nada; antes de usarlo, calibra y evalúa con preguntas reales etiquetadas por ruta.

## Alternativas

- Reglas fijas (palabras clave, expresiones regulares) para lo obvio, antes del router.
- Un clasificador con un modelo pequeño y salida estructurada ([[rag/consultas-y-routing]]).
- El enrutado de tu framework, por ejemplo en [[herramientas/langgraph|LangGraph]].

## Enlaces

- Repositorio, README y licencia: [github.com/aurelio-labs/semantic-router](https://github.com/aurelio-labs/semantic-router)
- Documentación: [docs.aurelio.ai/docs/semantic-router](https://docs.aurelio.ai/docs/semantic-router)
- Dónde sale en MoreContext: [[rag/consultas-y-routing]]
