/* La capa documentada (`src/data/flows.ts`) que corresponde a cada circulación del Decodificador. Los cuatro
 * transportes comparten una sola capa y el panel lo dice. Datos, petróleo y nieve no tienen conexiones
 * documentadas: solo corren en la máquina. */
export const CIRCULATION_LAYER: Readonly<Record<string, string>> = {
  water: 'agua', money: 'dinero', gold: 'oro', blood: 'sangre', energy: 'luz', fire: 'fuego', smoke: 'humo',
  rail: 'transporte', road: 'transporte', metro: 'transporte', mule: 'transporte'
};
