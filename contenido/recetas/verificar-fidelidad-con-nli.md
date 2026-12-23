---
titulo: Verificar la fidelidad con un modelo NLI pequeño
descripcion: Marca las frases de una respuesta que los fragmentos recuperados no respaldan, con HHEM-2.1-Open en CPU, antes de enseñársela al usuario.
estado: publicado
creado: 2026-12-23
nivel: intermedio
minutos: 30
tema: rag
stack: [Python, transformers, PyTorch, pytest]
tags: [rag, fidelidad, alucinacion, verificacion, nli, hhem]
relacionados: ["[[rag/confianza]]", "[[rag/generacion]]", "[[glosario/fidelidad]]", "[[problemas/las-citas-no-respaldan-la-respuesta]]", "[[glosario/contexto-suficiente]]", "[[sistemas/asistente-legal-con-citas]]"]
---

## Problema

Con los fragmentos correctos delante, el modelo todavía puede añadir datos que no están: un plazo, un precio, una condición. La frase suena bien, lleva su cita y ninguna fuente la respalda. Quieres detectarla antes de que la vea el usuario, sin pagar un modelo grande en cada respuesta.

La verificación contra el contexto con un modelo pequeño de inferencia en lenguaje natural (NLI) es la familia de detección más barata para este fallo ([[rag/confianza]]). Esta receta usa HHEM-2.1-Open, de Vectara, en CPU: parte la respuesta en frases, puntúa cada una frente a los fragmentos y marca las que no llegan al umbral.

## Ingredientes

- Python 3.11 o superior, `pip install torch transformers sentencepiece pytest`. Sin GPU, instala la versión de PyTorch solo para CPU (`--index-url https://download.pytorch.org/whl/cpu`), que pesa mucho menos.
- El modelo [`vectara/hallucination_evaluation_model`](https://huggingface.co/vectara/hallucination_evaluation_model), licencia Apache-2.0. Se descarga solo la primera vez, junto con el tokenizador de `google/flan-t5-base`.
- Las respuestas de tu RAG con los fragmentos que se usaron para generarlas.

## Pasos

1. **Entiende qué devuelve.** HHEM recibe pares de premisa e hipótesis y devuelve una puntuación entre 0 y 1: 0 si la premisa no respalda nada de la frase y 1 si la respalda del todo. Según su ficha, ocupa menos de 600 MB de RAM y tarda alrededor de 1,5 segundos con una entrada de 2.000 tokens en una CPU x86 moderna.
2. **Fija el código remoto.** El modelo se carga con `trust_remote_code=True`, que ejecuta código del repositorio. Léelo y fija la revisión que has leído, para que una actualización no cambie lo que ejecutas.
3. **Verifica frase a frase.** Todos los fragmentos juntos son la premisa y cada frase de la respuesta es una hipótesis. Una puntuación por frase te dice qué quitar o regenerar, en vez de un sí o un no para toda la respuesta.

```python title="verificar.py"
"""Marca las frases de una respuesta que los fragmentos no respaldan, con HHEM-2.1-Open en CPU."""
import re

from transformers import AutoModelForSequenceClassification

UMBRAL = 0.5   # punto de partida; calíbralo con tus datos


REVISION = "de9a5e6ba9ba49531a022dba17e35ffeb2a6fad8"   # fija el código remoto que has leído


def cargar_modelo():
    return AutoModelForSequenceClassification.from_pretrained(
        "vectara/hallucination_evaluation_model", trust_remote_code=True, revision=REVISION)


def frases(texto: str) -> list[str]:
    """Troceo simple por signos de fin de frase. Cámbialo por uno mejor si tus textos lo piden."""
    return [f.strip() for f in re.split(r"(?<=[.!?])\s+", texto) if f.strip()]


def verificar(modelo, fragmentos: list[str], respuesta: str, umbral: float = UMBRAL) -> list[dict]:
    premisa = "\n\n".join(fragmentos)             # todas las fuentes juntas como premisa
    hipotesis = frases(respuesta)
    puntos = modelo.predict([(premisa, h) for h in hipotesis]).tolist()
    return [{"frase": h, "puntos": round(p, 3), "respaldada": p >= umbral}
            for h, p in zip(hipotesis, puntos)]
```

4. **Pruébalo con un caso conocido**, con dos frases respaldadas y dos inventadas:

```python title="probar.py"
import time

from verificar import cargar_modelo, verificar

fragmentos = [
    "Refund policy: customers can return any product within 30 days of delivery. "
    "Refunds are issued to the original payment method within 5 business days.",
    "Shipping: orders to the Canary Islands take between 5 and 7 business days.",
]
respuesta = (
    "You can return a product within 30 days of delivery. "
    "The refund goes back to your original payment method. "
    "Refunds are processed within 24 hours. "
    "Returns are free of charge."
)

modelo = cargar_modelo()
inicio = time.perf_counter()
resultado = verificar(modelo, fragmentos, respuesta)
print(f"{len(resultado)} frases en {time.perf_counter() - inicio:.1f} s")
for r in resultado:
    marca = "ok " if r["respaldada"] else "SIN"
    print(f"{marca} {r['puntos']:.3f}  {r['frase']}")
```

5. **Decide qué hacer con lo marcado.** Las opciones de [[rag/generacion]]: regenerar solo con lo respaldado, quitar las frases sin respaldo o dar una respuesta de reserva que diga qué no se pudo confirmar.
6. **Fija el comportamiento con pruebas**, para que un cambio de versión del modelo o de `transformers` no lo rompa en silencio:

```python title="test_verificar.py"
import pytest

from verificar import cargar_modelo, frases, verificar

FRAGMENTOS = ["Refund policy: customers can return any product within 30 days of delivery. "
              "Refunds are issued to the original payment method within 5 business days."]


@pytest.fixture(scope="module")
def modelo():
    return cargar_modelo()


def test_trocea_por_frases():
    assert frases("Uno. Dos? Tres!") == ["Uno.", "Dos?", "Tres!"]


def test_marca_lo_que_no_esta_en_las_fuentes(modelo):
    r = verificar(modelo, FRAGMENTOS, "You can return a product within 30 days of delivery. "
                                      "Refunds are processed within 24 hours.")
    assert [x["respaldada"] for x in r] == [True, False]


def test_una_cifra_cambiada_no_pasa(modelo):
    r = verificar(modelo, FRAGMENTOS, "You can return a product within 60 days of delivery.")
    assert r[0]["respaldada"] is False
```

## Cómo comprobar que funciona

Ejecutado el 23 de diciembre de 2026 en CPU, con Python 3.12, torch 2.16.0+cpu, transformers 5.27.1, sentencepiece 0.2.3 y pytest 9.2.0. En las salidas se han quitado los avisos de carga de `transformers`.

```text
$ python probar.py
4 frases en 1.0 s
ok  0.986  You can return a product within 30 days of delivery.
ok  0.881  The refund goes back to your original payment method.
SIN 0.159  Refunds are processed within 24 hours.
SIN 0.014  Returns are free of charge.
```

Las dos frases inventadas, el plazo de 24 horas y la devolución gratuita, quedan por debajo de 0,5. Las pruebas:

```text
$ python -m pytest -v
test_verificar.py::test_trocea_por_frases PASSED                         [ 33%]
test_verificar.py::test_marca_lo_que_no_esta_en_las_fuentes PASSED       [ 66%]
test_verificar.py::test_una_cifra_cambiada_no_pasa PASSED                [100%]

============================== 3 passed in 35.90s ==============================
```

La ficha del modelo declara inglés, y el soporte de español y otros idiomas está en HHEM-2.3, la versión comercial. El mismo caso traducido al español (`probar_es.py`, con los textos traducidos y el resto igual) dio esto:

```text
$ python probar_es.py
ok  0.983  Puedes devolver un producto en los 30 días siguientes a la entrega.
ok  0.597  El reembolso vuelve a tu método de pago original.
SIN 0.089  Los reembolsos se procesan en 24 horas.
SIN 0.044  Las devoluciones son gratuitas.
```

Acierta las cuatro, pero la segunda frase baja de 0,881 a 0,597, cerca del umbral. Es un solo ejemplo. Si tu corpus está en español, mide con tus respuestas antes de fiarte de la versión abierta.

## Variaciones

- **MiniCheck.** Sus autores entrenaron verificadores pequeños con errores sintéticos, y MiniCheck-FT5, de 770 millones de parámetros, alcanza la precisión de GPT-4 en LLM-AggreFact con un coste 400 veces menor ([Tang et al., EMNLP 2024](https://arxiv.org/abs/2404.10774)). Bespoke-MiniCheck-7B se puede ejecutar en local con Ollama; consulta su licencia antes de usarlo en un producto.
- **Un juez con un LLM.** Extrae las afirmaciones y las contrasta con el contexto. Cuesta más por respuesta: resérvalo para las de alto riesgo y para las evals ([[glosario/modelo-juez]]).
- **Por cita.** Si tu respuesta lleva citas, usa como premisa solo el fragmento citado: además de la fidelidad, compruebas que la cita respalda la frase ([[roadmap/30-contexto-y-rag/05-respuestas-con-citas]]).
- **Antes de generar.** Este verificador mira la respuesta. Para saber antes si lo recuperado basta, comprueba el [[glosario/contexto-suficiente|contexto suficiente]] ([[rag/conocimiento]]).

## Errores típicos

- **Tomar la puntuación por una probabilidad.** Un 0,8 no significa un 80 % de aciertos en tus datos. Calibra el umbral con un centenar de respuestas etiquetadas a mano ([[recetas/validar-un-modelo-juez]]).
- **Verificar la respuesta entera de una vez.** Una frase inventada entre cinco correctas se diluye. Verifica frase a frase.
- **Trocear mal.** Abreviaturas, listas y cifras con punto rompen el troceo simple por signos. Revisa cómo parte tus respuestas reales.
- **Olvidar que solo mira el contexto.** Una frase correcta que no está en los fragmentos sale marcada. Es lo que quieres en un RAG, pero dilo en el producto.
- **Cargar el modelo en cada petición.** Cárgalo una vez al arrancar el servicio; la primera carga tarda varios segundos.
