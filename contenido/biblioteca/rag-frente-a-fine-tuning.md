---
titulo: ¿Ajuste fino o recuperación? (Ovadia et al., 2024)
descripcion: "El estudio que comparó ajuste fino no supervisado y RAG para dar conocimiento a un modelo. RAG ganó de forma consistente, con hechos conocidos y nuevos; el ajuste fino aprendía mal los hechos nuevos."
estado: publicado
creado: 2026-12-23
tags: [biblioteca, rag, fine-tuning, conocimiento]
relacionados: ["[[rag/que-es]]", "[[glosario/fine-tuning]]", "[[glosario/rag]]", "[[biblioteca/rag-lewis-2020]]"]
autores: Ovadia, Brief, Mishaeli y Elisha
anio: 2024
url: https://aclanthology.org/2024.emnlp-main.15
tipo: paper
tema: contexto
nivel: intermedio
---

*Fine-Tuning or Retrieval? Comparing Knowledge Injection in LLMs*, de Oded Ovadia, Menachem Brief, Moshik Mishaeli y Oren Elisha (Microsoft, Israel), publicado en EMNLP 2024, responde a una pregunta que aparece en cuanto un equipo quiere que su modelo «sepa» algo nuevo: ¿lo entreno con esos datos o se los doy en el contexto? La versión previa en arXiv es de diciembre de 2023 ([2312.05934](https://arxiv.org/abs/2312.05934)).

## La idea clave

Los autores comparan dos formas de inyectar conocimiento en un modelo:

- **[[glosario/fine-tuning|Ajuste fino]] no supervisado**: seguir entrenando el modelo con los textos del dominio, como si fuera preentrenamiento.
- **[[glosario/rag|RAG]]**: dejar el modelo como está y recuperar los textos relevantes en cada pregunta.

Lo prueban con tres modelos de 7.000 millones de parámetros (Llama 2, Mistral y Orca 2) en dos tipos de tarea. La primera usa temas de MMLU con mucho contenido factual, como anatomía, astronomía, biología, química y prehistoria: conocimiento que el modelo pudo ver en su entrenamiento. La segunda es una tarea creada por ellos con preguntas sobre sucesos de Estados Unidos entre agosto y noviembre de 2023, posteriores al corte de entrenamiento de los modelos: conocimiento nuevo de verdad.

El resultado es claro: aunque el ajuste fino no supervisado mejora algo, **RAG gana de forma consistente**, tanto con el conocimiento que el modelo ya había visto como con el completamente nuevo.

La tarea de actualidad lo muestra mejor. Mistral 7B acertaba el 48,1 % sin ayuda; con RAG, el 87,5 %. Con ajuste fino sobre los textos tal cual, el 50,4 %. Combinar ajuste fino y RAG tampoco superó a RAG solo: 81,0 %, y 83,0 % con el ajuste fino sobre paráfrasis que se explica abajo.

El segundo hallazgo explica por qué el ajuste fino falla con hechos nuevos: **el modelo los aprende mal si los ve una sola vez**. Cuando los autores generaron varias paráfrasis de cada texto y entrenaron con ellas, el ajuste fino mejoró (Mistral pasó al 58,8 %), aunque siguió lejos de RAG. Los autores lo relacionan con la necesidad de ver un mismo hecho de muchas formas para aprenderlo.

## Por qué importa hoy

Es la referencia más citada para una regla práctica: **el conocimiento va a la recuperación y el comportamiento, al ajuste fino**. Si quieres que el modelo responda con los datos de tu empresa, recupéralos. Si quieres que responda con un formato, un tono o un estilo concretos, el ajuste fino tiene sentido.

Tres razones prácticas que se suman al resultado del artículo:

- **Los datos cambian.** Con RAG, actualizar el conocimiento es reindexar un documento; con ajuste fino, volver a entrenar.
- **Las citas.** RAG sabe de qué documento sale cada dato, y el ajuste fino no deja rastro.
- **Los permisos.** Un índice se filtra por usuario; los pesos de un modelo, no.

## Qué leer primero

1. **El resumen y la sección 1**: la pregunta y la conclusión.
2. **La sección 4.3**: cómo se construye la tarea de actualidad, que es la que aísla el conocimiento nuevo.
3. **Las tablas 1 y 2**: los resultados por modelo y tarea.
4. **La sección 6**, sobre la importancia de la repetición.

## Qué ha envejecido

Los modelos, de 7.000 millones de parámetros y de 2023, y el tipo de ajuste fino. Los autores se limitan al ajuste fino no supervisado; el ajuste con instrucciones o con aprendizaje por refuerzo queda fuera, y ellos mismos lo señalan como trabajo futuro. Tampoco miden contextos largos ni sistemas de RAG modernos con reranking. Para tu caso concreto, compara las dos opciones con tu [[glosario/conjunto-de-evaluacion|conjunto de evaluación]].

## Dónde lo ves en MoreContext

- [[rag/que-es]]: cuándo conviene RAG frente al ajuste fino o el contexto largo.
- [[glosario/fine-tuning]]: qué es el ajuste fino y para qué sirve.
- [[biblioteca/rag-lewis-2020]]: el artículo que acuñó el término RAG.
