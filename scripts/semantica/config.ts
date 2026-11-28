// Contenido conectado (fase 14): ÚNICA fuente de verdad del modelo de embeddings y de lo que se genera con él.
// Si cambian el modelo, la revisión, el dtype o los prefijos, los vectores dejan de ser comparables:
// sube `version` y la caché se rehace sola (sus claves dependen de todo esto).
export const SEMANTICA = {
  modelo: 'Xenova/multilingual-e5-small',
  revision: '761b726dd34fb83930e26aab4e9ac3899aa1fa78',   // commit fijado (main desde el 22-07-2025); nunca `main`
  dtype: 'q8' as const,                                  // → onnx/model_quantized.onnx
  archivos: {                                            // sha256 de cada archivo, tras la primera descarga
    'config.json': '',
    'tokenizer.json': '',
    'tokenizer_config.json': '',
    'special_tokens_map.json': '',
    'onnx/model_quantized.onnx': '',
  } as Record<string, string>,
  dims: 384,
  prefijoPasaje: 'passage: ',     // familia E5: obligatorio al indexar
  prefijoConsulta: 'query: ',     // familia E5: obligatorio al buscar
  maxCaracteres: 1500,            // por fragmento; muy por debajo de 512 tokens
  lote: 32,
  dirModelos: '.cache/modelos/',
  dirCache: '.cache/semantica/',
  excluir: ['_plantillas/', '_borradores/', '_adjuntos/'],   // además de los borradores y de las portadillas que solo listan
  umbralRelacionadas: null as number | null,   // se fija en 14.2 leyendo informes/similitudes.md, nunca a ojo
  umbralEnlace: null as number | null,
  version: 1,                     // súbelo si cambia el formato de cualquier salida
} as const;
