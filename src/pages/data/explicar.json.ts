import { EXPLAIN_CONTROLS, EXPLAIN_COPY, EXPLAIN_GUARDS, explainedTerms } from '../../domain/explain';

/* Lo que dice «Explicar». Llega la primera vez que se enciende. */
export const GET = () => new Response(JSON.stringify({ terms: explainedTerms(), controls: EXPLAIN_CONTROLS, guards: EXPLAIN_GUARDS, copy: EXPLAIN_COPY }), { headers: { 'Content-Type': 'application/json' } });
