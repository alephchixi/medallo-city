import { bootMachineConsole } from './machine-console';
import { bootVisor } from './navigator/visor-boot.js';
import { bootExperience } from './experience';

/**
 * Inicialización explícita de la consola:
 * 1. Carcasa, historial (`history.pushState`/`replaceState`), modales y bus.
 * 2. Visor, modos y oyentes de navegación (sin disparar todavía la ruta inicial).
 * 3. Decodificador, audio, móvil, Monitor y Bitácora.
 * 4. Restauración de la dirección inicial con todos los oyentes ya montados.
 */
export function bootConsole() {
  bootMachineConsole();
  const visor = bootVisor();
  bootExperience();
  visor.restoreInitial();
}
