---
titulo: Router entre un pipeline rápido y un agente
descripcion: Manda las preguntas simples a un RAG fijo y barato y las complejas a un agente con límites, con reglas primero, un clasificador pequeño después y escalado si falta evidencia.
estado: borrador
creado: 2026-12-23
nivel: intermedio
minutos: 45
tema: rag
stack: [Python, anthropic, pytest]
tags: [rag, router, enrutado, agentes, salida-estructurada]
relacionados: ["[[rag/agentico]]", "[[rag/consultas-y-routing]]", "[[patrones/04-enrutado]]", "[[glosario/busqueda-agentica]]", "[[recetas/clasificar-y-enrutar-tickets]]"]
---

## Problema

Un agente que busca varias veces responde mejor a las preguntas abiertas o de varios saltos, pero su latencia y su coste son altos y variables. Para una pregunta frecuente de un solo dato, un pipeline fijo es más barato, rápido y predecible ([[rag/agentico]]). Si mandas todo al agente, pagas de más en la mayoría de las preguntas; si mandas todo al pipeline, fallas en las difíciles.

El híbrido habitual es un router que manda lo simple a un pipeline rápido y lo complejo a un agente. Esta receta lo monta en tres capas, de menor a mayor coste, como recomienda [[rag/consultas-y-routing]]: reglas, un modelo pequeño con salida estructurada y, si el pipeline no encuentra evidencia, escalado al agente.

## Ingredientes

- Python 3.10 o superior, `pip install anthropic pytest`.
- Tu recuperador como `recuperar(consulta) -> list[dict]` con `id`, `texto` y `puntos`, en la misma escala que el umbral (por ejemplo, la puntuación de tu reranker entre 0 y 1).
- Para producción, una clave de la API de Claude. Las pruebas no la necesitan.

## Pasos

1. **Reglas primero.** Son gratis y deterministas. Un código como `TS-999` va a la búsqueda exacta del pipeline; «compara», «diferencias» o varias preguntas en una van al agente. Ajusta las palabras a lo que veas en tus trazas.
2. **Un modelo pequeño para lo dudoso.** `claude-haiku-5-5` elige la ruta de una lista cerrada con `output_config.format`. Solo se lee la salida si `stop_reason` es `end_turn`, y el valor se compara en minúsculas, porque en Claude 5.5 y anteriores un `enum` puede volver con otra capitalización ([solución de problemas de salidas estructuradas](https://platform.claude.com/docs/en/build-with-claude/structured-outputs/troubleshooting)). Si no hay una ruta válida, va al pipeline y queda registrado.
3. **El pipeline puede escalar.** Busca una vez, se queda con los fragmentos que superan el umbral y genera con una sola llamada. Si ningún fragmento llega, en vez de responder sin evidencia pasa la pregunta al agente.
4. **El agente con límites.** Un bucle con la herramienta `buscar`, un máximo de pasos y el recuento de tokens en la traza ([[roadmap/40-primer-agente/03-condiciones-de-parada]]).
5. **Registra la ruta en cada traza.** Una ruta equivocada cuesta más que no enrutar: guarda quién decidió (reglas, modelo o por defecto), si hubo escalado, los pasos y los tokens, y revisa los errores.

```python title="router.py"
"""Router: lo simple a un pipeline fijo y barato; lo complejo, a un agente con límites."""
import json
import re
from typing import Callable

import anthropic

MODELO_ROUTER = "claude-haiku-5-5"   # clasificar es barato
MODELO = "claude-sonnet-5-6"         # responder

CODIGO = re.compile(r"\b[A-Z]{2,}-\d+\b")                      # TS-999, E-4012, PED-1001
COMPLEJA = re.compile(r"\b(compara|diferencias?|por qué|evolución|todas? las|cada uno)\b", re.I)

PROMPT_ROUTER = """Clasifica la pregunta para un asistente con documentación interna.
"pipeline": se responde con uno o dos fragmentos de un documento (un dato, un plazo, un paso).
"agente": necesita varias búsquedas, comparar fuentes o combinar varios documentos.
<pregunta>{pregunta}</pregunta>"""
ESQUEMA = {"type": "object", "properties": {"ruta": {"type": "string", "enum": ["pipeline", "agente"]}},
           "required": ["ruta"], "additionalProperties": False}
BUSCAR = {"name": "buscar", "description": "Busca en la documentación interna. Devuelve fragmentos con id.",
          "input_schema": {"type": "object", "properties": {"consulta": {"type": "string"}},
                           "required": ["consulta"], "additionalProperties": False}}


def por_reglas(pregunta: str) -> str | None:
    if CODIGO.search(pregunta):
        return "pipeline"                        # un código va a la búsqueda exacta
    if COMPLEJA.search(pregunta) or pregunta.count("?") > 1:
        return "agente"
    return None


def por_modelo(client, pregunta: str) -> str | None:
    r = client.messages.create(model=MODELO_ROUTER, max_tokens=50,
                               messages=[{"role": "user", "content": PROMPT_ROUTER.format(pregunta=pregunta)}],
                               output_config={"format": {"type": "json_schema", "schema": ESQUEMA}})
    if r.stop_reason != "end_turn":
        return None
    ruta = json.loads("".join(b.text for b in r.content if b.type == "text"))["ruta"].lower()
    return ruta if ruta in ("pipeline", "agente") else None


def pipeline(client, pregunta: str, recuperar: Callable[[str], list[dict]], umbral: float) -> str | None:
    """Una búsqueda y una llamada. None si la evidencia no llega al umbral: entonces se escala."""
    fragmentos = [f for f in recuperar(pregunta) if f["puntos"] >= umbral]
    if not fragmentos:
        return None
    contexto = "\n".join(f'<fragmento id="{f["id"]}">{f["texto"]}</fragmento>' for f in fragmentos)
    r = client.messages.create(model=MODELO, max_tokens=800, messages=[{"role": "user", "content":
        f"{contexto}\n\nResponde solo con los fragmentos y cita sus id.\n<pregunta>{pregunta}</pregunta>"}])
    return "".join(b.text for b in r.content if b.type == "text")


def agente(client, pregunta: str, recuperar, max_pasos: int, traza: dict) -> str:
    mensajes = [{"role": "user", "content": pregunta}]
    for paso in range(max_pasos):
        r = client.messages.create(model=MODELO, max_tokens=1500, tools=[BUSCAR], messages=mensajes)
        traza["tokens"] += r.usage.input_tokens + r.usage.output_tokens
        mensajes.append({"role": "assistant", "content": r.content})
        if r.stop_reason != "tool_use":
            traza["pasos"] = paso + 1
            return "".join(b.text for b in r.content if b.type == "text")
        mensajes.append({"role": "user", "content": [
            {"type": "tool_result", "tool_use_id": b.id, "content": json.dumps(recuperar(b.input["consulta"]))}
            for b in r.content if b.type == "tool_use"]})
    traza["pasos"] = max_pasos
    return "No he podido cerrar la respuesta dentro del límite de pasos."


def responder(client, pregunta: str, recuperar, umbral: float = 0.5, max_pasos: int = 6) -> tuple[str, dict]:
    traza = {"pregunta": pregunta, "ruta": None, "decidio": None, "escalado": False, "pasos": 0, "tokens": 0}
    ruta = por_reglas(pregunta)
    traza["decidio"] = "reglas" if ruta else "modelo"
    if ruta is None:
        ruta = por_modelo(client, pregunta)
        if ruta is None:                          # sin clasificación válida: la ruta barata, y se registra
            ruta, traza["decidio"] = "pipeline", "por defecto"
    traza["ruta"] = ruta
    if ruta == "pipeline":
        texto = pipeline(client, pregunta, recuperar, umbral)
        if texto is not None:
            return texto, traza
        traza["escalado"] = True                  # la evidencia no bastó: pasa al agente
    return agente(client, pregunta, recuperar, max_pasos, traza), traza
```

6. **Prueba cada camino con un modelo simulado.** El transporte falso devuelve las respuestas que escribes, en orden, y el SDK real serializa cada petición ([[recetas/probar-agentes-sin-api]]):

```python title="test_router.py"
import json

import anthropic
import httpx2

from router import MODELO, MODELO_ROUTER, responder

DOCS = {
    "TS-999": {"id": "kb-12", "texto": "El error TS-999 indica un token caducado.", "puntos": 0.9},
    "vacaciones": {"id": "rrhh-1", "texto": "Tienes 23 días hábiles de vacaciones.", "puntos": 0.8},
}


def recuperar(consulta: str) -> list[dict]:
    return [d for clave, d in DOCS.items() if clave.lower() in consulta.lower()]


def texto(t):
    return {"stop_reason": "end_turn", "content": [{"type": "text", "text": t}]}


def buscar(consulta, id_):
    return {"stop_reason": "tool_use",
            "content": [{"type": "tool_use", "id": id_, "name": "buscar", "input": {"consulta": consulta}}]}


def cliente_simulado(respuestas, peticiones):
    def responder_http(request):
        cuerpo = json.loads(request.content)
        peticiones.append(cuerpo)
        r = respuestas[len(peticiones) - 1]
        return httpx2.Response(200, json={
            "id": f"msg_{len(peticiones)}", "type": "message", "role": "assistant", "model": cuerpo["model"],
            "content": r["content"], "stop_reason": r["stop_reason"], "stop_sequence": None,
            "usage": {"input_tokens": 300, "output_tokens": 40}})
    return anthropic.Anthropic(api_key="test", max_retries=0,
                               http_client=httpx2.Client(transport=httpx2.MockTransport(responder_http)))


def test_un_codigo_va_al_pipeline_sin_clasificar():
    p = []
    r, traza = responder(cliente_simulado([texto("Token caducado [kb-12].")], p), "¿Qué es el error TS-999?", recuperar)
    assert (traza["ruta"], traza["decidio"], traza["escalado"]) == ("pipeline", "reglas", False)
    assert len(p) == 1 and p[0]["model"] == MODELO and "tools" not in p[0]


def test_comparar_va_al_agente_sin_clasificar():
    p = []
    r, traza = responder(cliente_simulado([buscar("vacaciones 2025", "t1"), buscar("vacaciones 2026", "t2"),
                                           texto("Comparación con [rrhh-1].")], p),
                         "Compara las vacaciones de 2025 y 2026", recuperar)
    assert traza["ruta"] == "agente" and traza["decidio"] == "reglas" and traza["pasos"] == 3
    assert all(x["model"] == MODELO for x in p)


def test_lo_dudoso_lo_clasifica_un_modelo_pequeno():
    p = []
    clasif = {"stop_reason": "end_turn", "content": [{"type": "text", "text": '{"ruta": "pipeline"}'}]}
    r, traza = responder(cliente_simulado([clasif, texto("23 días [rrhh-1].")], p),
                         "¿Cuántos días de vacaciones tengo?", recuperar)
    assert p[0]["model"] == MODELO_ROUTER and p[0]["output_config"]["format"]["type"] == "json_schema"
    assert traza["ruta"] == "pipeline" and traza["decidio"] == "modelo" and r == "23 días [rrhh-1]."


def test_si_el_clasificador_falla_va_al_pipeline_y_queda_registrado():
    fallo = {"stop_reason": "schema_enforcement_failed", "content": []}
    r, traza = responder(cliente_simulado([fallo, texto("23 días [rrhh-1].")], []),
                         "¿Cuántos días de vacaciones tengo?", recuperar)
    assert traza["ruta"] == "pipeline" and traza["decidio"] == "por defecto"


def test_sin_evidencia_el_pipeline_escala_al_agente():
    clasif = {"stop_reason": "end_turn", "content": [{"type": "text", "text": '{"ruta": "Pipeline"}'}]}
    r, traza = responder(cliente_simulado([clasif, texto("No aparece en la documentación.")], []),
                         "¿Cuál es la política de teletrabajo?", recuperar)
    assert traza["ruta"] == "pipeline" and traza["escalado"] is True and traza["pasos"] == 1


def test_el_agente_para_en_el_limite():
    bucle = [buscar(f"vacaciones {i}", f"t{i}") for i in range(10)]
    r, traza = responder(cliente_simulado(bucle, []), "Compara todas las políticas de vacaciones", recuperar,
                         max_pasos=4)
    assert traza["pasos"] == 4 and "límite" in r and traza["tokens"] == 4 * 340
```

## Cómo comprobar que funciona

Ejecutado el 23 de diciembre de 2026 sin `ANTHROPIC_API_KEY` en el entorno, con Python 3.12, anthropic 2.25.0, httpx2 2.18.1 y pytest 9.2.0:

```text
$ env -u ANTHROPIC_API_KEY python -m pytest -v
test_router.py::test_un_codigo_va_al_pipeline_sin_clasificar PASSED      [ 16%]
test_router.py::test_comparar_va_al_agente_sin_clasificar PASSED         [ 33%]
test_router.py::test_lo_dudoso_lo_clasifica_un_modelo_pequeno PASSED     [ 50%]
test_router.py::test_si_el_clasificador_falla_va_al_pipeline_y_queda_registrado PASSED [ 66%]
test_router.py::test_sin_evidencia_el_pipeline_escala_al_agente PASSED   [ 83%]
test_router.py::test_el_agente_para_en_el_limite PASSED                  [100%]

============================== 6 passed in 3.10s ===============================
```

Lo que se ejecutó: las reglas, la lectura de la salida estructurada, el escalado, el bucle del agente con su límite y las peticiones que construye el SDK. Lo que no: ninguna llamada a un modelo real. Si el clasificador acierta con tus preguntas se mide aparte: etiqueta a mano un centenar de preguntas reales con su ruta correcta y compara, con el método de [[recetas/validar-un-modelo-juez]].

## Variaciones

- **Router semántico.** Entre las reglas y el modelo cabe una capa más: comparar el *embedding* de la pregunta con ejemplos de cada ruta, como hace la librería [semantic-router](https://github.com/aurelio-labs/semantic-router).
- **Más de dos rutas.** Añade «sin recuperar» para saludos y preguntas sobre el propio asistente, o una ruta por fuente (políticas, base de datos, web). Es la idea de Adaptive-RAG, que elige entre no recuperar, un paso o varios ([[glosario/rag-adaptativo]]).
- **Escalar por suficiencia.** En vez de un umbral de puntuación, usa un juez que decida si lo recuperado basta ([[recetas/juez-de-contexto-suficiente]]).
- **Clasificar tickets.** El mismo mecanismo de lista cerrada, aplicado a soporte: [[recetas/clasificar-y-enrutar-tickets]].

## Errores típicos

- **Empezar por el modelo.** Las reglas resuelven los casos obvios sin coste ni latencia. Sube al clasificador solo con lo que las reglas no deciden.
- **Ruta por defecto cara.** Si el clasificador falla y la pregunta va al agente, un fallo del proveedor dispara tu coste. El pipeline con escalado es el camino seguro.
- **No registrar quién decidió.** Sin ese dato no sabes si los errores vienen de las reglas o del modelo.
- **Umbral sin calibrar.** El umbral del pipeline decide cuántas preguntas escalan. Ajústalo con tu conjunto de evaluación ([[rag/evaluacion]]).
- **Agente sin límite.** Un máximo de pasos y de tokens en cada ejecución; sin ellos, una pregunta mal planteada se convierte en una factura ([[glosario/presupuesto-de-tarea]]).
