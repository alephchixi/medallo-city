import metodo from '../../texts/metodo/log-de-reversa.md?raw';

export const GET = () => new Response(metodo, {
  headers: { 'Content-Type': 'text/plain; charset=utf-8' },
});
