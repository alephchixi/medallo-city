// El texto en que busca la consola. Se pide al buscar, no al entrar.
import { defaultRepository as repo } from '../../graph/repository';
import { searchIndex } from '../../graph/search-index';
import LOG from '../../texts/metodo/log-de-reversa.md?raw';
export const GET = () => new Response(JSON.stringify(searchIndex(repo, LOG)), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
