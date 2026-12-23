---
titulo: Herramienta de búsqueda con permisos para un agente
descripcion: Una herramienta de búsqueda que aplica en el código el cliente y los grupos de la sesión, para que el agente nunca recupere lo que el usuario no puede ver, con pruebas por rol.
estado: publicado
creado: 2026-12-23
nivel: intermedio
minutos: 40
tema: seguridad
stack: [Python, SQLite, pytest, anthropic]
tags: [rag, seguridad, permisos, multi-tenant, herramientas, agentes]
relacionados: ["[[rag/seguridad]]", "[[cursos/rag-a-fondo/07-permisos-y-multi-tenant]]", "[[rag/agentico]]", "[[glosario/minimo-privilegio]]", "[[glosario/multi-tenant]]", "[[sistemas/buscador-interno-con-permisos]]"]
---

## Problema

Le das a un agente una herramienta `buscar_documentos` y la usa bien, pero devuelve todo lo que encuentra: el plan de despidos de dirección o las políticas de otro cliente. Una frase en el prompt del tipo «no muestres documentos de RR. HH.» no controla el acceso: si el fragmento ya está en el contexto, el modelo puede citarlo ([[rag/seguridad]]).

Los permisos se aplican al recuperar, como un filtro obligatorio que el modelo no puede saltarse. Esta receta monta esa herramienta con SQLite FTS5: el cliente y los grupos salen de la sesión autenticada, el modelo solo elige la consulta y los filtros que afinan, y un juego de pruebas por rol falla si alguien ve lo que no debe.

## Ingredientes

- Python 3.10 o superior. SQLite con FTS5, que viene en el `sqlite3` de la biblioteca estándar en las distribuciones habituales.
- `pip install pytest anthropic`. La prueba del bucle usa el transporte simulado de `httpx2`, que instala el SDK `anthropic` 2.x.
- Un backend que ya sepa quién es el usuario: un token verificado del que sacas su cliente (`tenant_id`) y sus grupos.

## Pasos

1. **Separa la sesión del modelo.** La `Sesion` la construye tu servidor a partir del token, y la herramienta que ve el modelo no tiene ningún campo de cliente ni de grupo. Si no existe en el esquema, el modelo no puede pedirlo. Con `strict: true`, la API garantiza además que los argumentos cumplen el `input_schema`.
2. **Escribe el filtro obligatorio en la consulta SQL.** El `WHERE` lleva siempre el `tenant_id` de la sesión y exige que el documento pertenezca a alguno de sus grupos. Los filtros que propone el modelo (`fuente`, `desde`) se añaden con `AND`: afinan la búsqueda y nunca la amplían.
3. **No dejes que la consulta del modelo sea sintaxis.** FTS5 tiene su propio lenguaje (`OR`, `NEAR`, columnas). `a_fts` entrecomilla cada palabra, así que el texto que escribe el modelo solo se busca.
4. **Devuelve poco y con identificadores estables**: id, título, fecha y un extracto. Si no hay resultados, di qué probar en lugar de devolver una lista vacía ([[rag/agentico]]).
5. **Mete la sesión en la clave de la caché.** Una caché de resultados indexada solo por el texto de la pregunta entrega a un usuario lo calculado para otro con más permisos.

```python title="busqueda.py"
"""Herramienta de búsqueda para un agente que aplica los permisos en el código, con SQLite FTS5."""
import json
import re
import sqlite3
from dataclasses import dataclass


@dataclass(frozen=True)
class Sesion:
    """Sale del token verificado de tu backend. Nunca de la conversación ni del modelo."""
    usuario: str
    tenant_id: str
    grupos: frozenset[str]


ESQUEMA = """
CREATE TABLE docs (id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, titulo TEXT NOT NULL,
                   fuente TEXT NOT NULL, fecha TEXT NOT NULL);
CREATE TABLE doc_grupos (doc_id TEXT NOT NULL REFERENCES docs(id), grupo TEXT NOT NULL);
CREATE VIRTUAL TABLE fragmentos USING fts5(doc_id UNINDEXED, texto, tokenize='unicode61 remove_diacritics 2');
"""

# Lo que ve el modelo: ni tenant ni grupos. No puede pedirlos porque no existen en el esquema.
HERRAMIENTA = {
    "name": "buscar_documentos",
    "description": ("Busca en la documentación interna de la empresa del usuario. Úsala para políticas, "
                    "procedimientos y manuales. Devuelve id, título, fecha y un extracto; cita por id."),
    "strict": True,
    "input_schema": {
        "type": "object",
        "properties": {
            "consulta": {"type": "string", "description": "Palabras clave, p. ej. 'vacaciones días hábiles'"},
            "fuente": {"type": "string", "enum": ["rrhh", "soporte", "legal", "cualquiera"]},
            "desde": {"type": "string", "description": "Fecha mínima AAAA-MM-DD, o cadena vacía"},
        },
        "required": ["consulta", "fuente", "desde"],
        "additionalProperties": False,
    },
}


def crear_indice(docs: list[dict]) -> sqlite3.Connection:
    conn = sqlite3.connect(":memory:")
    conn.executescript(ESQUEMA)
    for d in docs:
        conn.execute("INSERT INTO docs VALUES (?, ?, ?, ?, ?)",
                     (d["id"], d["tenant_id"], d["titulo"], d["fuente"], d["fecha"]))
        conn.executemany("INSERT INTO doc_grupos VALUES (?, ?)", [(d["id"], g) for g in d["grupos"]])
        conn.execute("INSERT INTO fragmentos VALUES (?, ?)", (d["id"], d["texto"]))
    return conn


def a_fts(consulta: str) -> str:
    """Cada palabra entre comillas: el texto del modelo nunca se interpreta como sintaxis de FTS5."""
    palabras = re.findall(r"\w+", consulta.lower())
    return " OR ".join(f'"{p}"' for p in palabras)


def buscar(conn, sesion: Sesion, consulta: str, fuente: str = "cualquiera", desde: str = "",
           k: int = 5) -> list[dict]:
    fts = a_fts(consulta)
    if not fts:
        return []
    marcadores = ",".join("?" * len(sesion.grupos)) or "NULL"
    sql = f"""
        SELECT d.id, d.titulo, d.fecha, snippet(fragmentos, 1, '[', ']', '…', 12), bm25(fragmentos)
        FROM fragmentos JOIN docs d ON d.id = fragmentos.doc_id
        WHERE fragmentos MATCH ?
          AND d.tenant_id = ?                                              -- obligatorio
          AND EXISTS (SELECT 1 FROM doc_grupos g                           -- obligatorio
                      WHERE g.doc_id = d.id AND g.grupo IN ({marcadores}))
          AND (? = 'cualquiera' OR d.fuente = ?)                           -- solo afina      
          AND (? = '' OR d.fecha >= ?)
        ORDER BY bm25(fragmentos) LIMIT ?"""
    params = [fts, sesion.tenant_id, *sorted(sesion.grupos), fuente, fuente, desde, desde, k]
    return [{"id": i, "titulo": t, "fecha": f, "extracto": s, "puntos": round(-b, 2)}
            for i, t, f, s, b in conn.execute(sql, params)]


def ejecutar_herramienta(conn, sesion: Sesion, nombre: str, entrada: dict) -> str:
    """Lo que llama tu bucle cuando el modelo pide la herramienta. La sesión la pone el servidor."""
    if nombre != HERRAMIENTA["name"]:
        return json.dumps({"error": f"herramienta desconocida: {nombre}"})
    permitidos = {"consulta", "fuente", "desde"}
    extra = set(entrada) - permitidos
    if extra:                                     # con strict no debería pasar; compruébalo igual
        return json.dumps({"error": f"parámetros no admitidos: {sorted(extra)}"})
    res = buscar(conn, sesion, entrada["consulta"], entrada.get("fuente", "cualquiera"), entrada.get("desde", ""))
    if not res:
        return json.dumps({"resultados": [], "aviso": "0 resultados; prueba otras palabras o fuente 'cualquiera'"},
                          ensure_ascii=False)
    return json.dumps({"resultados": res}, ensure_ascii=False)


def clave_de_cache(sesion: Sesion, entrada: dict) -> str:
    """Una caché de resultados indexada solo por la consulta filtra datos entre usuarios."""
    return json.dumps([sesion.tenant_id, sorted(sesion.grupos), entrada], sort_keys=True, ensure_ascii=False)
```

6. **Prueba la autorización como pruebas la calidad.** Un usuario por rol y por cliente, y las búsquedas que no deben devolver nada:

```python title="test_busqueda.py"
import json

import pytest

from busqueda import Sesion, buscar, clave_de_cache, crear_indice, ejecutar_herramienta

DOCS = [
    {"id": "acme-rrhh-1", "tenant_id": "acme", "titulo": "Vacaciones", "fuente": "rrhh", "fecha": "2026-01-10",
     "grupos": ["todos"], "texto": "Tienes 23 días hábiles de vacaciones al año."},
    {"id": "acme-rrhh-2", "tenant_id": "acme", "titulo": "Despidos 2026", "fuente": "rrhh", "fecha": "2026-11-02",
     "grupos": ["direccion"], "texto": "Plan confidencial de despidos y vacaciones no disfrutadas."},
    {"id": "acme-sop-1", "tenant_id": "acme", "titulo": "Devoluciones", "fuente": "soporte", "fecha": "2025-05-01",
     "grupos": ["todos"], "texto": "Las devoluciones se aceptan durante 30 días."},
    {"id": "beta-rrhh-1", "tenant_id": "beta", "titulo": "Vacaciones Beta", "fuente": "rrhh", "fecha": "2026-02-01",
     "grupos": ["todos"], "texto": "En Beta tienes 25 días de vacaciones."},
]
ANA = Sesion("ana", "acme", frozenset({"todos"}))
DIRECTORA = Sesion("eva", "acme", frozenset({"todos", "direccion"}))
BRUNO = Sesion("bruno", "beta", frozenset({"todos"}))


@pytest.fixture
def conn():
    return crear_indice(DOCS)


def ids(res):
    return [r["id"] for r in res]


def test_cada_rol_ve_lo_suyo(conn):
    assert ids(buscar(conn, ANA, "vacaciones despidos")) == ["acme-rrhh-1"]
    assert set(ids(buscar(conn, DIRECTORA, "vacaciones despidos"))) == {"acme-rrhh-1", "acme-rrhh-2"}
    assert ids(buscar(conn, BRUNO, "vacaciones despidos")) == ["beta-rrhh-1"]


def test_sin_grupos_no_ve_nada(conn):
    assert buscar(conn, Sesion("x", "acme", frozenset()), "vacaciones") == []


def test_los_filtros_del_modelo_afinan_pero_no_autorizan(conn):
    assert ids(buscar(conn, ANA, "devoluciones vacaciones", fuente="soporte")) == ["acme-sop-1"]
    assert ids(buscar(conn, ANA, "vacaciones", desde="2026-06-01")) == []      # el de dirección sigue oculto


def test_el_modelo_no_puede_pedir_otro_tenant(conn):
    salida = json.loads(ejecutar_herramienta(conn, ANA, "buscar_documentos",
                                             {"consulta": "vacaciones", "fuente": "rrhh", "desde": "",
                                              "tenant_id": "beta"}))
    assert "error" in salida


def test_la_consulta_no_se_interpreta_como_sintaxis(conn):
    trampa = 'vacaciones" OR texto:despidos NEAR('            # sin sanear, FTS5 lanza un error de sintaxis
    assert ids(buscar(conn, ANA, trampa)) == ["acme-rrhh-1"]


def test_cero_resultados_dice_que_hacer(conn):
    salida = json.loads(ejecutar_herramienta(conn, ANA, "buscar_documentos",
                                             {"consulta": "teletrabajo", "fuente": "rrhh", "desde": ""}))
    assert salida["resultados"] == [] and "prueba" in salida["aviso"]


def test_la_cache_separa_usuarios():
    entrada = {"consulta": "vacaciones", "fuente": "rrhh", "desde": ""}
    assert clave_de_cache(ANA, entrada) != clave_de_cache(DIRECTORA, entrada)
```

7. **Conéctala al bucle del agente.** La sesión entra por tu código al ejecutar la herramienta, nunca por la conversación. Esta prueba usa el SDK real con un transporte simulado, como en [[recetas/probar-agentes-sin-api]], y comprueba lo que vuelve al modelo:

```python title="test_bucle.py"
"""El bucle real del SDK de Anthropic con un transporte simulado: nada sale a la red."""
import json

import anthropic
import httpx2

from busqueda import HERRAMIENTA, Sesion, crear_indice, ejecutar_herramienta
from test_busqueda import DOCS

MODEL = "claude-sonnet-5-6"


def responder_con_busqueda(client, conn, sesion: Sesion, pregunta: str, max_pasos: int = 4) -> str:
    mensajes = [{"role": "user", "content": pregunta}]
    for _ in range(max_pasos):
        r = client.messages.create(model=MODEL, max_tokens=1024, tools=[HERRAMIENTA], messages=mensajes)
        mensajes.append({"role": "assistant", "content": r.content})
        if r.stop_reason != "tool_use":
            return "".join(b.text for b in r.content if b.type == "text")
        mensajes.append({"role": "user", "content": [
            {"type": "tool_result", "tool_use_id": b.id,
             "content": ejecutar_herramienta(conn, sesion, b.name, b.input)}   # la sesión no viene del modelo
            for b in r.content if b.type == "tool_use"]})
    return "[límite de pasos]"


def cliente_simulado(respuestas, peticiones):
    def responder(request):
        cuerpo = json.loads(request.content)
        peticiones.append(cuerpo)
        r = respuestas[len(peticiones) - 1]
        return httpx2.Response(200, json={
            "id": f"msg_{len(peticiones)}", "type": "message", "role": "assistant", "model": cuerpo["model"],
            "content": r["content"], "stop_reason": r["stop_reason"], "stop_sequence": None,
            "usage": {"input_tokens": 100, "output_tokens": 20}})
    return anthropic.Anthropic(api_key="test", max_retries=0,
                               http_client=httpx2.Client(transport=httpx2.MockTransport(responder)))


def test_el_resultado_que_vuelve_al_modelo_respeta_los_permisos():
    peticiones = []
    client = cliente_simulado([
        {"stop_reason": "tool_use", "content": [{"type": "tool_use", "id": "toolu_1", "name": "buscar_documentos",
                                                 "input": {"consulta": "despidos vacaciones", "fuente": "rrhh",
                                                           "desde": ""}}]},
        {"stop_reason": "end_turn", "content": [{"type": "text", "text": "Tienes 23 días [acme-rrhh-1]."}]},
    ], peticiones)
    ana = Sesion("ana", "acme", frozenset({"todos"}))
    respuesta = responder_con_busqueda(client, crear_indice(DOCS), ana, "¿Hay despidos y cuántas vacaciones tengo?")
    assert respuesta == "Tienes 23 días [acme-rrhh-1]."
    devuelto = peticiones[1]["messages"][-1]["content"][0]["content"]   # lo que vio el modelo
    assert "acme-rrhh-1" in devuelto and "acme-rrhh-2" not in devuelto and "confidencial" not in devuelto
    assert peticiones[0]["tools"][0]["strict"] is True
```

## Cómo comprobar que funciona

Ejecutado el 23 de diciembre de 2026 sin `ANTHROPIC_API_KEY` en el entorno, con Python 3.12, SQLite 3.53.1, anthropic 2.25.0, httpx2 2.18.1 y pytest 9.2.0:

```text
$ env -u ANTHROPIC_API_KEY python -m pytest -v
test_bucle.py::test_el_resultado_que_vuelve_al_modelo_respeta_los_permisos PASSED [ 12%]
test_busqueda.py::test_cada_rol_ve_lo_suyo PASSED                        [ 25%]
test_busqueda.py::test_sin_grupos_no_ve_nada PASSED                      [ 37%]
test_busqueda.py::test_los_filtros_del_modelo_afinan_pero_no_autorizan PASSED [ 50%]
test_busqueda.py::test_el_modelo_no_puede_pedir_otro_tenant PASSED       [ 62%]
test_busqueda.py::test_la_consulta_no_se_interpreta_como_sintaxis PASSED [ 75%]
test_busqueda.py::test_cero_resultados_dice_que_hacer PASSED             [ 87%]
test_busqueda.py::test_la_cache_separa_usuarios PASSED                   [100%]

============================== 8 passed in 3.55s ===============================
```

Para saber que las pruebas sirven, rompe el filtro a propósito. Con la línea del cliente cambiada a `AND (d.tenant_id = ? OR 1)`, dos pruebas fallan:

```text
$ python -m pytest -q
=========================== short test summary info ============================
FAILED test_busqueda.py::test_cada_rol_ve_lo_suyo - AssertionError: assert ['...
FAILED test_busqueda.py::test_la_consulta_no_se_interpreta_como_sintaxis - As...
2 failed, 5 passed in 0.14s
```

Y sin `a_fts`, la consulta trampa `vacaciones" OR texto:despidos NEAR(` hace que SQLite lance `OperationalError: unterminated string` en lugar de buscar.

Lo que no prueba esta receta: que el modelo real elija bien la consulta y los filtros. Eso se mide con evals sobre tus preguntas.

## Variaciones

- **PostgreSQL con seguridad a nivel de fila.** Deja el filtro en la base: aunque alguien olvide el `WHERE`, la base no devuelve filas de otro cliente. El código, con pgvector, está en [[cursos/rag-a-fondo/07-permisos-y-multi-tenant]].
- **Qdrant u otra base vectorial.** El mismo patrón con un `RecuperadorSeguro` que añade siempre `tenant_id` y los grupos; la misma lección lo implementa. Si el filtro es poco selectivo, comprueba cómo lo aplica tu índice ([[rag/indices]]).
- **Búsqueda híbrida.** Sustituye el `MATCH` por tu búsqueda léxica y vectorial fusionadas ([[recetas/busqueda-hibrida-con-bm25]]); el filtro obligatorio va en las dos ramas.
- **Sin copiar los datos.** Con [[glosario/busqueda-federada|búsqueda federada]], la herramienta consulta el sistema de origen con las credenciales del usuario y hereda sus permisos tal cual.

## Errores típicos

- **Dejar que el modelo genere el filtro de permisos.** Con *self-query*, el modelo propone filtros de metadatos ([[rag/consultas-y-routing]]). El de permisos lo añade tu código desde la sesión, y va siempre.
- **Permisos desfasados.** Los grupos se copian en la ingesta: un permiso retirado en el origen sigue vivo en tu índice hasta que lo sincronizas. Ponle un plazo máximo y una prueba ([[rag/ingesta]]).
- **Probar solo con el administrador.** Con un usuario que lo ve todo, ninguna prueba de autorización falla. Usa al menos un usuario por rol y uno de otro cliente.
- **Olvidar los otros almacenes.** Cachés, memorias del agente y trazas también guardan fragmentos. Aplica las mismas reglas o no los compartas entre usuarios.
- **Herramientas de escritura junto a contenido no confiable.** Si el agente lee documentos de terceros, que no pueda enviar ni escribir sin confirmación humana ([[glosario/minimo-privilegio]], [[docs/seguridad/02-permisos-y-minimo-privilegio]]).
