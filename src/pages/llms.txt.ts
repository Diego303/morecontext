// llms.txt (formato de llmstxt.org): índice de MoreContext para agentes, con cada página en su versión Markdown.
import type { APIRoute } from 'astro';
import { textoLlms } from '../lib/llms';

export const GET: APIRoute = async () =>
  new Response(await textoLlms(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
