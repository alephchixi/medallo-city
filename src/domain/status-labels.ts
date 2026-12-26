/* Estatutos y notas de alcance en un módulo propio, para que la consola no cargue todo el registro de
 * presentación; `presentation.ts` los reexporta sin cambio. */
export const STATUS_LABEL: Record<string, string> = {
  documented: 'Documentado',
  interpretation: '',
  'project-decision': '',
  'pending-verification': '',
  disputed: 'En disputa'
};

/* Límites junto a los rótulos conservados; */
export const NODE_SCOPE_NOTE: Readonly<Record<string, string>> = {
  "b05-parabellum": "La invención del ultrametal es una caracterización. Las etiquetas identifican una grabación de marzo de 1987; no prueban prioridad histórica.",
  "b06-innovacion": "El rótulo remite al concurso City of the Year de 2013. No acredita un ranking universal de innovación.",
  "cosmograma-hanan": "Arquetipos celestes pertenece al vocabulario del modelo. Hanan se usa como posición situada de escucha, sin jerarquía universal de personas o músicas."
};
