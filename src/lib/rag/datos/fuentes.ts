// Catálogo de fuentes de la portada /rag/. Cada cifra apunta a una de estas, comprobada en su fuente primaria
// (registro de la comprobación: TMP/rag/cifras.md, fuera del repositorio). Mismo tipo que harness.
import type { Fuente } from '../../harness/datos/fuentes';

export type { Fuente };
const f = (titulo: string, url: `https://${string}`): Fuente => ({ titulo, url });

export const F = {
  // Anthropic
  contextual: f('Introducing Contextual Retrieval (Anthropic, 2024)', 'https://www.anthropic.com/news/contextual-retrieval'),
  multiagente: f('How we built our multi-agent research system (Anthropic, 2025)', 'https://www.anthropic.com/engineering/multi-agent-research-system'),
  codigoMcp: f('Code execution with MCP (Anthropic, 2025)', 'https://www.anthropic.com/engineering/code-execution-with-mcp'),
  agentes: f('Building effective agents (Anthropic, 2024)', 'https://www.anthropic.com/engineering/building-effective-agents'),
  contextoLargo: f('Consejos para contexto largo (documentación de Claude)', 'https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/long-context-tips'),
  // artículos
  lewis: f('Lewis et al., Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks (NeurIPS 2020)', 'https://arxiv.org/abs/2005.11401'),
  gao: f('Gao et al., Retrieval-Augmented Generation for Large Language Models: A Survey (2023)', 'https://arxiv.org/abs/2312.10997'),
  ovadia: f('Ovadia et al., Fine-Tuning or Retrieval? (EMNLP 2024)', 'https://aclanthology.org/2024.emnlp-main.15'),
  barnett: f('Barnett et al., Seven Failure Points When Engineering a RAG System (2024)', 'https://arxiv.org/abs/2401.05856'),
  rrf: f('Cormack, Clarke y Büttcher, Reciprocal Rank Fusion (SIGIR 2009)', 'https://plg.uwaterloo.ca/~gvcormac/cormacksigir09-rrf.pdf'),
  parsebench: f('ParseBench (2026)', 'https://arxiv.org/abs/2604.08538'),
  liu: f('Liu et al., Lost in the Middle (TACL 2023)', 'https://arxiv.org/abs/2307.03172'),
  raguard: f('RAGuard, Worse than Zero-shot? (2025)', 'https://arxiv.org/abs/2502.16101'),
  nvidia: f('NVIDIA, Enterprise RAG Retrieval: Accuracy, Performance and Cost Efficiency', 'https://docs.nvidia.com/enterprise-reference-architectures/enterprise-rag-retrieval-scaling-and-sizing-guide/latest/rag-retrieval-accuracy-performance.html'),
  browsecomp: f('BrowseComp-Plus (2025)', 'https://arxiv.org/abs/2508.06600'),
  claudeCode: f('Building Claude Code with Boris Cherny (The Pragmatic Engineer, 2026)', 'https://newsletter.pragmaticengineer.com/p/building-claude-code-with-boris-cherny'),
  suficiente: f('Sufficient Context (Google Research, ICLR 2025)', 'https://arxiv.org/abs/2411.06037'),
  suficienteBlog: f('Deeper insights into RAG: the role of sufficient context (Google Research)', 'https://research.google/blog/deeper-insights-into-retrieval-augmented-generation-the-role-of-sufficient-context/'),
  willison: f('Simon Willison, The lethal trifecta for AI agents (2025)', 'https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/'),
  reglaDeDos: f('Meta, Agents Rule of Two (2025)', 'https://ai.meta.com/blog/practical-ai-agent-security/'),
  owaspVectores: f('OWASP, LLM08:2025 Vector and Embedding Weaknesses', 'https://genai.owasp.org/llmrisk/llm082025-vector-and-embedding-weaknesses/'),
  vec2text: f('Morris et al., Text Embeddings Reveal (Almost) As Much As Text (EMNLP 2023)', 'https://arxiv.org/abs/2310.06816'),
  legal: f('Magesh et al., Hallucination-Free? (Stanford, 2024)', 'https://arxiv.org/abs/2405.20362'),
  bright: f('BRIGHT (2024)', 'https://arxiv.org/abs/2407.12883'),
  ragMcp: f('RAG-MCP (2025)', 'https://arxiv.org/abs/2505.03275'),
  clashEval: f('ClashEval (Stanford, 2024)', 'https://arxiv.org/abs/2404.10198'),
  financeBench: f('FinanceBench (2023)', 'https://arxiv.org/abs/2311.11944'),
  limit: f('On the Theoretical Limitations of Embedding-Based Retrieval (Google DeepMind, ICLR 2026)', 'https://arxiv.org/abs/2508.21038'),
} satisfies Record<string, Fuente>;
