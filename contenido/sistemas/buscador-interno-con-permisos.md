---
titulo: Buscador interno con permisos
descripcion: "Un buscador de empresa sobre varias fuentes con permisos distintos: listas de acceso sincronizadas y revocables, búsqueda híbrida con reranker, caché por usuario, auditoría y cuándo federar."
estado: publicado
creado: 2026-12-23
tags: [sistemas, rag, seguridad, permisos, busqueda-federada]
orden: 12
complejidad: 3
tiempo: "4–6 días"
stack: [Python, SQLite FTS5, base vectorial, reranker, MCP, pytest]
componentes: [Conectores, Sincronizador de permisos, Directorio de grupos, Índice híbrido con ACL, Fuentes federadas, Fusión y reranker, Caché por usuario, Registro de auditoría]
patrones: ["[[patrones/02-llamada-aumentada]]", "[[patrones/05-paralelizacion]]"]
relacionados: ["[[rag/seguridad]]", "[[recetas/herramienta-de-busqueda-con-permisos]]", "[[cursos/rag-a-fondo/07-permisos-y-multi-tenant]]", "[[glosario/busqueda-federada]]", "[[sistemas/rag-con-citas]]"]
---

## Qué problema resuelve

En una empresa, la respuesta a «¿qué pasa con mis vacaciones si cambio de equipo?» está repartida entre la wiki de RR. HH., una carpeta de Drive, una página de Confluence y un ticket antiguo. Cada sistema tiene su buscador y sus permisos, y la gente acaba preguntando en el chat. Un buscador interno los junta en una sola caja, y es también la pieza de recuperación sobre la que montas un asistente o un agente de empresa.

Lo difícil son los permisos. Cada fuente decide quién ve qué con sus propias reglas: grupos de un directorio, usuarios sueltos, carpetas que heredan, espacios por equipo. El buscador tiene que devolver a cada persona lo que podría abrir en el origen, ni más ni menos, y seguir haciéndolo cuando esos permisos cambian. Un resultado de más es una fuga de datos; uno de menos, una respuesta incompleta que nadie detecta.

El principio ya está en [[rag/seguridad]]: los permisos se aplican al recuperar, como filtro obligatorio, y nunca en el prompt. La receta [[recetas/herramienta-de-busqueda-con-permisos]] lo aplica a una fuente. Este sistema cubre lo que aparece cuando hay varias: cómo copias y revocas permisos que vienen de sitios distintos, qué fuentes indexas y cuáles consultas en el origen, cómo cacheas sin mezclar usuarios y qué registras para poder responder, después de un incidente, quién vio qué.

## Arquitectura

```mermaid
flowchart LR
  subgraph Ingesta
    O[Fuentes indexadas] --> C[Conectores]
    C --> X[(Índice híbrido con ACL)]
    O -. cambios de permisos .-> SP[Sincronizador de permisos]
    SP --> X
  end
  U[Usuario] --> S[Sesión]
  D[(Directorio de grupos)] --> S
  S --> B[Búsqueda con filtro obligatorio]
  X --> B
  S --> F[Fuentes federadas vía MCP]
  B --> R[RRF]
  F --> R
  R --> RR[Reranker]
  RR --> E[Resultados, asistente o agente]
  B -. solo lo indexado .-> CA[(Caché por usuario)]
  RR -. cada búsqueda .-> AU[(Auditoría)]
```

Dos caminos llegan a la misma fusión. Las fuentes **indexadas** se copian a tu índice con su lista de acceso (ACL), y un sincronizador la mantiene al día. Las **federadas** no se copian: se consultan en el momento, con la identidad del usuario, y aplican sus propios permisos. En los dos casos, quién es el usuario y a qué grupos pertenece sale de la sesión y del directorio, nunca del modelo.

## Componentes

| Componente | Responsabilidad | Implementación típica |
|---|---|---|
| Conectores | Traer contenido, metadatos y ACL de cada fuente indexada; detectar altas, cambios y bajas | Cargadores de un framework o una plataforma de ingesta ([[rag/ingesta]]), con reindexado por *hash* ([[recetas/reindexado-incremental]]) |
| Sincronizador de permisos | Aplicar los cambios de ACL del origen sin reindexar el texto, dentro de un plazo máximo | Eventos de cambio del origen, si los ofrece, más una reconciliación completa periódica |
| Directorio de grupos | Resolver los grupos del usuario, también los heredados, en cada sesión | El proveedor de identidad de la empresa, con una caché de vida corta |
| Índice híbrido con ACL | Búsqueda léxica y vectorial con el filtro obligatorio dentro de la consulta | BM25 o SQLite FTS5 más una base vectorial con filtros ([[recetas/busqueda-hibrida-con-qdrant]]); con Postgres, seguridad a nivel de fila |
| Fuentes federadas | Buscar en sistemas que no copias, con las credenciales del usuario | Un [[glosario/servidor-mcp\|servidor MCP]] o la API de búsqueda de cada sistema |
| Fusión y reranker | Unir listas con puntuaciones incomparables y ordenarlas en una sola escala | [[glosario/rrf\|RRF]] y un [[glosario/reranking\|reranker]] sobre candidatos ya filtrados ([[rag/reranking-y-contexto]]) |
| Caché por usuario | Reutilizar resultados sin servir a nadie lo calculado para otro | Clave con cliente, principales y versión de permisos; solo para lo indexado |
| Registro de auditoría | Guardar quién buscó qué y qué se le devolvió, con la versión de permisos | Tabla de solo inserción o tu sistema de trazas, con retención definida ([[rag/produccion]]) |

## Flujo paso a paso

1. **Ingesta, asíncrona.** Cada conector trae documentos con sus [[glosario/metadatos|metadatos]] y su ACL tal como la expresa el origen, con principales (usuarios y grupos) sin expandir a listas de personas. Un documento sin ACL conocida entra en el índice, pero no lo ve nadie hasta que la tenga.
2. **Sincronización de permisos, aparte.** Cuando cambia una ACL en el origen, el sincronizador reescribe solo los metadatos de ese documento y sube la versión de permisos. El texto y los vectores no se tocan.
3. **Sesión.** Tu backend verifica el token, saca el cliente y el usuario, y pide al directorio sus grupos, incluidos los que hereda porque un grupo está dentro de otro.
4. **Búsqueda en el índice.** La consulta va a la rama léxica y a la vectorial, y las dos llevan el mismo filtro obligatorio: el cliente de la sesión y al menos un principal en común con la ACL del documento. Los filtros de fuente y fecha que pide el usuario o el modelo se suman con `AND`: afinan y nunca amplían.
5. **Búsqueda federada, en paralelo.** Cada fuente no indexada recibe la consulta con la identidad del usuario y devuelve solo lo que él puede ver allí. Los filtros de fuente y fecha también le llegan.
6. **Fusión.** RRF une las listas por posición, porque las puntuaciones de BM25, de la búsqueda vectorial y de cada buscador externo no se pueden comparar entre sí.
7. **Reranking.** El reranker lee la consulta con cada candidato y los ordena en una sola escala. Solo ve candidatos que el usuario ya puede ver.
8. **Caché y auditoría.** Lo indexado se guarda en caché con la clave del usuario; lo federado, no. Cada búsqueda deja un registro con el usuario, la consulta, los ids devueltos y la versión de permisos.
9. **Entrega.** Una lista de resultados con enlace al original, o el contexto para un asistente que responde con citas ([[sistemas/rag-con-citas]]) o para un agente que usa el buscador como herramienta ([[rag/agentico]]).

## Decisiones de diseño

**Indexar o federar, fuente a fuente.** La decisión se toma fuente a fuente. Qué es la [[glosario/busqueda-federada|búsqueda federada]] y por qué hereda los permisos está en su ficha; para decidir, compara:

| | Indexar | Federar |
|---|---|---|
| Permisos | Una copia de los del origen, con el retraso de la sincronización | Los del origen en el momento de la consulta |
| Calidad de la búsqueda | La controlas: híbrida, reranker, evals propias | La del buscador de cada sistema; solo reordenas lo que te devuelve |
| Latencia | Una consulta a tu índice | La de la fuente más lenta, si consultas en paralelo |
| Coste | Ingesta, almacenamiento y sincronización continua | Llamadas a cada API en cada consulta, con sus límites de uso |
| Si el origen cae | Sigues respondiendo con lo indexado | Esa fuente no aparece en los resultados |
| Encaja con | Corpus muy consultado; fuentes con un buscador pobre | Permisos finos que cambian a menudo; fuentes poco consultadas o que no puedes copiar por contrato o normativa |

Lo habitual es mezclar, como ya apunta [[rag/ingesta]]: la wiki y la documentación, indexadas; el correo y los tickets, federados.

**Principales en el índice, grupos en la sesión.** Guarda en cada documento la ACL del origen (`grupo:direccion`, `usuario:ana`) y resuelve los grupos del usuario al consultar. Si expandes los grupos a listas de personas en la ingesta, cada alta o baja en un grupo obliga a reescribir todos sus documentos; así, solo cambia la sesión. El precio es una consulta al directorio por sesión, y la sesión hereda su plazo: si los grupos viajan dentro del token, quien sale de un grupo conserva el acceso hasta que el token caduca. Ese plazo forma parte de tu ventana de exposición.

**Cerrado por defecto.** Un documento sin ACL, o con una ACL que el conector no sabe traducir, no lo ve nadie. Lo mismo con una fuente cuya sincronización de permisos lleva más retraso del que admites: sácala de los resultados y avisa, en lugar de servir permisos viejos. Ojo con los permisos que no son de grupo, como un enlace compartido con toda la organización: decide cómo los traduces (por ejemplo, a un principal especial) y déjalo escrito.

**Revocar sin reindexar.** Un cambio de permisos no cambia el texto. Si tu *pipeline* trata la ACL como parte del documento, cada revocación paga troceado y *embeddings* otra vez, y la ventana de exposición crece con la cola de ingesta. Separa los dos caminos: el contenido se reindexa cuando cambia su *hash*; los permisos se actualizan como metadatos, con su propio plazo máximo y su propia alerta. En una base vectorial, eso es reescribir el *payload* del documento, sin tocar el vector.

**Eventos y reconciliación.** Si el origen avisa de los cambios, úsalo para que la revocación llegue antes. Los eventos se pierden, así que añade una reconciliación completa periódica que compare tu ACL con la del origen. El plazo máximo de exposición que puedes garantizar lo marca el intervalo de esa reconciliación; los eventos solo lo acortan cuando llegan.

**La caché, con la versión de permisos.** La clave lleva el cliente, los principales de la sesión y una versión de permisos que sube con cada cambio de ACL, así que una revocación invalida lo guardado sin buscar qué entradas afecta. Si los permisos cambian tan a menudo que la caché casi nunca acierta, la alternativa es guardar sin versión y volver a comprobar la ACL de los ids al leer, con una consulta más por lectura. Lo federado no se cachea, o solo unos instantes: el origen puede revocar un acceso sin avisarte. La misma regla vale para una [[glosario/cache-semantica|caché semántica]] de respuestas: dos preguntas parecidas de usuarios con permisos distintos no comparten respuesta.

**RRF y después reranker.** Cada buscador externo puntúa a su manera. RRF las une sin calibrar nada (la fórmula y su k = 60 están en [[rag/recuperacion]]), pero da el mismo peso al primero de cada lista, aunque el primero de una fuente floja no tenga nada que ver con la pregunta. El reranker, que puntúa todos los candidatos contra la misma consulta, corrige eso. Con varias fuentes, el orden final depende más de él que con una sola.

**Federar por MCP, con la identidad del usuario.** Publica cada fuente como servidor MCP y la usará cualquier agente compatible. El servidor solo acepta tokens emitidos para él y no los reenvía tal cual a la API de abajo: el *token passthrough* lo prohíbe la especificación ([[docs/seguridad/04-mcp-y-skills-de-terceros]]). Para hablar con el origen, usa credenciales que representen a ese usuario. Si el servidor consulta con una cuenta de servicio que lo ve todo, la federación pierde su ventaja: los permisos del origen ya no se aplican a la persona y tendrías que filtrar tú, sin ACL.

**El modelo no toca el filtro.** Si un agente usa el buscador, la sesión la pone tu servidor y el esquema de la herramienta no tiene campos de cliente ni de grupo. El diseño de esa herramienta, con sus pruebas, está en [[recetas/herramienta-de-busqueda-con-permisos]].

## Código esencial

El núcleo cabe en un archivo: el filtro obligatorio con principales, los grupos anidados, la revocación que solo toca metadatos, la fusión con fuentes federadas, la caché con la versión de permisos y la auditoría. Usa SQLite FTS5 para que lo ejecutes sin servicios. La rama vectorial y el reranker necesitan un modelo y no están: la rama vectorial, con el mismo filtro, sería otra lista junto a `locales`, y el reranker iría justo después de `rrf`.

```python title="buscador.py"
"""Buscador interno: varias fuentes, permisos obligatorios, fusión RRF, caché por usuario y auditoría."""
import json
import re
import sqlite3
import time
from collections import defaultdict
from dataclasses import dataclass


@dataclass(frozen=True)
class Sesion:
    """Sale del token verificado de tu backend, con los grupos ya expandidos. Nunca del modelo."""
    usuario: str
    tenant: str
    grupos: frozenset[str]

    def principales(self) -> list[str]:
        return sorted({f"usuario:{self.usuario}", *(f"grupo:{g}" for g in self.grupos)})


def expandir_grupos(directorio: dict[str, set[str]], miembro: str) -> frozenset[str]:
    """Grupos directos y heredados (un grupo dentro de otro), leídos del directorio en cada sesión."""
    vistos, pendientes = set(), [miembro]
    while pendientes:
        for g in directorio.get(pendientes.pop(), set()):
            if g not in vistos:
                vistos.add(g)
                pendientes.append(g)
    return frozenset(vistos)


ESQUEMA = """
CREATE TABLE docs (id TEXT PRIMARY KEY, tenant TEXT NOT NULL, fuente TEXT NOT NULL,
                   titulo TEXT NOT NULL, fecha TEXT NOT NULL);
CREATE TABLE acl (doc_id TEXT NOT NULL REFERENCES docs(id), principal TEXT NOT NULL,
                  PRIMARY KEY (doc_id, principal));
CREATE TABLE estado (clave TEXT PRIMARY KEY, valor INTEGER NOT NULL);
INSERT INTO estado VALUES ('version_acl', 0);
CREATE VIRTUAL TABLE texto USING fts5(doc_id UNINDEXED, contenido, tokenize='unicode61 remove_diacritics 2');
"""


def crear_indice(docs: list[dict]) -> sqlite3.Connection:
    conn = sqlite3.connect(":memory:")
    conn.executescript(ESQUEMA)
    for d in docs:
        conn.execute("INSERT INTO docs VALUES (?, ?, ?, ?, ?)",
                     (d["id"], d["tenant"], d["fuente"], d["titulo"], d["fecha"]))
        conn.executemany("INSERT INTO acl VALUES (?, ?)", [(d["id"], p) for p in d["acl"]])
        conn.execute("INSERT INTO texto VALUES (?, ?)", (d["id"], d["texto"]))
    return conn


def sincronizar_acl(conn, doc_id: str, principales: list[str]) -> None:
    """Aplica la ACL que llega del origen. Solo toca metadatos: ni se re-trocea ni se re-embebe."""
    with conn:
        conn.execute("DELETE FROM acl WHERE doc_id = ?", (doc_id,))
        conn.executemany("INSERT INTO acl VALUES (?, ?)", [(doc_id, p) for p in principales])
        conn.execute("UPDATE estado SET valor = valor + 1 WHERE clave = 'version_acl'")


def version_acl(conn) -> int:
    return conn.execute("SELECT valor FROM estado WHERE clave = 'version_acl'").fetchone()[0]


def a_fts(consulta: str) -> str:
    """Cada palabra entre comillas: la consulta nunca se interpreta como sintaxis de FTS5."""
    return " OR ".join(f'"{p}"' for p in re.findall(r"\w+", consulta.lower()))


def buscar_indice(conn, s: Sesion, consulta: str, fuente: str = "", desde: str = "", k: int = 20) -> list[str]:
    fts = a_fts(consulta)
    if not fts:
        return []
    principales = s.principales()
    sql = f"""
        SELECT d.id FROM texto JOIN docs d ON d.id = texto.doc_id
        WHERE texto MATCH ?
          AND d.tenant = ?                                                   -- obligatorio
          AND EXISTS (SELECT 1 FROM acl a WHERE a.doc_id = d.id              -- obligatorio; sin ACL,
                      AND a.principal IN ({",".join("?" * len(principales))}))  -- no lo ve nadie
          AND (? = '' OR d.fuente = ?) AND (? = '' OR d.fecha >= ?)           -- solo afinan
        ORDER BY bm25(texto) LIMIT ?"""
    params = [fts, s.tenant, *principales, fuente, fuente, desde, desde, k]
    return [fila[0] for fila in conn.execute(sql, params)]


def rrf(listas: list[list[str]], k: int = 60) -> list[str]:
    """Reciprocal Rank Fusion: solo usa posiciones, así que mezcla fuentes con puntuaciones incomparables."""
    puntos: dict[str, float] = defaultdict(float)
    for lista in listas:
        for posicion, doc_id in enumerate(lista, start=1):
            puntos[doc_id] += 1 / (k + posicion)
    return sorted(puntos, key=lambda d: (-puntos[d], d))


def clave_de_cache(s: Sesion, version: int, consulta: str, filtros: dict) -> str:
    """Quién pregunta y qué versión de permisos había: una revocación invalida lo guardado."""
    return json.dumps([s.tenant, s.principales(), version, consulta, filtros], sort_keys=True, ensure_ascii=False)


def buscar(conn, s: Sesion, consulta: str, fuente: str = "", desde: str = "", federadas=(),
           cache: dict | None = None, auditoria: list | None = None, k: int = 10) -> list[str]:
    version = version_acl(conn)
    clave = clave_de_cache(s, version, consulta, {"fuente": fuente, "desde": desde})
    if cache is not None and clave in cache:
        locales = cache[clave]
    else:
        locales = buscar_indice(conn, s, consulta, fuente, desde)
        if cache is not None:
            cache[clave] = locales
    # Lo federado va con las credenciales del usuario, aplica los permisos del origen y no se cachea:
    # el origen puede revocar un acceso sin avisarte.
    remotas = [f.buscar(s, consulta, desde) for f in federadas if fuente in ("", f.nombre)]
    ids = rrf([locales, *remotas])[:k]
    if auditoria is not None:
        auditoria.append({"usuario": s.usuario, "tenant": s.tenant, "consulta": consulta,
                          "devueltos": ids, "version_acl": version, "cuando": time.time()})
    return ids
```

`a_fts` entrecomilla cada palabra para que la consulta nunca se interprete como sintaxis de FTS5, igual que en la receta. Las pruebas usan un directorio con un grupo dentro de otro y una fuente federada **simulada**, que hace de servidor MCP: filtra con sus propios permisos, como haría el origen, sin conectarse a ningún sistema real.

```python title="test_buscador.py"
import pytest

from buscador import Sesion, buscar, buscar_indice, clave_de_cache, crear_indice, expandir_grupos, rrf, \
    sincronizar_acl, version_acl

DOCS = [
    {"id": "wiki-vacaciones", "tenant": "acme", "fuente": "wiki", "titulo": "Vacaciones", "fecha": "2026-01-10",
     "acl": ["grupo:todos"], "texto": "Política de vacaciones: 23 días hábiles al año."},
    {"id": "drive-reestructuracion", "tenant": "acme", "fuente": "drive", "titulo": "Reestructuración",
     "fecha": "2026-11-02", "acl": ["grupo:direccion"],
     "texto": "Plan confidencial de reestructuración y vacaciones pendientes."},
    {"id": "wiki-guardias", "tenant": "acme", "fuente": "wiki", "titulo": "Guardias", "fecha": "2026-09-15",
     "acl": ["grupo:ingenieria"], "texto": "Las vacaciones del equipo de guardia se avisan con un mes."},
    {"id": "drive-sin-acl", "tenant": "acme", "fuente": "drive", "titulo": "Borrador", "fecha": "2026-12-01",
     "acl": [], "texto": "Borrador de vacaciones sin permisos conocidos."},
    {"id": "beta-vacaciones", "tenant": "beta", "fuente": "wiki", "titulo": "Vacaciones Beta", "fecha": "2026-02-01",
     "acl": ["grupo:todos"], "texto": "En Beta tienes 25 días de vacaciones."},
]
# Miembro -> grupos de los que es miembro directo. «backend» está dentro de «ingenieria».
DIRECTORIO = {"ana": {"todos", "backend"}, "backend": {"ingenieria"}, "eva": {"todos", "direccion"},
              "luis": {"todos"}, "bruno": {"todos"}}


def sesion(usuario: str, tenant: str = "acme") -> Sesion:
    return Sesion(usuario, tenant, expandir_grupos(DIRECTORIO, usuario))


class FuenteSimulada:
    """Hace de servidor MCP o API de búsqueda de otra herramienta: filtra con sus propios permisos."""
    def __init__(self, nombre: str, docs: dict[str, tuple[str, str, set[str]]]):
        self.nombre, self.docs = nombre, docs

    def buscar(self, s: Sesion, consulta: str, desde: str = "") -> list[str]:
        palabras = set(consulta.lower().split())
        return [i for i, (texto, fecha, acl) in self.docs.items()
                if acl & set(s.principales()) and fecha >= desde and palabras & set(texto.lower().split())]


@pytest.fixture
def conn():
    return crear_indice(DOCS)


def test_grupos_anidados():
    assert expandir_grupos(DIRECTORIO, "ana") == {"todos", "backend", "ingenieria"}


def test_cada_usuario_ve_lo_suyo(conn):
    assert set(buscar_indice(conn, sesion("ana"), "vacaciones")) == {"wiki-vacaciones", "wiki-guardias"}
    assert set(buscar_indice(conn, sesion("eva"), "vacaciones")) == {"wiki-vacaciones", "drive-reestructuracion"}
    assert buscar_indice(conn, sesion("luis"), "vacaciones") == ["wiki-vacaciones"]
    assert buscar_indice(conn, sesion("bruno", "beta"), "vacaciones") == ["beta-vacaciones"]


def test_sin_acl_no_lo_ve_nadie(conn):
    for u in DIRECTORIO:
        assert "drive-sin-acl" not in buscar_indice(conn, sesion(u), "borrador vacaciones")


def test_los_filtros_afinan_pero_no_autorizan(conn):
    assert buscar_indice(conn, sesion("ana"), "vacaciones", fuente="drive") == []
    assert buscar_indice(conn, sesion("eva"), "vacaciones", fuente="drive") == ["drive-reestructuracion"]
    assert buscar_indice(conn, sesion("ana"), "vacaciones", desde="2026-06-01") == ["wiki-guardias"]


def test_la_consulta_no_se_interpreta_como_sintaxis(conn):
    assert buscar_indice(conn, sesion("luis"), 'vacaciones" OR contenido:confidencial NEAR(') == ["wiki-vacaciones"]


def test_revocar_surte_efecto_sin_reindexar_el_texto(conn):
    antes = version_acl(conn)
    sincronizar_acl(conn, "drive-reestructuracion", ["grupo:comite"])      # el origen quita a «direccion»
    assert "drive-reestructuracion" not in buscar_indice(conn, sesion("eva"), "vacaciones")
    assert version_acl(conn) == antes + 1


def test_la_cache_separa_usuarios_y_caduca_al_revocar(conn):
    cache = {}
    assert clave_de_cache(sesion("ana"), 0, "vacaciones", {}) != clave_de_cache(sesion("eva"), 0, "vacaciones", {})
    assert "drive-reestructuracion" in buscar(conn, sesion("eva"), "vacaciones", cache=cache)
    sincronizar_acl(conn, "drive-reestructuracion", ["grupo:comite"])
    assert "drive-reestructuracion" not in buscar(conn, sesion("eva"), "vacaciones", cache=cache)


def test_rrf():
    assert rrf([["a", "b"], ["b", "c"]]) == ["b", "a", "c"]


def test_fusion_con_fuente_federada(conn):
    confluence = FuenteSimulada("confluence", {
        "conf-42": ("calendario de vacaciones de ingeniería", "2026-03-01", {"grupo:ingenieria"}),
        "conf-43": ("vacaciones del comité de dirección", "2026-03-01", {"grupo:direccion"})})
    assert set(buscar(conn, sesion("ana"), "vacaciones", federadas=[confluence])) == \
        {"wiki-vacaciones", "wiki-guardias", "conf-42"}
    assert "conf-42" not in buscar(conn, sesion("ana"), "vacaciones", fuente="wiki", federadas=[confluence])
    assert buscar(conn, sesion("ana"), "vacaciones", desde="2026-06-01", federadas=[confluence]) == ["wiki-guardias"]


def test_lo_federado_no_se_sirve_de_la_cache(conn):
    cache = {}
    confluence = FuenteSimulada("confluence", {
        "conf-42": ("calendario de vacaciones de ingeniería", "2026-03-01", {"grupo:ingenieria"})})
    assert "conf-42" in buscar(conn, sesion("ana"), "vacaciones", federadas=[confluence], cache=cache)
    confluence.docs["conf-42"] = ("calendario de vacaciones de ingeniería", "2026-03-01", {"grupo:sre"})
    assert "conf-42" not in buscar(conn, sesion("ana"), "vacaciones", federadas=[confluence], cache=cache)


def test_la_auditoria_guarda_lo_devuelto_y_la_version(conn):
    registro = []
    ids = buscar(conn, sesion("luis"), "vacaciones", auditoria=registro)
    assert registro[-1]["usuario"] == "luis" and registro[-1]["devueltos"] == ids
    assert registro[-1]["version_acl"] == version_acl(conn)
```

Ejecutado el 23 de diciembre de 2026 con uv, Python 3.12.13, SQLite 3.53.1 y pytest 9.2.0:

```text
$ uv run --python 3.12 --with pytest python -m pytest -v -p no:cacheprovider
test_buscador.py::test_grupos_anidados PASSED                            [  9%]
test_buscador.py::test_cada_usuario_ve_lo_suyo PASSED                    [ 18%]
test_buscador.py::test_sin_acl_no_lo_ve_nadie PASSED                     [ 27%]
test_buscador.py::test_los_filtros_afinan_pero_no_autorizan PASSED       [ 36%]
test_buscador.py::test_la_consulta_no_se_interpreta_como_sintaxis PASSED [ 45%]
test_buscador.py::test_revocar_surte_efecto_sin_reindexar_el_texto PASSED [ 54%]
test_buscador.py::test_la_cache_separa_usuarios_y_caduca_al_revocar PASSED [ 63%]
test_buscador.py::test_rrf PASSED                                        [ 72%]
test_buscador.py::test_fusion_con_fuente_federada PASSED                 [ 81%]
test_buscador.py::test_lo_federado_no_se_sirve_de_la_cache PASSED        [ 90%]
test_buscador.py::test_la_auditoria_guarda_lo_devuelto_y_la_version PASSED [100%]

============================== 11 passed in 0.09s ==============================
```

Para saber que las pruebas sirven, rompe cada salvaguarda por separado y comprueba que algo falla:

| Cambio en `buscador.py` | Resultado |
|---|---|
| El cliente deja de filtrar: `AND (d.tenant = ? OR 1)` | 3 failed, 8 passed |
| La ACL se ignora: `WHERE 1 OR a.doc_id = d.id` | 7 failed, 4 passed |
| La clave de caché sin la versión de permisos | 1 failed: `test_la_cache_separa_usuarios_y_caduca_al_revocar` |
| Se cachea la lista ya fusionada, con lo federado dentro | 1 failed: `test_lo_federado_no_se_sirve_de_la_cache` |

> [!aviso] Lo que este código no prueba
> Que tus conectores traduzcan bien la ACL de cada origen: herencia de carpetas, grupos anidados, enlaces compartidos. Eso se prueba contra el origen real, con la prueba de paridad de la sección siguiente.

## Cómo evaluarlo

- **Autorización antes que calidad.** Las pruebas de arriba, ampliadas a cada fuente y a cada tipo de permiso, en CI. Lo que demuestra que sirven es que fallen al romper el filtro.
- **Paridad con el origen.** Un usuario de prueba por rol en cada fuente. Para cada uno, compara lo que puede abrir en el origen con lo que le devuelve el buscador. Cualquier diferencia es un fallo: si sobra algo, es una fuga; si falta, una respuesta incompleta.
- **Ventana de revocación.** Un documento canario al que, de forma periódica, quitas y devuelves en el origen el acceso de un usuario de prueba. Mide cuánto tarda el buscador en dejar de devolvérselo y alerta si pasa del plazo máximo.
- **Calidad, con el usuario de cada pregunta.** Cada pregunta del [[plantillas/conjunto-de-evaluacion-rag|conjunto de evaluación]] lleva quién la hace. Si evalúas como administrador, el recall sale más alto de lo que verá nadie y no ves las preguntas cuya respuesta está en algo que ese usuario no puede abrir; para esas, lo correcto es «no lo encuentro». Métricas y método en [[rag/evaluacion]].
- **Por fuente.** Recall y tasa de cero resultados de cada fuente por separado, para saber si una federada arrastra la calidad del conjunto. La traza por etapa de [[rag/produccion]] te dice si el documento bueno llegó a los candidatos y quién lo bajó.

## Costes y riesgos

**Costes.** No hay precio universal: depende de tus proveedores y de tu volumen. Por consulta, como fórmula de variables:

```text
coste por consulta ≈ c_índice + n_candidatos × c_rerank + Σ c_api(cada fuente federada) + c_generación
```

`c_generación` solo existe si un modelo redacta la respuesta, y sus tokens dominan ([[rag/produccion]]). Además hay un coste fijo por fuente indexada: ingesta, almacenamiento y sincronización, que llama a las API del origen aunque nadie busque. La sincronización de permisos solo escribe metadatos, pero una reconciliación completa recorre toda la fuente y choca con sus límites de uso: planifícala fuera de horas.

**Riesgos.**

- **Lo mal compartido se vuelve encontrable.** El buscador no crea permisos, pero un documento compartido de más, que nadie encontraba, aparece en la primera búsqueda. Antes de abrirlo a toda la empresa, revisa con sus responsables los permisos de las fuentes más sensibles.
- **ACL mal traducidas.** Cada conector traduce reglas distintas y un error aquí no da ningún fallo visible. La prueba de paridad es tu defensa.
- **Contenido no fiable dentro.** Correos, tickets de clientes, páginas que puede editar cualquiera: un buscador de empresa lee mucho texto que no controlas. Si un agente lo usa y además puede enviar o escribir fuera, reúne la [[glosario/trifecta-letal|trifecta letal]]. Rompe una pata ([[docs/seguridad/03-patrones-contra-inyeccion]]) y pondera la autoridad de cada fuente frente al [[glosario/envenenamiento-de-corpus|envenenamiento]] ([[rag/seguridad]]).
- **Los otros almacenes.** Los vectores se pueden [[glosario/inversion-de-embeddings|invertir]], y cachés, auditoría y trazas guardan contenido o rastros de él. Aplica el mismo control de acceso, y recuerda que el derecho de supresión llega a todos ([[rag/produccion]]).
- **La auditoría también es un dato sensible.** Guarda consultas de personas con nombre. Decide la retención y quién la lee, y guarda también el historial de cambios de ACL: con él y la versión de cada búsqueda puedes reconstruir si alguien podía ver un documento en un momento dado.

## Variantes

- **Solo federado.** Pocas fuentes, todas con buen buscador y API: sin índice ni sincronización. Un servidor MCP por fuente, y la fusión y el reranker como únicas piezas propias.
- **Enrutar a las fuentes.** Un clasificador decide qué fuentes consultar según la pregunta, para no pagar la latencia de todas ([[patrones/04-enrutado]]).
- **Varios clientes.** Si ofreces el buscador a varias empresas, aísla clientes con un índice o una partición por cliente además del filtro ([[glosario/multi-tenant]]). Las tres opciones, con código para Qdrant y para Postgres con seguridad a nivel de fila, están en [[cursos/rag-a-fondo/07-permisos-y-multi-tenant]].
- **Como herramienta de un agente.** El agente decide cuándo buscar y con qué filtros que afinan; la sesión la pone tu servidor ([[recetas/herramienta-de-busqueda-con-permisos]]).
- **Con respuesta citada.** Encima del buscador, [[sistemas/rag-con-citas]] genera la respuesta y comprueba cada cita.

### Con open source

El índice híbrido con filtros, en [[herramientas/qdrant|Qdrant]] ([[recetas/busqueda-hibrida-con-qdrant]]) o en Postgres con [[herramientas/pgvector|pgvector]]. El *parsing* de las fuentes indexadas, con [[herramientas/docling|Docling]] o [[herramientas/unstructured|Unstructured]]. Los servidores de las fuentes federadas, con los [[herramientas/mcp-sdks|SDK de MCP]]. Un reranker local, con [[docs/modelos-abiertos/04-embeddings-y-rerankers]]. Las trazas, en [[herramientas/langfuse|Langfuse]]. La garantía de permisos sigue en tu código y en tus pruebas, uses lo que uses.

## Por dónde empezar

1. **Inventario de fuentes.** Para cada una: cómo expresa los permisos, si tiene API de búsqueda, si avisa de los cambios y cuánto se consulta. Con eso decides qué indexas y qué federas.
2. **Una fuente indexada y las pruebas por rol**, con el código de arriba, antes de tocar la calidad.
3. **El sincronizador de permisos**, con su plazo máximo, la reconciliación y el documento canario.
4. **Búsqueda híbrida y reranker**: [[recetas/busqueda-hibrida-con-bm25]], [[recetas/fusionar-rankings-con-rrf]] y [[rag/reranking-y-contexto]].
5. **Una fuente federada por MCP**, con la prueba de que no se sirve de la caché.
6. **Un conjunto de evaluación con el usuario de cada pregunta**, y la [[plantillas/checklist-de-rag]] antes de abrirlo a toda la empresa.
