/* Qué entradas del Método abre cada versión al completarse. Una sola tabla para el modal, la Terminal y el build.
 * Los nombres son los anclajes del archivo (`t-log-NN`). */
export const METHOD_TRANCHES: readonly { version: string; pad: string; anchors: readonly string[] }[] = [
  { version: 'origen', pad: 'v0', anchors: ['t-log-00', 't-log-01', 't-log-02'] },
  { version: 'tacita-de-plata', pad: 'v0.1', anchors: ['t-log-03'] },
  { version: 'capital-industrial', pad: 'v0.2', anchors: ['t-log-04'] },
  { version: 'eterna-primavera', pad: 'v1.5', anchors: ['t-log-05'] },
  { version: 'medellin-de-las-nieves', pad: 'v2.0', anchors: ['t-log-06'] },
  { version: 'ciudad-podrida', pad: 'crash', anchors: ['t-log-07'] },
  { version: 'medellinnovation', pad: 'v3.0', anchors: ['t-log-08', 't-log-09', 't-log-10', 't-log-11'] },
];
/** Las piezas que ubican el Método en las capas y filtros de la consola; no son la llave que lo abre. */
export const METHOD_NODES = ['metodo-escucha', 'acerca'];
export const METHOD_BUNDLE = 'metodo';
