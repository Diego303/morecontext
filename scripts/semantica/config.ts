// Contenido conectado (fase 14): ÚNICA fuente de verdad del modelo de embeddings y de lo que se genera con él.
// Si cambian el modelo, la revisión, el dtype o los prefijos, los vectores dejan de ser comparables:
// la caché de vectores se rehace sola, porque sus claves dependen de modelo, revisión, dtype y texto con su prefijo;
// `version` es el formato de las salidas: súbelo si lo cambias (no invalida la caché; para eso, borra .cache/semantica/).
export const SEMANTICA = {
  modelo: 'Xenova/multilingual-e5-small',
  revision: '761b726dd34fb83930e26aab4e9ac3899aa1fa78',   // commit fijado (main desde el 22-07-2025); nunca `main`
  dtype: 'q8' as const,                                  // → onnx/model_quantized.onnx
  archivos: {                                            // sha256 de cada archivo (los dos grandes coinciden con los LFS de Hugging Face)
    'config.json': 'cb99455288675345e1a4f411438d5d0adbba5fbd3a67ea4fb03c015433b996c1',
    'tokenizer.json': '0b44a9d7b51c3c62626640cda0e2c2f70fdacdc25bbbd68038369d14ebdf4c39',
    'tokenizer_config.json': 'a1d6bc8734a6f635dc158508bef000f8e2e5a759c7d92f984b2c86e5ff53425b',
    'special_tokens_map.json': 'd05497f1da52c5e09554c0cd874037a083e1dc1b9cfd48034d1c717f1afc07a7',
    'onnx/model_quantized.onnx': 'f80102d3f2a1229f387d3c81909990d8945513e347b0eab049f7de3c6f98c193',
  } as Record<string, string>,
  dims: 384,
  prefijoPasaje: 'passage: ',     // familia E5: obligatorio al indexar
  prefijoConsulta: 'query: ',     // familia E5: obligatorio al buscar
  maxCaracteres: 1500,            // por fragmento; muy por debajo de 512 tokens
  lote: 32,
  dirModelos: '.cache/modelos/',
  dirCache: '.cache/semantica/',
  excluir: ['_plantillas/', '_borradores/', '_adjuntos/'],   // además de los borradores y de las portadillas que solo listan
  umbralRelacionadas: 0.944 as number | null,  // p99 de los pares candidatos; elegido por el autor leyendo informes/similitudes.md (28-11-2026)
  maxApariciones: 10,            // veces que una misma página puede salir en todos los bloques (p95 con 0,944)
  umbralEnlace: 0.958 as number | null,        // p99,9: más alto que el de relacionadas; solo un aviso (pnpm sugerir:enlaces)
  version: 1,                     // súbelo si cambia el formato de cualquier salida
} as const;
