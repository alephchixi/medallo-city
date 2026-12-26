// El segundo archivo. Los moldes del detalle fino, empaquetados como la escena, y sus reglas: [primer molde,
// cuántos moldes, copias, paso x, y, z, giro alrededor de z, centro x, y]. La consola lo pide después de dibujar
// la máquina por primera vez y arma las copias; el teléfono dibuja una de cada dos.
import { espina, packVolumes } from "../../graph/navigator-pack";
export const GET = () => {
  const s = espina();

  return new Response(JSON.stringify({ ...packVolumes(s.detail), rules: s.rules, ...(s.seeds?.length ? { seeds: s.seeds } : {}) }), { headers: { "Content-Type": "application/json; charset=utf-8" } });
};
