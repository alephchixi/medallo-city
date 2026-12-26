import type { APIRoute } from 'astro';
import resolver from '../domain/console-address.mjs?raw';

// El navegador ejecuta el mismo resolver antes de pintar y lee el fragmento de la dirección.
export const GET: APIRoute = () => new Response(
  // Sin los comentarios, que son del código y no de la página
  resolver.replace(/^export (?=function )/gm, '').replace(/^[ \t]*(?:\/\*[\s\S]*?\*\/|\/\/.*)\n/gm, '') +
  '\ntry { const target = consoleAddress(location.href, location.origin); if (target) location.replace(target); } catch {}\n',
  { headers: { 'Content-Type': 'text/javascript; charset=utf-8' } },
);
