---
titulo: Practica RAG con el corpus de MoreContext
descripcion: Descarga los fragmentos de MoreContext con sus embeddings ya calculados, busca por significado y mide tu recall@5 con 50 consultas reales antes de cambiar nada.
creado: 2026-11-28
estado: borrador
tags: [rag, embeddings, evals, recall]
relacionados: ["[[recetas/rag-minimo-viable]]", "[[recetas/depurar-un-rag]]", "[[glosario/recall-at-k]]", "[[glosario/embeddings]]"]
nivel: inicial
minutos: 30
tema: rag
stack: ["Python"]
---

<!-- BORRADOR propuesto en la fase 14.6. Las cifras son de la ejecución del 28/11/2026 con el corpus de ese día:
     si el contenido cambia, vuelve a medirlas antes de publicar. -->

## Problema

Quieres practicar [[glosario/rag|RAG]] con datos de verdad, pero montar el corpus (trocear, vectorizar, preparar preguntas con su respuesta correcta) te lleva más tiempo que el propio experimento. Y sin preguntas con respuesta conocida no puedes saber si un cambio mejora o empeora la búsqueda.

MoreContext publica su propio contenido como **corpus de práctica**: unos 5000 fragmentos en español, sus [[glosario/embeddings|embeddings]] ya calculados y 50 consultas con las páginas que deberían salir. Cargas, buscas y mides en media hora.

## Ingredientes

- Python 3.10 o superior, `pip install numpy sentence-transformers`. En Linux sin GPU, instala antes PyTorch para CPU (`pip install torch --index-url https://download.pytorch.org/whl/cpu`): pesa mucho menos que la versión con CUDA, que es la que se instala por defecto.
- Unos 8 MB de disco para el corpus y unos 500 MB para el modelo de embeddings, que se descarga la primera vez.
- Saber qué es la [[glosario/similitud-coseno|similitud coseno]] y el [[glosario/recall-at-k|recall@k]].

## Pasos

1. **Descarga el corpus.** Son cinco archivos. `manifest.json` trae el sha256 de los demás; compruébalo para saber que tienes la versión completa.

```bash
mkdir corpus && cd corpus
for f in manifest.json LEEME.md fragmentos.jsonl vectores-e5-small.jsonl eval.jsonl; do
  curl -fsSO "https://morecontextai.com/corpus/$f"
done
```

```python title="comprobar.py"
import hashlib, json

manifest = json.load(open("manifest.json"))
for archivo, esperado in manifest["sha256"].items():
    real = hashlib.sha256(open(archivo, "rb").read()).hexdigest()
    print(archivo, "ok" if real == esperado else "NO COINCIDE")
print(manifest["n"], "fragmentos ·", manifest["modelo"], "·", manifest["fecha"])
```

2. **Carga fragmentos, vectores y consultas.** Cada vector son 384 enteros de 8 bits en base64. Al dividirlos entre 127 recuperas el vector original con un error mínimo; vuelve a normalizarlos para que el producto escalar sea el coseno.

```python title="practica.py"
import base64, json
import numpy as np

V = {r["id"]: np.frombuffer(base64.b64decode(r["v"]), dtype=np.int8) / 127
     for r in map(json.loads, open("vectores-e5-small.jsonl"))}
F = {r["id"]: r for r in map(json.loads, open("fragmentos.jsonl", encoding="utf-8"))}
E = [json.loads(l) for l in open("eval.jsonl", encoding="utf-8")]

ids = list(F)
M = np.stack([V[i] for i in ids])
M /= np.linalg.norm(M, axis=1, keepdims=True)
```

3. **Busca con el mismo modelo y el prefijo `query: `.** Los vectores del corpus salen de `multilingual-e5-small`. Esta familia de modelos (E5) espera `passage: ` delante de los documentos y `query: ` delante de las preguntas. El corpus ya se vectorizó con `passage: `; tú pones `query: ` a la consulta. La búsqueda devuelve fragmentos, pero el eval pide páginas, así que agrupa por `pagina` y quédate con las cinco primeras distintas.

```python title="practica.py"
from sentence_transformers import SentenceTransformer

modelo = SentenceTransformer("intfloat/multilingual-e5-small")

def buscar(consulta, k=5):
    q = modelo.encode("query: " + consulta, normalize_embeddings=True)
    paginas = []
    for i in np.argsort(-(M @ q)):
        pagina = F[ids[i]]["pagina"]
        if pagina not in paginas:
            paginas.append(pagina)
        if len(paginas) == k:
            return paginas

print(buscar("el modelo me corta la respuesta a la mitad", 3))
```

4. **Mide antes de tocar nada.** Esta es tu línea base. Desglósala por `tipo`: la media sola esconde dónde falla.

```python title="practica.py"
from collections import defaultdict

por_tipo = defaultdict(list)
for c in E:
    por_tipo[c["tipo"]].append(any(p in c["esperadas"] for p in buscar(c["consulta"])))
for tipo, aciertos in por_tipo.items():
    print(f"{tipo:16} recall@5 {sum(aciertos) / len(aciertos):.2f}  ({len(aciertos)} consultas)")
```

## Cómo comprobar que funciona

`comprobar.py` dice `ok` en los cuatro archivos y la búsqueda de ejemplo devuelve primero la página de la respuesta cortada por `max_tokens`. Con el corpus del 28 de noviembre de 2026, el paso 4 da:

```text
exacta           recall@5 0.92  (13 consultas)
sintoma          recall@5 0.23  (13 consultas)
sintoma-natural  recall@5 0.80  (10 consultas)
concepto         recall@5 1.00  (14 consultas)
```

Si te sale muy por debajo, revisa los errores típicos antes que el código. Si el contenido de la web ha cambiado desde entonces, las cifras se moverán un poco.

Para comparar: la búsqueda por palabras de la web (Pagefind) acierta 0,56 en total con las mismas consultas y 0 en `sintoma`. Esas consultas describen el problema sin ninguna palabra de la página que lo resuelve. Es el caso que justifica buscar por significado.

## Variaciones

- **Búsqueda híbrida.** Combina esta lista con una búsqueda por palabras (BM25) mediante *reciprocal rank fusion*. Las consultas `exacta` (códigos de error, nombres de API) suelen ganar con las palabras; las de `sintoma`, con el significado.
- **Reranking.** Toma los 30 primeros fragmentos y reordénalos con un *reranker* antes de agrupar por página ([[docs/modelos-abiertos/04-embeddings-y-rerankers]]).
- **Otro modelo de embeddings.** Revectoriza `texto` con el modelo que quieras probar y mide con el mismo `eval.jsonl`. Usa el mismo esquema que el corpus: `passage: título — sección` y el texto.
- **Responder, no solo buscar.** Pasa los fragmentos recuperados a un modelo con sus `url` como fuentes, como en [[recetas/rag-minimo-viable]].

## Errores típicos

- **Olvidar el prefijo `query: `.** Sin él, el modelo trata la pregunta como un documento y el recall cae sin que nada dé error.
- **Usar otro modelo para la consulta.** Los vectores de dos modelos distintos no se pueden comparar. Si cambias de modelo, revectoriza también el corpus.
- **Medir por fragmento en vez de por página.** Una página larga puede ocupar los cinco primeros puestos con cinco secciones y tapar al resto. Agrupa por `pagina` antes de cortar en cinco.
- **No normalizar tras la cuantización.** Los int8 dejan la norma cerca de 1, pero no en 1. Sin normalizar, el producto escalar ya no es exactamente el coseno.
- **Ajustar a las 50 consultas.** Si cambias el sistema hasta que el eval da 1,00, has optimizado para estas preguntas, no para tus usuarios. Escribe consultas propias y guárdalas aparte para la comprobación final.
