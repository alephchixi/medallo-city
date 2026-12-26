import { defaultRepository as repo } from "../../graph/repository";
import { movedAnchors, terminalEntries, TERMINAL_GROUPS } from "../../graph/terminal";
import LOG from "../../texts/metodo/log-de-reversa.md?raw";
import { PIECE_TERMS, RELATION_TERMS, TERMINAL_HELP, TERMINAL_HELP_NOTE, TERMINAL_OPS, TERMINAL_OIR } from "../../domain/terminal-glossary";
export const GET = () =>
  new Response(
    JSON.stringify({
      // Nombre, título y búsqueda de cada archivo llegan con su llave (/data/codice/)
      entries: terminalEntries(repo, LOG).map(({ anchor, href, group, kind, decode }) => ({ anchor, href, group, kind, decode })),
      // Lo que se unió a otro registro, con el número que tenía
      moved: movedAnchors(repo),
      groups: TERMINAL_GROUPS,
      glossary: [...PIECE_TERMS, ...RELATION_TERMS],
      // La ayuda es texto y viaja como dato, no como JavaScript de la consola
      help: TERMINAL_HELP,
      helpNote: TERMINAL_HELP_NOTE,
      commands: [...TERMINAL_HELP.flatMap(([label]) => label.split(" · ").map(part => part.split(" ")[0])), "open", "whoami", "help", "play"],
      ops: TERMINAL_OPS,
      say: TERMINAL_OIR,
      messages: {
        concordanceUsage: 'Uso: concordancia <palabras> [campo=nota] [edicion=...] [voz=...]',
        concordanceEmpty: 'Sin coincidencias en las lecturas abiertas.',
        concordanceFailure: 'No se pudo cargar la concordancia. Repite el comando para reintentar.',
        listenMissing: 'listen: no hay una señal con «{}». Escribe decode para ver las que hay.',
        catLocked: 'archivo cifrado. Escucha las señales de su versión para abrirlo.',

        unknownRoute: "ruta: se necesitan dos piezas decodificadas. Uso: ruta b04 b05",
        routeFailure: "No se pudo calcular la ruta. Vuelve a intentarlo.",
        guideFailure: "La guía no llegó. Vuelve a intentarlo.",
        locked: "Archivo cifrado. Escucha las señales de su versión para abrirlo.",
        pending: "Cargando el texto…",
        empty: "No hay archivos con estos filtros.",
        moreHits: "{} más en Directorios.",
        moreShut: "{} más sin decodificar en Directorios.",
        hear: "Oír",
        inName: "coincide en su nombre",
        inText: "coincide en su texto",
        sealedHit: "Sin decodificar, en {0}: {1}",
        nothing: "Nada coincide con «{}».",
        near: "Nombres parecidos:",
        noIndex: "El texto completo no llegó. Se buscó solo en los nombres; repite la búsqueda para reintentar.",
        corrected: "Nada con «{0}». Se busca «{1}».",
        loose: "Ningún texto reúne todas las palabras. Estos tienen alguna.",
        outside: "Fuera de {0} hay {1} más.",
        everywhere: "Buscar en todo",
        layer: "la capa puesta",
        manual: "man · el glosario entero",
        manualEmpty: "Esa palabra no está en el glosario.",
      },
      totals: {
        piezas: repo.getAllNodes().length,
        conexiones: repo.getAllRelations().length,
        afirmaciones: repo.getAllClaims().length,
        fuentes: repo.getAllSources().length,
        acontecimientos: repo.getISCExtension()?.events.length ?? 0,
      },
    }),
    { headers: { "Content-Type": "application/json" } },
  );
