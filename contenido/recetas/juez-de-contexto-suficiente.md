---
titulo: Juez de contexto suficiente antes de responder
descripcion: Un modelo pequeño decide si lo recuperado basta para responder; si no, se busca otra vez lo que falta o el sistema se abstiene, con salida estructurada y pruebas sin API.
estado: borrador
creado: 2026-12-23
nivel: intermedio
minutos: 40
tema: rag
stack: [Python, anthropic, pytest]
tags: [rag, contexto-suficiente, abstencion, modelo-juez, salida-estructurada]
relacionados: ["[[rag/conocimiento]]", "[[glosario/contexto-suficiente]]", "[[glosario/abstencion]]", "[[recetas/validar-un-modelo-juez]]", "[[rag/confianza]]", "[[recetas/modelo-juez-con-rubrica]]"]
---

## Problema

Tu RAG recupera fragmentos que hablan del tema de la pregunta, pero no traen el dato que pide, y el modelo responde igual con lo que cree saber. Google Research lo midió: con contexto insuficiente, los modelos punteros acertaron entre el 35 % y el 62 % de las preguntas, y el resto de las veces se equivocaron más de lo que se abstuvieron ([Sufficient Context](https://arxiv.org/abs/2411.06037), ICLR 2025).

La solución que propone la página [[rag/conocimiento]] es un paso más en la cadena: un [[glosario/modelo-juez|modelo juez]] barato que, antes de generar, clasifica si el contexto recuperado basta. Si no basta, el sistema vuelve a buscar con otra consulta o se [[glosario/abstencion|abstiene]]. Esta receta lo monta con el SDK de Anthropic y salida estructurada, y prueba toda la política sin llamar a la API.

## Ingredientes

- Python 3.10 o superior, `pip install anthropic pytest`.
- Tu recuperador como una función `recuperar(consulta) -> list[dict]` con `id` y `texto`, y tu generador como `generar(pregunta, fragmentos) -> str`.
- Para producción, una clave de la API de Claude. Las pruebas no la necesitan.
- Un conjunto de preguntas etiquetadas a mano, con casos que tu corpus no puede responder, para calibrar el juez (paso 5).

## Pasos

1. **Escribe la definición en el prompt.** Un contexto es suficiente si contiene toda la información necesaria para dar una respuesta definitiva; es insuficiente si falta algo, si la pregunta pide un conocimiento que no está en el texto, o si la información es incompleta, no concluyente o contradictoria. Pide al juez que no use lo que sabe y que no responda: solo juzga.
2. **Pide la salida con un esquema.** `output_config.format` con `json_schema` hace que la respuesta siga el esquema, y tu código la lee sin adivinar. Aun así, valídala: según la documentación de [salidas estructuradas](https://platform.claude.com/docs/en/build-with-claude/structured-outputs), solo se lee el JSON cuando `stop_reason` es `end_turn`; un rechazo o el límite de `max_tokens` pueden cortarla, en los modelos posteriores a Claude 5.5 la salida puede no cumplir nunca el esquema (`schema_enforcement_failed`) y, en Claude 5.5 y anteriores, un valor de `enum` puede volver con otra capitalización ([solución de problemas](https://platform.claude.com/docs/en/build-with-claude/structured-outputs/troubleshooting)). Por eso el código compara el motivo en minúsculas y repite la petición una vez si el veredicto no es válido.
3. **Decide qué hace la política con cada veredicto.** Suficiente: se genera la respuesta. Insuficiente: se busca otra vez con lo que el juez dice que falta, se acumulan los fragmentos sin duplicar y se vuelve a juzgar. Si sigue faltando tras el máximo de búsquedas, el sistema se abstiene diciendo qué falta. Sin veredicto válido, no se arriesga una respuesta.

```python title="juez.py"
"""Juez barato que decide si lo recuperado basta para responder, y la política que lo usa."""
import json
from dataclasses import dataclass
from typing import Callable

import anthropic

MODELO_JUEZ = "claude-haiku-5-5"
MOTIVOS = ["completo", "falta_dato", "contradictorio", "fuera_de_tema"]

PROMPT_JUEZ = """Decide si los fragmentos bastan para responder la pregunta.
Son SUFICIENTES si contienen toda la información necesaria para dar una respuesta definitiva.
Son INSUFICIENTES si falta algún dato, si la pregunta pide un conocimiento que no está en el texto,
o si la información es incompleta, no concluyente o contradictoria.
Juzga solo con los fragmentos: no uses lo que sabes. No respondas a la pregunta.
Si son insuficientes, di en "falta" qué dato concreto falta, en pocas palabras.

<pregunta>{pregunta}</pregunta>
<fragmentos>
{fragmentos}
</fragmentos>"""

ESQUEMA = {
    "type": "object",
    "properties": {
        "suficiente": {"type": "boolean"},
        "motivo": {"type": "string", "enum": MOTIVOS},
        "falta": {"type": "string"},
    },
    "required": ["suficiente", "motivo", "falta"],
    "additionalProperties": False,
}


@dataclass
class Veredicto:
    suficiente: bool
    motivo: str
    falta: str


def juzgar(client: anthropic.Anthropic, pregunta: str, fragmentos: list[dict],
           reintentos: int = 1) -> Veredicto | None:
    """Devuelve None si no hay veredicto válido: la política decide qué hacer entonces."""
    texto = "\n".join(f'<fragmento id="{f["id"]}">{f["texto"]}</fragmento>' for f in fragmentos)
    for _ in range(reintentos + 1):
        r = client.messages.create(
            model=MODELO_JUEZ, max_tokens=300,
            messages=[{"role": "user", "content": PROMPT_JUEZ.format(pregunta=pregunta, fragmentos=texto)}],
            output_config={"format": {"type": "json_schema", "schema": ESQUEMA}},
        )
        if r.stop_reason != "end_turn":            # schema_enforcement_failed, max_tokens, refusal…
            continue                                # se descarta la respuesta y se repite la petición
        datos = json.loads("".join(b.text for b in r.content if b.type == "text"))
        motivo = datos["motivo"].lower()            # el enum puede volver con otra capitalización
        if motivo not in MOTIVOS or not isinstance(datos["suficiente"], bool):
            continue
        return Veredicto(datos["suficiente"], motivo, datos["falta"].strip())
    return None


@dataclass
class Resultado:
    accion: str                 # "responder" | "abstenerse"
    texto: str
    fragmentos: list[dict]
    consultas: list[str]


def responder_si_basta(client, pregunta: str, recuperar: Callable[[str], list[dict]],
                       generar: Callable[[str, list[dict]], str], max_busquedas: int = 2) -> Resultado:
    consultas, vistos = [pregunta], {}
    for intento in range(max_busquedas):
        for f in recuperar(consultas[-1]):
            vistos.setdefault(f["id"], f)           # acumula sin duplicar entre búsquedas
        fragmentos = list(vistos.values())
        v = juzgar(client, pregunta, fragmentos)
        if v is None:                               # sin veredicto: no se arriesga una respuesta
            return Resultado("abstenerse", "No he podido comprobar si las fuentes bastan. Lo paso a revisión.",
                             fragmentos, consultas)
        if v.suficiente:
            return Resultado("responder", generar(pregunta, fragmentos), fragmentos, consultas)
        if intento + 1 < max_busquedas and v.falta:
            consultas.append(f"{pregunta} {v.falta}")   # segunda búsqueda dirigida a lo que falta
    return Resultado("abstenerse", f"No lo encuentro en las fuentes: {v.falta}.", fragmentos, consultas)
```

4. **Prueba la política con un modelo simulado.** El transporte falso devuelve los veredictos que tú escribes, y el SDK real serializa y parsea cada petición, como en [[recetas/probar-agentes-sin-api]]:

```python title="test_juez.py"
import json

import anthropic
import httpx2

from juez import MODELO_JUEZ, responder_si_basta

INDICE = {
    "plazo devolución": [{"id": "pol-1", "texto": "Las devoluciones se aceptan durante 30 días desde la entrega."}],
    "reacondicionados": [{"id": "pol-7", "texto": "Los productos reacondicionados tienen 14 días de devolución."}],
}


def recuperar(consulta: str) -> list[dict]:
    return [f for clave, fs in INDICE.items() if clave in consulta.lower() for f in fs]


def generar(pregunta, fragmentos):
    return "respuesta con " + ",".join(f["id"] for f in fragmentos)


def cliente_simulado(salidas, peticiones):
    """Cada salida: (stop_reason, dict o None). El SDK real serializa y parsea; nada sale a la red."""
    def responder(request):
        cuerpo = json.loads(request.content)
        peticiones.append(cuerpo)
        stop, datos = salidas[len(peticiones) - 1]
        contenido = [{"type": "text", "text": json.dumps(datos)}] if datos else []
        return httpx2.Response(200, json={
            "id": f"msg_{len(peticiones)}", "type": "message", "role": "assistant", "model": cuerpo["model"],
            "content": contenido, "stop_reason": stop, "stop_sequence": None, "stop_details": None,
            "usage": {"input_tokens": 200, "output_tokens": 20}})
    return anthropic.Anthropic(api_key="test", max_retries=0,
                               http_client=httpx2.Client(transport=httpx2.MockTransport(responder)))


def ok(suficiente, motivo, falta=""):
    return ("end_turn", {"suficiente": suficiente, "motivo": motivo, "falta": falta})


def test_responde_si_basta_a_la_primera():
    p = []
    r = responder_si_basta(cliente_simulado([ok(True, "completo")], p),
                           "¿Cuál es el plazo devolución?", recuperar, generar)
    assert r.accion == "responder" and r.texto == "respuesta con pol-1" and len(p) == 1
    assert p[0]["model"] == MODELO_JUEZ
    assert p[0]["output_config"]["format"]["type"] == "json_schema"
    assert "temperature" not in p[0]


def test_busca_lo_que_falta_y_luego_responde():
    p = []
    r = responder_si_basta(cliente_simulado([ok(False, "falta_dato", "plazo de reacondicionados"),
                                             ok(True, "completo")], p),
                           "¿Cuál es el plazo devolución de un móvil?", recuperar, generar)
    assert r.consultas[1].endswith("plazo de reacondicionados")
    assert r.accion == "responder" and r.texto == "respuesta con pol-1,pol-7"


def test_se_abstiene_si_sigue_faltando():
    p = []
    r = responder_si_basta(cliente_simulado([ok(False, "falta_dato", "precio del envío"),
                                             ok(False, "falta_dato", "precio del envío")], p),
                           "¿Cuánto cuesta el envío a Canarias?", recuperar, generar)
    assert r.accion == "abstenerse" and "precio del envío" in r.texto and len(p) == 2


def test_repite_si_el_esquema_no_se_cumple():
    p = []
    r = responder_si_basta(cliente_simulado([("schema_enforcement_failed", None), ok(True, "completo")], p),
                           "plazo devolución", recuperar, generar)
    assert r.accion == "responder" and len(p) == 2


def test_acepta_el_enum_con_otra_capitalizacion():
    r = responder_si_basta(cliente_simulado([ok(False, "Falta_dato", "x"), ok(True, "Completo")], []),
                           "plazo devolución", recuperar, generar)
    assert r.accion == "responder"


def test_sin_veredicto_no_arriesga():
    r = responder_si_basta(cliente_simulado([("max_tokens", None), ("max_tokens", None)], []),
                           "plazo devolución", recuperar, generar)
    assert r.accion == "abstenerse" and "revisión" in r.texto
```

5. **Calibra el juez con un modelo real.** Las pruebas comprueban tu código; el criterio del modelo se mide aparte. Pasa por el juez un centenar de pares pregunta y fragmentos que hayas etiquetado a mano como suficientes o no, y mide cuántos insuficientes detecta y cuántos suficientes deja pasar, como explica [[recetas/validar-un-modelo-juez]]. Como referencia, el clasificador del artículo, con Gemini 1.5 Pro y un ejemplo en el prompt, acertó el 93 % en un conjunto de 115 casos etiquetados a mano. El tuyo, con otro modelo y otro corpus, tiene que medirse.

## Cómo comprobar que funciona

Ejecutado el 23 de diciembre de 2026 sin `ANTHROPIC_API_KEY` en el entorno, con Python 3.12, anthropic 2.25.0, httpx2 2.18.1 y pytest 9.2.0:

```text
$ env -u ANTHROPIC_API_KEY python -m pytest -v
test_juez.py::test_responde_si_basta_a_la_primera PASSED                 [ 16%]
test_juez.py::test_busca_lo_que_falta_y_luego_responde PASSED            [ 33%]
test_juez.py::test_se_abstiene_si_sigue_faltando PASSED                  [ 50%]
test_juez.py::test_repite_si_el_esquema_no_se_cumple PASSED              [ 66%]
test_juez.py::test_acepta_el_enum_con_otra_capitalizacion PASSED         [ 83%]
test_juez.py::test_sin_veredicto_no_arriesga PASSED                      [100%]

============================== 6 passed in 3.32s ===============================
```

Lo que se ejecutó: la política entera (búsqueda, segunda búsqueda dirigida, abstención y reintentos) y la petición que el SDK construye, con el modelo, el esquema y sin `temperature`. Lo que no: ninguna llamada a `claude-haiku-5-5`. La precisión del juez con un modelo real no se ha medido aquí; es el paso 5.

## Variaciones

- **En un agente.** El juez es el criterio de parada natural: busca hasta que el contexto sea suficiente o hasta agotar el presupuesto ([[rag/agentico]], [[problemas/el-agente-de-busqueda-se-conforma-pronto]]).
- **Preguntar en vez de abstenerse.** Si lo que falta es un dato del usuario («¿de qué país?»), devuelve una pregunta de aclaración en lugar de buscar otra vez.
- **Juez abierto.** Cualquier modelo pequeño que devuelva JSON sirve; si lo alojas tú, valida igual la salida.
- **Más señales.** Combina el veredicto con la puntuación del reranker y con un verificador de fidelidad después de generar ([[recetas/verificar-fidelidad-con-nli]], [[rag/confianza]]).

## Errores típicos

- **Pasar al juez solo el texto, sin la pregunta.** Un fragmento puede ser relevante y no traer el dato que se pide; el juez necesita las dos cosas para decidirlo.
- **Dejar que el juez responda.** Si mezcla juzgar y responder, el veredicto se contamina con lo que el modelo sabe. Pídele solo el veredicto.
- **Tratar «sin veredicto» como «suficiente».** Un error de esquema o un `max_tokens` no dicen nada del contexto. Repite y, si vuelve a fallar, deriva o abstente.
- **Buscar sin límite.** Cada vuelta cuesta una búsqueda y una llamada. Fija el máximo y regístralo en la traza.
- **Calibrar con preguntas que siempre tienen respuesta.** Sin casos insuficientes en tu conjunto, no sabes si el juez los detecta ([[rag/evaluacion]]).
