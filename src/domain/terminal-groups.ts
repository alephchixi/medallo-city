/* Grupos de la terminal, en el orden del índice y de sus filtros. Cada grupo es una página, /terminal/<clave>/;
 * `kinds` son los tipos de pieza que reúne (los acontecimientos, las fuentes y el log de método no son piezas). */
export const TERMINAL_GROUPS = [
  { key: 'versiones', label: 'versiones', kinds: ['origin', 'world', 'framework'], hint: 'la línea principal, de la v0 a la v3.0, y sus frameworks' },
  { key: 'pachaboard', label: 'pachaboard', kinds: ['kernel', 'kernel-component', 'kernel-pattern', 'glitch', 'hardware', 'gui', 'runtime'], hint: 'el kernel: Programa Medellín, CPU, zero-day bugs, glitches y hardware' },
  { key: 'chasis', label: 'chasis', kinds: ['territory'], hint: 'el soporte territorial: ríos, laderas, calles y subsuelo' },
  { key: 'dependencias', label: 'dependencias y APIs', kinds: ['external-model', 'external-kernel', 'io', 'api', 'api-gateway'], hint: 'el código foráneo: dependencias, kernels externos, I/O y APIs' },
  { key: 'mods', label: 'mods', kinds: ['mod'], hint: 'versiones que se bifurcan de otra' },
  { key: 'git', label: 'git', kinds: ['commit', 'state', 'distribution'], hint: 'commits, estados y distribuciones' },
  { key: 'elementos', label: 'elementos', kinds: ['element', 'cosmogram-plane'], hint: 'los cinco elementos y los planos del cosmograma' },
  { key: 'usuarios', label: 'usuarios', kinds: ['user-layer', 'profiling', 'user-profile', 'permissions', 'profile-tag'], hint: 'usuarios, perfilamiento, perfiles, permisos y etiquetas' },
  { key: 'entradas', label: 'entradas', kinds: ['concept', 'method'], hint: 'las entradas de cada versión y el método' },
  { key: 'acontecimientos', label: 'acontecimientos', kinds: [], hint: 'fechados, en orden cronológico' },
  { key: 'fuentes', label: 'fuentes', kinds: [], hint: 'por autoría, año y título, con dónde se citan' },
  { key: 'metodo', label: 'método', kinds: [], hint: 'el log de reversa, entrada por entrada' }
] as const;
export type TerminalGroup = (typeof TERMINAL_GROUPS)[number]['key'];
