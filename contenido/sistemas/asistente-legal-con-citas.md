---
titulo: Asistente legal con citas
descripcion: "Responde sobre normas con la redacción vigente en la fecha que importa: troceado por apartado con su ruta, citas literales con localizador, fidelidad comprobada, avisos de reformas y derogaciones, y abstención."
estado: publicado
creado: 2026-12-23
tags: [sistemas, rag, legal, citas, vigencia]
orden: 13
complejidad: 3
tiempo: "4–6 días"
stack: [Python, SQLite FTS5, API de datos abiertos del BOE, modelo NLI, pytest]
componentes: [Parser estructural, Troceador por apartado, Índice versionado, Búsqueda a la fecha, Generador con citas, Verificador de citas, Verificador de fidelidad, Avisos de vigencia]
patrones: ["[[patrones/02-llamada-aumentada]]", "[[patrones/03-encadenado]]"]
relacionados: ["[[rag/sectores]]", "[[biblioteca/alucinaciones-en-herramientas-juridicas]]", "[[recetas/verificar-fidelidad-con-nli]]", "[[rag/conocimiento]]", "[[sistemas/rag-con-citas]]"]
---

## Qué problema resuelve

Un despacho, una asesoría o un departamento de cumplimiento quiere preguntar a sus normas en lenguaje natural: «¿qué plazo hay para recurrir?», «¿qué decía este artículo cuando se firmó el contrato?». En este dominio los errores caros tienen nombre: citar una norma derogada, citar una redacción que no aplicaba en la fecha de los hechos o mezclar jurisdicciones. Y una cita real puede no decir lo que la respuesta afirma.

La evidencia publicada lo confirma. Stanford RegLab y HAI probaron tres herramientas jurídicas comerciales con RAG cuyos proveedores decían eliminar o evitar las [[glosario/alucinacion|alucinaciones]]: cada una alucinó entre el 17 % y el 33 % de las veces, y las respuestas precisas fueron el 65 % en la mejor y el 19 % en la peor ([[biblioteca/alucinaciones-en-herramientas-juridicas]]). El estudio cuenta como alucinación también la respuesta **mal fundamentada**: la que cita una fuente real que no dice eso o que no aplica, por ejemplo porque está derogada.

Este sistema parte de [[sistemas/rag-con-citas]], con sus citas literales comprobadas en código y su abstención, y añade lo que pide el derecho: la estructura de la norma dentro de cada fragmento, el tiempo como filtro duro y un localizador que dice qué redacción se cita. Encima, comprueba la [[glosario/fidelidad|fidelidad]] de cada frase. Las claves del sector están resumidas en [[rag/sectores]].

## Arquitectura

```mermaid
flowchart LR
  N[Normas y sus versiones] --> T[Parsing y troceado por apartado]
  T --> X[(Índice con vigencia)]
  P[Pregunta y fecha] --> B[Búsqueda a la fecha]
  X --> B
  B --> G[Generador con citas]
  G --> V{Citas y fidelidad}
  V -- respaldada --> R[Respuesta con localizador y avisos]
  V -- sin base --> A[Abstención]
```

Dos entradas cambian respecto a un RAG con citas: la pregunta llega con una fecha, y cada norma llega con todas las redacciones que ha tenido.

## Componentes

| Componente | Responsabilidad | Implementación típica |
|---|---|---|
| Parser estructural | Sacar títulos, capítulos, artículos, apartados, anexos y tablas sin perder la numeración | La fuente oficial con estructura (el XML del BOE) o un parser de maquetación para PDF ([[rag/ingesta]]) |
| Troceador por apartado | Un fragmento por apartado, con la ruta jerárquica en los metadatos y en el texto | Reglas sobre la estructura, como el código de abajo |
| Índice versionado | Cada redacción con su intervalo de vigencia y la norma que la introdujo; las derogaciones, aparte | Tabla de fragmentos con `desde` y `hasta`, más búsqueda léxica y vectorial |
| Búsqueda a la fecha | Recuperar solo lo vigente en la fecha de la pregunta, en la jurisdicción y la norma pedidas | Filtros duros dentro de la consulta, [[glosario/busqueda-hibrida\|búsqueda híbrida]] y [[glosario/reranking\|reranker]] |
| Generador con citas | Responder solo con lo recuperado, con la fecha en el *prompt* y una cita literal por afirmación | [[glosario/salida-estructurada\|Salida estructurada]], como en [[sistemas/rag-con-citas]]; [[plantillas/prompt-rag-con-citas]] |
| Verificador de citas | Comprobar que cada cita está, literal, en un fragmento entregado | Normalización de texto y búsqueda de subcadena |
| Verificador de fidelidad | Comprobar que el fragmento citado respalda la frase | Un modelo NLI pequeño ([[recetas/verificar-fidelidad-con-nli]]) |
| Avisos de vigencia | Decir si lo citado cambia después de la fecha o si lo que se busca está derogado | Consultas sobre las versiones y las derogaciones |

## Flujo paso a paso

1. **Ingesta, por versiones.** Cada norma entra con todas las redacciones de cada artículo, su fecha de vigencia y la norma que la introdujo. Si la fuente oficial da la estructura, úsala; si solo hay PDF, el parser tiene que devolver la numeración intacta.
2. **Troceado.** Un fragmento por apartado numerado, con las letras a), b)… dentro de su apartado. La ruta («ley › título › capítulo › artículo › apartado») va en los metadatos y delante del texto que se indexa.
3. **Fecha de la pregunta.** La que diga el usuario («a la fecha del despido»), la de los hechos del expediente o, si no hay otra, la de hoy. Sacarla de la pregunta es un caso de [[glosario/self-query|self-query]] ([[rag/consultas-y-routing]]). Si no está clara y cambia la respuesta, pregunta antes de buscar.
4. **Búsqueda con filtros duros.** Vigencia en la fecha, jurisdicción y, si se pide, la norma concreta, dentro de la consulta y antes del ranking. Después, búsqueda híbrida y reranker, como en cualquier RAG.
5. **Generación.** El modelo recibe los fragmentos con su ruta y su redacción, la fecha de la pregunta y la orden de citar literalmente.
6. **Verificación.** El código descarta las citas que no están literales en un fragmento entregado, y el modelo NLI marca las frases que su cita no respalda.
7. **Avisos.** Si un artículo citado cambia después de la fecha, o si lo que más se parece a la pregunta está derogado, la respuesta lo dice.
8. **Respuesta o abstención.** Con citas y localizador, o con «no encuentro una norma vigente en esa fecha que trate esto», la fecha usada, lo buscado y los avisos.

## Decisiones de diseño

**Parsing: la estructura vale tanto como el texto.** En una norma, el número del apartado es parte del dato: si el parser junta el apartado 2 con el 1, la cita apunta mal aunque el texto sea correcto. Si la fuente oficial publica la estructura, parte de ella. La API de datos abiertos del BOE sirve la legislación consolidada en XML, con un índice de bloques por norma y el texto de cada bloque marcado con clases como `titulo_num`, `capitulo_num`, `articulo` o `parrafo` ([documentación de la API](https://www.boe.es/datosabiertos/api/api.php)); reutilizarla implica aceptar sus [condiciones de reutilización](https://www.boe.es/informacion/aviso_legal/index.php#reutilizacion). Con PDF, usa un parser con análisis de maquetación ([[herramientas/docling|Docling]], [[herramientas/marker|marker]] o [[herramientas/mineru|MinerU]]) y pruébalo con tus documentos difíciles, como cuenta [[rag/ingesta]]: tablas de anexos (cuantías, plazos, baremos) enteras, encabezados que no se pegan al artículo anterior y apartados numerados sin saltos. Esto último se comprueba con una regla barata: en cada artículo, los apartados van 1, 2, 3.

**Troceado por apartado, con la ruta dentro.** Un artículo largo mete varias reglas en un fragmento y diluye su *embedding*; un troceado de tamaño fijo parte un apartado y separa «Son faltas leves:» de su lista. El apartado es la unidad que se cita, así que es también la unidad del fragmento, y los artículos sin apartados numerados van enteros. La ruta va en dos sitios: en los metadatos, para el localizador y los filtros, y delante del texto que se indexa, para que «préstamo digital» encuentre un artículo que no dice «digital» porque lo dice su capítulo. Es la versión estructural del [[glosario/recuperacion-contextual|contexto antepuesto]] de [[rag/chunking]], sin llamar a ningún modelo. El nombre de la ley no se indexa: está en todos los fragmentos de esa ley, no ayuda a ordenar y funciona mejor como filtro. Cuando un apartado remite a otro («lo dispuesto en el apartado anterior»), entrega el artículo entero, como un [[glosario/documento-padre|documento padre]]. En los reglamentos de la UE, los considerandos van como fragmentos propios con su número, separados del articulado.

**Vigencia: un intervalo por redacción, y filtro duro.** Cada redacción de un artículo vive en un intervalo `[desde, hasta)`: una modificación cierra la redacción anterior y abre la nueva, y una derogación la cierra sin abrir otra. La búsqueda solo ve lo vigente en la fecha de la pregunta, con el filtro dentro de la consulta, igual que los permisos en [[sistemas/buscador-interno-con-permisos]]. [[rag/conocimiento]] recomienda combinar relevancia y recencia en vez de filtrar por fecha, porque un filtro rígido por fecha de publicación deja fuera documentos antiguos que siguen vigentes. Aquí el filtro va sobre el intervalo de vigencia, así que un artículo de hace treinta años que nadie ha tocado sigue dentro.

La API del BOE ya trae ese modelo: cada bloque lista sus versiones con `fecha_publicacion`, `fecha_vigencia` y la norma que la introduce (`id_norma`). Esa norma puede ser una sentencia. El artículo 6 de la [Ley 39/2015](https://www.boe.es/eli/es/l/2015/10/01/39/con) tiene dos versiones en la API: la original y otra de junio de 2018, tras la Sentencia del Tribunal Constitucional 55/2018, que declaró inconstitucional y nulo el segundo párrafo de su apartado 4. Cada versión se convierte en una llamada a `publicar` con su fecha, su norma y los encabezados que da el índice.

**Qué fecha.** La redacción vigente hoy no siempre es la que aplica: a menudo importa la vigente en la fecha de los hechos, y las disposiciones transitorias de cada reforma dicen qué redacción se aplica a las situaciones anteriores. El sistema puede buscar en la fecha correcta, pero no decide cuál es. Pide la fecha de los hechos, dila en la respuesta y avisa si lo citado ha cambiado desde entonces. Si la respuesta depende de una transitoria, que lo diga y lo deje a una persona.

**Lo consolidado es informativo.** Los textos consolidados integran las modificaciones en una sola redacción legible, y por eso son la fuente natural del índice. Pero el BOE avisa en cada uno: «Este texto consolidado es de carácter informativo y no tiene valor jurídico», y la consolidación solo integra «las modificaciones, correcciones y derogaciones de carácter expreso». Tiene dos consecuencias. El localizador debe llevar a la publicación oficial o a la redacción concreta; el ELI admite la fecha, y [`…/39/con/20180622`](https://www.boe.es/eli/es/l/2015/10/01/39/con/20180622) muestra la redacción publicada el 22 de junio de 2018. Y una derogación tácita, por incompatibilidad con una norma posterior, no aparece en el índice: tu sistema no la ve.

**Citas con localizador completo.** Cada cita lleva el texto literal y un localizador con la ruta y la redacción: «… › Artículo 1. Plazo de préstamo. › apartado 1 (redacción vigente desde el 2026-09-01, Modificación 1/2026)». El verificador solo acepta citas de fragmentos entregados, así que una cita literal de la redacción anterior se descarta aunque ese texto siga en tu base. Cómo pedir las citas, y cuándo usar las nativas de la API, está en [[rag/generacion]] y [[plantillas/prompt-rag-con-citas]].

**Fidelidad, frase a frase.** La comprobación literal demuestra que la frase citada existe, pero no que respalde la afirmación, y ese es el error que el estudio de Stanford llama mal fundamentado. Pasa cada frase de la respuesta y su fragmento citado por un modelo NLI pequeño ([[recetas/verificar-fidelidad-con-nli]]) y marca o retira lo que no pase. La versión abierta de HHEM declara inglés; la receta cuenta qué pasó con un caso en español y por qué tienes que medir con tus textos.

**Abstenerse con facilidad.** Tres caminos llevan a la [[glosario/abstencion|abstención]]: nada vigente en la fecha (y entonces no se llama al modelo), ninguna cita válida o un modelo que dice que el contexto no basta. En los tres, la respuesta dice qué fecha usó y qué buscó. Pide además en el *prompt* que, si la pregunta parte de una premisa falsa («¿qué plazo da el artículo 40 para…?», cuando el 40 trata otra cosa), lo diga en lugar de seguirla. El estudio de Stanford dedicó 22 de sus 202 preguntas a premisas falsas.

**La jurisdicción, también filtro duro.** Una norma autonómica de otra comunidad sobre el mismo asunto se parece mucho a la tuya y no aplica. Guarda la jurisdicción como metadato de cada norma y fíltrala dentro de la consulta, como el cliente en un buscador con permisos, nunca en el *prompt*.

## Código esencial

El núcleo cabe en un archivo: troceado por apartado con ruta, índice versionado con derogaciones, búsqueda a la fecha, avisos y verificación de citas. Usa SQLite FTS5 para que lo ejecutes sin servicios. La rama vectorial, el reranker y el verificador NLI necesitan modelos y no están: la rama vectorial llevaría el mismo filtro `VIGENTE`, el reranker iría después de `buscar` y el NLI después de `verificar`. `trocear` espera cada encabezado en una línea («TÍTULO I. Del préstamo»); si partes del XML del BOE, junta `titulo_num` con `titulo_tit` y `capitulo_num` con `capitulo_tit`.

```python title="legal.py"
"""Asistente legal: troceado por apartado con ruta jerárquica, vigencia por fecha y citas literales comprobadas."""
import re
import sqlite3
import unicodedata
from dataclasses import dataclass

TITULO = re.compile(r"^TÍTULO ([IVXLC]+|PRELIMINAR)\b")
CAPITULO = re.compile(r"^CAPÍTULO ([IVXLC]+)\b")
ARTICULO = re.compile(r"^Artículo (\d+(?: bis| ter)?)\.")
APARTADO = re.compile(r"^(\d+)\.\s")


@dataclass(frozen=True)
class Fragmento:
    ley: str
    articulo: str
    apartado: str  # "" si el artículo no tiene apartados numerados
    ruta: str      # ley › título › capítulo › artículo › apartado
    texto: str


def trocear(ley: str, texto: str) -> list[Fragmento]:
    """Un fragmento por apartado numerado, o por artículo si no los tiene. Las letras a), b)… siguen a su apartado."""
    titulo = capitulo = ""
    articulos: list[tuple[str, str, str, list[str]]] = []
    for linea in filter(None, (l.strip() for l in texto.splitlines())):
        if TITULO.match(linea):
            titulo, capitulo = linea, ""
        elif CAPITULO.match(linea):
            capitulo = linea
        elif ARTICULO.match(linea):
            articulos.append((titulo, capitulo, linea, []))
        elif articulos:
            articulos[-1][3].append(linea)
    fragmentos = []
    for titulo, capitulo, encabezado, cuerpo in articulos:
        apartados: list[tuple[str, list[str]]] = []
        for linea in cuerpo:
            m = APARTADO.match(linea)
            if m or not apartados:
                apartados.append((m.group(1) if m else "", []))
            apartados[-1][1].append(linea)
        for apartado, lineas in apartados:
            partes = (ley, titulo, capitulo, encabezado, apartado and f"apartado {apartado}")
            fragmentos.append(Fragmento(ley, ARTICULO.match(encabezado).group(1), apartado,
                                        " › ".join(p for p in partes if p), "\n".join(lineas)))
    return fragmentos


ESQUEMA = """
CREATE TABLE fragmentos (id INTEGER PRIMARY KEY, ley TEXT NOT NULL, articulo TEXT NOT NULL,
                         apartado TEXT NOT NULL, ruta TEXT NOT NULL, texto TEXT NOT NULL,
                         desde TEXT NOT NULL, hasta TEXT, norma TEXT NOT NULL);  -- vigente en [desde, hasta)
CREATE TABLE derogaciones (ley TEXT NOT NULL, articulo TEXT NOT NULL, desde TEXT NOT NULL, norma TEXT NOT NULL);
CREATE VIRTUAL TABLE busqueda USING fts5(contenido, tokenize='unicode61 remove_diacritics 2');
"""
VIGENTE = "f.desde <= :fecha AND (f.hasta IS NULL OR :fecha < f.hasta)"


def crear_indice() -> sqlite3.Connection:
    conn = sqlite3.connect(":memory:")
    conn.row_factory = sqlite3.Row
    conn.executescript(ESQUEMA)
    return conn


def publicar(conn, ley: str, texto: str, desde: str, norma: str) -> None:
    """Carga una redacción. Cada artículo que trae sustituye, desde esa fecha, a su redacción anterior."""
    fragmentos = trocear(ley, texto)
    with conn:
        for articulo in dict.fromkeys(f.articulo for f in fragmentos):
            conn.execute("UPDATE fragmentos SET hasta = ? WHERE ley = ? AND articulo = ? AND hasta IS NULL",
                         (desde, ley, articulo))
        for f in fragmentos:
            cur = conn.execute("INSERT INTO fragmentos (ley, articulo, apartado, ruta, texto, desde, norma) "
                               "VALUES (?, ?, ?, ?, ?, ?, ?)",
                               (f.ley, f.articulo, f.apartado, f.ruta, f.texto, desde, norma))
            # La ruta entra en lo que se busca, sin el nombre de la ley: la ley y la jurisdicción son filtros.
            conn.execute("INSERT INTO busqueda (rowid, contenido) VALUES (?, ?)",
                         (cur.lastrowid, f"{f.ruta.split(' › ', 1)[1]}\n{f.texto}"))


def derogar(conn, ley: str, articulo: str, desde: str, norma: str) -> None:
    with conn:
        conn.execute("UPDATE fragmentos SET hasta = ? WHERE ley = ? AND articulo = ? AND hasta IS NULL",
                     (desde, ley, articulo))
        conn.execute("INSERT INTO derogaciones VALUES (?, ?, ?, ?)", (ley, articulo, desde, norma))


VACIAS = {"a", "al", "con", "cual", "cuál", "de", "del", "el", "en", "es", "la", "las", "lo", "los", "para",
          "por", "que", "qué", "se", "un", "una", "y"}


def a_fts(consulta: str) -> str:
    """Cada palabra entre comillas (la consulta nunca se interpreta como sintaxis de FTS5), sin palabras vacías."""
    return " OR ".join(f'"{p}"' for p in re.findall(r"\w+", consulta.lower()) if p not in VACIAS)


def buscar(conn, consulta: str, fecha: str, k: int = 5) -> list[dict]:
    """Solo redacciones vigentes en `fecha`. El filtro va dentro de la consulta, antes del ranking."""
    if not (fts := a_fts(consulta)):
        return []
    sql = f"""SELECT f.* FROM busqueda JOIN fragmentos f ON f.id = busqueda.rowid
              WHERE busqueda MATCH :q AND {VIGENTE} ORDER BY bm25(busqueda) LIMIT :k"""
    return [dict(fila) for fila in conn.execute(sql, {"q": fts, "fecha": fecha, "k": k})]


def avisos(conn, consulta: str, fecha: str, entregados: list[dict], k: int = 5) -> list[str]:
    """Lo que el usuario debe saber aunque no se cite: cambios posteriores a la fecha y artículos derogados."""
    notas = []
    for ley, articulo in dict.fromkeys((f["ley"], f["articulo"]) for f in entregados):
        for desde, norma in conn.execute(
                "SELECT desde, norma FROM fragmentos WHERE ley = ? AND articulo = ? AND desde > ? "
                "UNION SELECT desde, norma FROM derogaciones WHERE ley = ? AND articulo = ? AND desde > ? "
                "ORDER BY desde", (ley, articulo, fecha) * 2):
            notas.append(f"{ley}, artículo {articulo}: cambia el {desde} ({norma}). "
                         f"La cita es de la redacción vigente el {fecha}.")
    if fts := a_fts(consulta):  # lo que saldría arriba sin el filtro de vigencia, si ya está derogado
        for d in conn.execute(
                "SELECT DISTINCT d.ley, d.articulo, d.desde, d.norma FROM "
                "(SELECT f.ley, f.articulo FROM busqueda JOIN fragmentos f ON f.id = busqueda.rowid "
                " WHERE busqueda MATCH ? ORDER BY bm25(busqueda) LIMIT ?) AS t "
                "JOIN derogaciones d ON d.ley = t.ley AND d.articulo = t.articulo WHERE d.desde <= ?",
                (fts, k, fecha)):
            notas.append(f"{d['ley']}, artículo {d['articulo']}: derogado desde el {d['desde']} ({d['norma']}).")
    return notas


def normalizar(t: str) -> str:
    t = unicodedata.normalize("NFKC", t).lower()
    t = re.sub(r"[«»“”\"']", "", t)
    return re.sub(r"\s+", " ", t).strip()


def verificar(citas: list[dict], entregados: dict[int, dict]) -> list[dict]:
    """Una cita vale si apunta a un fragmento entregado y su texto está, literal, en ese fragmento."""
    validas = []
    for cita in citas:
        f = entregados.get(cita["fragmento"])
        if f and len(cita["texto"]) >= 15 and normalizar(cita["texto"]) in normalizar(f["texto"]):
            validas.append({**cita, "localizador": f"{f['ruta']} (redacción vigente desde el {f['desde']}, "
                                                   f"{f['norma']})"})
    return validas


def responder(conn, pregunta: str, fecha: str, generar) -> dict:
    """`generar(pregunta, fecha, fragmentos)` es tu llamada al modelo con salida estructurada."""
    encontrados = buscar(conn, pregunta, fecha)
    if not encontrados:  # sin base no se llama al modelo
        return {"abstencion": True, "mensaje": f"No encuentro una norma vigente el {fecha} que trate esto.",
                "avisos": avisos(conn, pregunta, fecha, [])}
    entregados = {f["id"]: f for f in encontrados}
    salida = generar(pregunta, fecha, entregados)
    citas = verificar(salida["citas"], entregados)
    if salida["sin_respuesta"] or not citas:
        return {"abstencion": True, "mensaje": "Lo recuperado no basta para responder con una cita literal.",
                "avisos": avisos(conn, pregunta, fecha, []), "buscado": [f["ruta"] for f in encontrados]}
    citados = [entregados[c["fragmento"]] for c in citas]
    return {"abstencion": False, "respuesta": salida["respuesta"], "citas": citas,
            "avisos": avisos(conn, pregunta, fecha, citados),
            "citas_descartadas": len(salida["citas"]) - len(citas)}
```

`VACIAS` quita palabras vacías para que «de» o «la» no hagan coincidir cualquier fragmento; en producción, el umbral del reranker hace ese papel ([[rag/generacion]]). La norma de las pruebas es **inventada**: una ordenanza de préstamo de una biblioteca de un municipio que no existe, con una modificación y una derogación. El modelo es un **simulador** que devuelve la salida estructurada que le indicas, sin llamar a ninguna API.

```python title="test_legal.py"
import pytest

from legal import buscar, crear_indice, derogar, publicar, responder, trocear, verificar

LEY = "Ordenanza de préstamo de Villaejemplo"  # norma inventada para el ejemplo
ORIGINAL = """
TÍTULO I. Del préstamo
CAPÍTULO I. Préstamo a domicilio
Artículo 1. Plazo de préstamo.
1. Los libros se prestan por un plazo de quince días naturales.
2. El plazo se puede renovar una vez, siempre que nadie haya reservado el libro.
Artículo 2. Faltas.
1. Son faltas leves:
a) Devolver un libro con hasta siete días de retraso.
b) Perder el carné de usuario.
2. Son faltas graves la pérdida y el deterioro de un libro.
CAPÍTULO II. Préstamo digital
Artículo 3. Libros electrónicos.
Cada persona usuaria puede tener tres libros electrónicos a la vez.
TÍTULO II. De las salas
Artículo 4. Uso de portátiles.
Los portátiles solo se pueden usar en la sala de estudio.
"""
MODIFICACION = """
TÍTULO I. Del préstamo
CAPÍTULO I. Préstamo a domicilio
Artículo 1. Plazo de préstamo.
1. Los libros se prestan por un plazo de veintiún días naturales.
2. El plazo se puede renovar dos veces, siempre que nadie haya reservado el libro.
"""


@pytest.fixture
def conn():
    c = crear_indice()
    publicar(c, LEY, ORIGINAL, "2026-01-15", "texto original")
    publicar(c, LEY, MODIFICACION, "2026-09-01", "Modificación 1/2026")
    derogar(c, LEY, "4", "2026-06-01", "Acuerdo 2/2026")
    return c


def modelo_falso(citas, sin_respuesta=False):
    """Hace de modelo: devuelve la salida estructurada que le indiques, sin llamar a ninguna API."""
    def generar(pregunta, fecha, fragmentos):
        return {"sin_respuesta": sin_respuesta, "respuesta": "…", "citas": citas(fragmentos)}
    return generar


def no_llamar(*_):
    raise AssertionError("sin base no se llama al modelo")


def test_trocea_por_apartado_con_ruta():
    frags = trocear(LEY, ORIGINAL)
    assert [(f.articulo, f.apartado) for f in frags] == [("1", "1"), ("1", "2"), ("2", "1"), ("2", "2"),
                                                         ("3", ""), ("4", "")]
    assert frags[1].ruta == (f"{LEY} › TÍTULO I. Del préstamo › CAPÍTULO I. Préstamo a domicilio"
                             " › Artículo 1. Plazo de préstamo. › apartado 2")
    assert "b) Perder el carné de usuario." in frags[2].texto  # las letras siguen a su apartado
    assert frags[5].ruta == f"{LEY} › TÍTULO II. De las salas › Artículo 4. Uso de portátiles."


def test_la_ruta_tambien_se_busca(conn):
    assert [f["articulo"] for f in buscar(conn, "préstamo digital", "2026-03-01")][:1] == ["3"]
    assert [f["articulo"] for f in buscar(conn, "digital", "2026-03-01")] == ["3"]


def test_solo_la_redaccion_vigente_en_la_fecha(conn):
    antes = " ".join(f["texto"] for f in buscar(conn, "plazo de préstamo", "2026-05-01"))
    despues = " ".join(f["texto"] for f in buscar(conn, "plazo de préstamo", "2026-10-01"))
    assert "quince días" in antes and "veintiún" not in antes
    assert "veintiún días" in despues and "quince" not in despues


def test_la_cita_lleva_su_redaccion_y_avisa_del_cambio(conn):
    r = responder(conn, "¿Cuál es el plazo de préstamo?", "2026-05-01", modelo_falso(lambda fr: [
        {"fragmento": i, "texto": "por un plazo de quince días naturales"}
        for i, f in fr.items() if "quince" in f["texto"]]))
    assert not r["abstencion"]
    assert r["citas"][0]["localizador"].endswith("apartado 1 (redacción vigente desde el 2026-01-15, texto original)")
    assert r["avisos"] == [f"{LEY}, artículo 1: cambia el 2026-09-01 (Modificación 1/2026). "
                           "La cita es de la redacción vigente el 2026-05-01."]


def test_lo_derogado_no_se_cita_y_se_avisa(conn):
    assert [f["articulo"] for f in buscar(conn, "portátiles", "2026-03-01")] == ["4"]
    assert buscar(conn, "portátiles", "2026-07-01") == []
    r = responder(conn, "¿Se pueden usar portátiles en la sala?", "2026-07-01", no_llamar)
    assert r["abstencion"]
    assert r["avisos"] == [f"{LEY}, artículo 4: derogado desde el 2026-06-01 (Acuerdo 2/2026)."]


def test_sin_base_no_se_llama_al_modelo(conn):
    r = responder(conn, "¿Cuál es el horario de verano?", "2026-03-01", no_llamar)
    assert r["abstencion"] and r["avisos"] == []


def test_solo_valen_citas_literales_de_lo_entregado(conn):
    entregados = {f["id"]: f for f in buscar(conn, "plazo de préstamo", "2026-10-01")}
    nuevo = next(i for i, f in entregados.items() if "veintiún" in f["texto"])
    viejo = conn.execute("SELECT id FROM fragmentos WHERE texto LIKE '%quince%'").fetchone()["id"]
    validas = verificar([
        {"fragmento": nuevo, "texto": "Los libros se prestan  por un plazo de «veintiún días naturales»"},
        {"fragmento": nuevo, "texto": "Los libros se prestan por un plazo de tres semanas"},  # paráfrasis
        {"fragmento": viejo, "texto": "Los libros se prestan por un plazo de quince días"},   # ya no vigente
    ], entregados)
    assert [v["fragmento"] for v in validas] == [nuevo]
    assert validas[0]["localizador"] == (
        f"{LEY} › TÍTULO I. Del préstamo › CAPÍTULO I. Préstamo a domicilio › Artículo 1. Plazo de préstamo."
        " › apartado 1 (redacción vigente desde el 2026-09-01, Modificación 1/2026)")


def test_se_abstiene_si_ninguna_cita_es_literal(conn):
    r = responder(conn, "plazo de préstamo", "2026-10-01", modelo_falso(lambda fr: [
        {"fragmento": i, "texto": "el plazo es de tres semanas"} for i in fr]))
    assert r["abstencion"] and r["buscado"]


def test_la_consulta_no_se_interpreta_como_sintaxis(conn):
    assert [f["articulo"] for f in buscar(conn, 'portátiles" OR ruta:* NEAR(', "2026-03-01")] == ["4"]
```

Ejecutado el 23 de diciembre de 2026 con uv, Python 3.12.13, SQLite 3.53.1 y pytest 9.2.0:

```text
$ uv run --python 3.12 --with pytest python -m pytest -v -p no:cacheprovider
test_legal.py::test_trocea_por_apartado_con_ruta PASSED                  [ 11%]
test_legal.py::test_la_ruta_tambien_se_busca PASSED                      [ 22%]
test_legal.py::test_solo_la_redaccion_vigente_en_la_fecha PASSED         [ 33%]
test_legal.py::test_la_cita_lleva_su_redaccion_y_avisa_del_cambio PASSED [ 44%]
test_legal.py::test_lo_derogado_no_se_cita_y_se_avisa PASSED             [ 55%]
test_legal.py::test_sin_base_no_se_llama_al_modelo PASSED                [ 66%]
test_legal.py::test_solo_valen_citas_literales_de_lo_entregado PASSED    [ 77%]
test_legal.py::test_se_abstiene_si_ninguna_cita_es_literal PASSED        [ 88%]
test_legal.py::test_la_consulta_no_se_interpreta_como_sintaxis PASSED    [100%]

============================== 9 passed in 0.07s ===============================
```

Para saber que las pruebas sirven, rompe cada salvaguarda por separado y comprueba que algo falla:

| Cambio en `legal.py` | Resultado |
|---|---|
| Sin filtro de vigencia: `VIGENTE = "1"` | 3 failed, 6 passed |
| `publicar` no cierra la redacción anterior | 2 failed, 7 passed |
| La ruta no entra en lo que se busca | 1 failed: `test_la_ruta_tambien_se_busca` |
| La cita no se compara con el fragmento | 2 failed, 7 passed |
| Sin aviso de cambios posteriores | 1 failed: `test_la_cita_lleva_su_redaccion_y_avisa_del_cambio` |
| Sin aviso de derogación | 1 failed: `test_lo_derogado_no_se_cita_y_se_avisa` |
| Sin abstención antes de llamar al modelo | 2 failed, 7 passed |
| Sin abstención si ninguna cita vale | 1 failed: `test_se_abstiene_si_ninguna_cita_es_literal` |
| Las letras a), b)… se separan de su apartado | 1 failed: `test_trocea_por_apartado_con_ruta` |

> [!aviso] Lo que este código no prueba
> Que tu parser saque bien la estructura de documentos reales, que la fecha elegida sea la que aplica según el derecho transitorio y que la cita respalde la frase. Lo primero se prueba con tus documentos difíciles; lo segundo lo decide una persona; lo tercero, el verificador NLI.

## Cómo evaluarlo

- **Una fecha en cada pregunta.** Cada pregunta del [[plantillas/conjunto-de-evaluacion-rag|conjunto de evaluación]] lleva la fecha de los hechos y el localizador esperado. Incluye la misma pregunta en dos fechas, a ambos lados de una reforma: deben salir redacciones distintas.
- **Derogadas y premisas falsas.** Preguntas sobre artículos derogados, que deben acabar en abstención con aviso, y preguntas con una premisa falsa, que el sistema debe corregir.
- **Localizador exacto.** Además de la precisión de citas y la fidelidad, mide si el artículo, el apartado y la redacción citados coinciden con los esperados. Un apartado equivocado con el texto correcto es un fallo.
- **Paridad de versiones.** Tras cada ingesta, compara el número de versiones de cada artículo con la fuente oficial. Una modificación que no entró es un error que nadie ve.
- **Revisión jurídica.** Una muestra de respuestas revisada por alguien que sepa derecho, con la definición de alucinación del estudio de Stanford: incorrecta o mal fundamentada. Las métricas automáticas no sustituyen esa revisión. El método general está en [[rag/evaluacion]].

## Costes y riesgos

**Costes.** Cada modificación añade solo la nueva redacción de los artículos que toca, así que el índice crece con las reformas y no con copias de la norma entera. El verificador NLI corre en CPU, frase a frase; según la ficha del modelo que usa la receta, tarda alrededor de 1,5 segundos con una entrada de 2.000 tokens. El resto es lo de cualquier RAG: los tokens de los fragmentos dominan el coste por consulta ([[rag/produccion]]).

**Riesgos.**

- **Derogación tácita y derecho transitorio.** No aparecen en lo consolidado y no los resuelve un filtro. Dilo en la interfaz.
- **Normas y sentencias citadas de memoria.** El verificador descarta las citas que no están en tu corpus, pero el texto de la respuesta puede mencionar de memoria una sentencia o un artículo sin citarlo. Comprueba que cada referencia a una norma o una sentencia en la respuesta lleve su cita, y retira las que no.
- **Confidencialidad.** Los documentos de un despacho están sujetos a secreto profesional. Valora un despliegue local ([[rag/espanol-y-local]]) y aplica permisos por asunto, como en [[sistemas/buscador-interno-con-permisos]].
- **Documentos de parte.** Contratos y escritos de la otra parte son contenido no fiable y pueden llevar instrucciones dirigidas al modelo ([[rag/seguridad]]).
- **Regulación.** Si el sistema lo usa una autoridad judicial, o se usa en su nombre, para investigar e interpretar hechos y ley y aplicarla a unos hechos concretos, es de alto riesgo según el AI Act (anexo III, punto 8, letra a); el considerando 61 deja fuera las tareas administrativas meramente accesorias, como anonimizar resoluciones. El calendario está en [[rag/producto]]; para tu caso, consulta el [texto oficial](https://www.boe.es/buscar/doc.php?id=DOUE-L-2024-81079) y a tu asesoría.

## Variantes

- **Contratos.** La misma estructura con cláusulas (contrato › cláusula › apartado) y la vigencia por adendas, para preguntas como «qué decía la cláusula de penalización antes de la segunda adenda». Para extraer datos de muchos contratos en lugar de preguntarles, [[sistemas/extraccion-documental]].
- **Jurisprudencia.** Sentencias troceadas por fundamentos de derecho, con tribunal, fecha y número como metadatos. Las referencias entre normas y sentencias forman un [[glosario/grafo-de-conocimiento|grafo de conocimiento]], y «qué sentencias aplican este artículo» se responde recorriéndolo ([[rag/grafos-y-datos]]).
- **Agéntico.** Las normas remiten unas a otras («según el artículo 12»). Un agente con una herramienta `leer_articulo(ley, articulo, fecha)` sigue las remisiones con la misma fecha ([[rag/agentico]]).

### Con open source

El *parsing* de PDF, con [[herramientas/docling|Docling]], [[herramientas/marker|marker]] o [[herramientas/mineru|MinerU]]; revisa sus licencias, porque los pesos de marker y la licencia de MinerU tienen condiciones propias que detallan sus fichas. El índice, en Postgres con [[herramientas/pgvector|pgvector]], donde el filtro de vigencia es el mismo `WHERE` de arriba. La fidelidad, con el modelo NLI local de [[recetas/verificar-fidelidad-con-nli]]. Un modelo local para generar evita que los documentos salgan de tu red ([[rag/espanol-y-local]]). La garantía sigue en tu código y en tus pruebas, uses lo que uses.

## Por dónde empezar

1. **Una norma y su fuente oficial**, con todas sus versiones. Si es estatal, la API del BOE.
2. **Troceado y ruta**, con la prueba de que las letras siguen a su apartado y de que los apartados van seguidos.
3. **Versiones y fecha**, con la prueba de la misma pregunta a ambos lados de una reforma.
4. **Citas literales y fidelidad**, con el código de arriba y [[recetas/verificar-fidelidad-con-nli]].
5. **Un conjunto de evaluación con fechas**, revisado por un jurista, y la [[plantillas/checklist-de-rag]] antes de abrirlo a nadie.
