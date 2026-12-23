---
titulo: Producto, equipo y negocio
descripcion: "La capa humana de un RAG. Citas y confianza, patrones de interfaz, roles del equipo, comprar o construir, coste por consulta y retorno, y el calendario del AI Act a diciembre de 2026."
estado: publicado
creado: 2026-12-22
revisado: 2026-12-22
orden: 24
glifo: persona
tags: [rag, producto, ux]
relacionados: ["[[disciplinas/ux-de-agentes]]", "[[cursos/ia-en-la-empresa/04-medir-el-valor]]", "[[radar/2026-10-28-ai-act-aplaza-alto-riesgo]]"]
consultas:
  - "cómo mostrar las fuentes al usuario para que las compruebe"
  - "quién hace qué en un equipo que mantiene un asistente"
  - "comprar un buscador empresarial o construir uno propio"
---

Un RAG técnicamente excelente fracasa si la gente confía en él demasiado o demasiado poco, si nadie es dueño del contenido o si nadie mide lo que aporta. La interfaz tiene que invitar a comprobar las fuentes, el equipo tiene que repartirse la calidad del corpus además de la del código, y el negocio necesita saber cuánto cuesta un fallo antes de decidir qué precisión basta. Esta página cubre esa capa: citas, interfaz, roles, comprar o construir, coste y retorno, y el calendario regulatorio europeo.

## Citas y confianza

Las citas son la herramienta de confianza de un RAG, y también su trampa. Tres estudios lo muestran desde ángulos distintos:

- **Las citas suben la confianza aunque sean aleatorias.** En un experimento con un chatbot comercial, con cero, una o cinco citas, relevantes o al azar, la presencia de citas aumentó de forma significativa la confianza en la respuesta, también cuando eran aleatorias. La confianza bajó cuando los participantes las comprobaban ([Ding et al., Citations and Trust in LLM Generated Responses](https://arxiv.org/abs/2501.01303), AAAI 2025).
- **Casi nadie hace clic.** Nielsen Norman Group observó en sus estudios que la gente rara vez abre los enlaces de las citas, así que no descubre si son incorrectas o inventadas. Recomienda dar a las citas un estilo distinto del texto, hacerlas visibles, ponerlas junto a la frase que respaldan y enlazar a la parte concreta de la fuente que lo dice ([Explainable AI in Chat Interfaces](https://www.nngroup.com/articles/explainable-ai/), 12 de diciembre de 2025).
- **Decir «no estoy seguro» ayuda.** En un experimento con 404 personas y preguntas médicas, las expresiones de incertidumbre en primera persona («No estoy seguro, pero…») bajaron la confianza en el sistema y el acuerdo con sus respuestas, y subieron la exactitud de los participantes; un análisis exploratorio lo atribuye a que se fiaban menos de las respuestas incorrectas. La forma impersonal («No está claro, pero…») tuvo efectos más débiles y no significativos ([Kim et al.](https://arxiv.org/abs/2405.00623), FAccT 2024).

La conclusión para el producto: una cita mal puesta es peor que ninguna, porque da una confianza que no se ha ganado. Comprueba en código que cada cita existe y respalda la frase antes de mostrarla ([[rag/generacion]]), y expresa la duda con palabras cuando la señal de confianza es baja ([[rag/confianza]]).

## Ocho patrones de interfaz

1. **Citas en línea**, junto a cada afirmación, en lugar de una lista al final.
2. **Vista previa al pasar el ratón** con el fragmento exacto citado y, si se puede, resaltado en el documento original, con su página y su zona.
3. **Indicadores de incertidumbre** honestos: «No encontré una fuente que lo confirme».
4. **Lo que se buscó**, en los sistemas agénticos: las consultas y las fuentes consultadas, para que el usuario pueda corregir el rumbo ([[rag/agentico]]).
5. **Valoración de un clic** y una forma de marcar una fuente como errónea u obsoleta. Esa señal alimenta el gobierno del corpus ([[rag/conocimiento]]).
6. **La fecha de la información**, visible en cada fuente.
7. **Preguntas de aclaración** cuando la consulta es ambigua, en lugar de adivinar.
8. **[[glosario/streaming|Streaming]]** de la respuesta y de los pasos del agente, para que la espera se note menos ([[recetas/streaming-de-respuestas]]).

Los principios que valen para cualquier agente (transparencia, progreso, confirmaciones y deshacer) están en [[disciplinas/ux-de-agentes]].

## Roles

Un RAG en producción toca datos, búsqueda, contenido y cumplimiento, y cada parte necesita dueño:

| Rol | De qué responde |
|---|---|
| Dueño de producto | Casos de uso, métricas de negocio, umbral de calidad aceptable |
| Ingeniería de datos | Conectores, ingesta, frescura, permisos |
| Ingeniería de IA o de búsqueda | Recuperación, prompts, agentes, evaluación |
| Expertos del dominio | Conjunto de evaluación, revisión de errores, criterios de relevancia |
| Dueños del contenido | Exactitud y vigencia de las fuentes; cerrar los huecos detectados |
| Seguridad y legal | Permisos, privacidad, inyección, cumplimiento |
| Plataforma | Latencia, coste, disponibilidad, observabilidad |

Los dos roles que más se olvidan son los expertos del dominio y los dueños del contenido. Sin los primeros no hay un [[glosario/conjunto-de-evaluacion|conjunto de evaluación]] creíble ([[rag/evaluacion]]); sin los segundos, las preguntas que acaban en «no lo encuentro» no llegan a nadie que pueda escribir la respuesta.

## Comprar, construir o combinar

| Opción | Cuándo |
|---|---|
| RAG gestionado de un proveedor: *file search* de OpenAI, File Search de Gemini, Bedrock Knowledge Bases, Azure AI Search | Prototipo rápido, corpus moderado, pocas exigencias de control |
| Producto de búsqueda empresarial, como Glean | Un buscador interno transversal con muchos conectores y permisos ya resueltos |
| Construir con componentes | Requisitos de calidad, coste, soberanía o integración que el producto no cubre |
| Combinar | *Parsing* o embeddings gestionados, y recuperación y evaluación propias |

Decidas lo que decidas, quédate con dos cosas: tu conjunto de evaluación y tus trazas. Son lo que te permite comparar el producto comprado con el construido, y cambiar de proveedor sin empezar de cero. Qué ofrecen hoy los RAG gestionados de los grandes proveedores está en [[rag/decidir]].

## Coste y retorno

La fórmula del coste por consulta, con sus términos y las palancas para bajarlo, está en [[rag/produccion]]. En resumen: dominan los tokens de entrada del modelo, fragmentos por su tamaño, y en un agente todo se multiplica por el número de pasos. Aparte van los costes fijos de ingesta, enriquecimiento, almacenamiento y evaluación.

El retorno se mide con lo que cambia para el negocio:

- **Tiempo ahorrado** por consulta, multiplicado por el volumen de consultas.
- **Tickets desviados**: preguntas que antes llegaban a una persona.
- **Errores evitados**, cuando la respuesta sustituye a una búsqueda manual que fallaba.
- **Incorporación más rápida** de quien llega nuevo al equipo.

Antes de empezar, ponle precio a un fallo y valor a un acierto. Esa cuenta decide qué precisión es suficiente, y si un asistente que a veces se equivoca ahorra dinero o lo pierde. Cómo montar la línea base y la ficha de métricas antes del piloto está en [[cursos/ia-en-la-empresa/04-medir-el-valor]].

Como contexto de mercado, sin más peso que ese: en la encuesta de la firma de capital riesgo Menlo Ventures a 600 responsables de TI de empresas de Estados Unidos, hecha entre septiembre y octubre de 2024, la búsqueda y recuperación empresarial era el tercer caso de uso más adoptado (28 %), tras los copilotos de código (51 %) y los chatbots de soporte (31 %) ([2024: The State of Generative AI in the Enterprise](https://menlovc.com/2024-the-state-of-generative-ai-in-the-enterprise/)).

## Calendario del AI Act

Fecha de corte: 22 de diciembre de 2026. El Reglamento de IA es el [Reglamento (UE) 2024/1689](https://eur-lex.europa.eu/eli/reg/2024/1689/oj/eng), y el Ómnibus digital sobre IA, el [Reglamento (UE) 2026/1744](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=OJ:L_202601744), publicado en el Diario Oficial el 24 de julio de 2026, movió varias fechas:

| Fecha | Qué aplica |
|---|---|
| 1 de agosto de 2024 | Entrada en vigor del Reglamento |
| 2 de febrero de 2025 | Disposiciones generales, prácticas prohibidas y alfabetización en IA |
| 2 de agosto de 2025 | Obligaciones de los modelos de propósito general, gobernanza y sanciones |
| 2 de agosto de 2026 | Aplicación general, incluidas las obligaciones de transparencia del artículo 50 |
| 2 de diciembre de 2026 | Marcado de contenido sintético del artículo 50(2) para los sistemas comercializados antes del 2 de agosto de 2026, y una nueva práctica prohibida que añade el Ómnibus |
| 2 de diciembre de 2027 | Alto riesgo del anexo III: empleo, educación, crédito, acceso a servicios esenciales, entre otros |
| 2 de agosto de 2028 | Alto riesgo del anexo I: productos ya regulados por otras normas de la UE |

La mayoría de los RAG, como un asistente de soporte o un buscador interno, no son de alto riesgo. Sí pueden serlo los que apoyan decisiones de contratación, de crédito o de acceso a servicios. La transparencia ya aplica: quien habla con un asistente tiene que saber que habla con una IA. El detalle del aplazamiento está en [[radar/2026-10-28-ai-act-aplaza-alto-riesgo]].

> [!aviso] No es consejo jurídico
> Esta tabla resume el calendario a la fecha de corte para orientarte. Las fechas ya han cambiado una vez. Para saber si tu sistema es de alto riesgo y qué te obliga, consulta el texto oficial y a tu asesoría.

> [!consejo] Para practicarlo
> Define la línea base y la ficha de métricas de tu asistente con [[cursos/ia-en-la-empresa/04-medir-el-valor]], y monta citas comprobables y visibles con [[roadmap/30-contexto-y-rag/05-respuestas-con-citas]].

## Ver también

- [[rag/confianza]]
- [[rag/generacion]]
- [[rag/produccion]]
- [[rag/decidir]]
- [[disciplinas/ux-de-agentes]]
- [[cursos/ia-en-la-empresa/04-medir-el-valor]]
- [[radar/2026-10-28-ai-act-aplaza-alto-riesgo]]
