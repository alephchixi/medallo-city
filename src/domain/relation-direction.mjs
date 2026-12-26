// El sentido de una afirmación es independiente del sentido en que se recorre.
export const reciprocal = kind => kind === 'tension' || kind === 'analogy';
export const relationArrow = kind => reciprocal(kind) ? '↔' : '→';
