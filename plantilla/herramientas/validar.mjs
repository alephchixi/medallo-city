// npm run validar [-- otro.json]
import { archivoDelGrafo, leer } from './ciudad.mjs';
const archivo = archivoDelGrafo(process.argv[2]), { g, errores, avisos } = leer(archivo);
for (const x of errores) console.error('Falta: ' + x);
for (const x of avisos) console.log('Aviso: ' + x);
if (errores.length) { console.error(`\n${errores.length} ${errores.length === 1 ? 'cosa' : 'cosas'} por arreglar en ${archivo}.`); process.exit(1); }
console.log(`${g.titulo}: ${g.versiones.length} versiones, ${g.senales.length} señales, ${g.piezas.length} piezas, ${g.conexiones.length} conexiones y ${g.fuentes.length} fuentes. Todo en su lugar.`);
