// Las palabras de la consola.
export interface GlossaryEntry {
  id: string; family: string; term: string; aliases: string[]; technicalOrSituatedMeaning: string; projectUse: string; limits: string; situatedReception?: string;
  keys: string[]; kinds?: string[]; match?: string[]; exampleNodeIds: string[]; definitionStatus: string; status: string; basis: string; provenance: string;
  definitionClaimIds?: string[]; applicationStatus?: string;
}
export const SEED_GLOSSARY: GlossaryEntry[] = [
 {
  "id": "glossary-navigator",
  "family": "el-aparato",
  "term": "Medallo City Navigator",
  "aliases": [],
  "technicalOrSituatedMeaning": "Esta consola: el aparato con que la ciudad se oye, se lee y se mira.",
  "projectUse": "Tiene tres módulos: la Terminal para leer, el Visor para mirar y el Decodificador para oír.",
  "limits": "",
  "keys": [
   "navigator",
   "medallo-city-navigator"
  ],
  "match": [
   "Navigator"
  ],
  "exampleNodeIds": [
   "kernel",
   "metodo-escucha"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-visaje-decoder",
  "family": "el-aparato",
  "term": "Visaje Decoder",
  "aliases": [],
  "technicalOrSituatedMeaning": "Lo que hace el aparato: decodificar el visaje, mostrar qué corre debajo de lo que la ciudad aparenta.",
  "projectUse": "Medellín llega en cifra, y cada señal que se oye abre una parte.",
  "limits": "",
  "keys": [
   "visaje-decoder",
   "decoder"
  ],
  "match": [
   "Visaje Decoder"
  ],
  "exampleNodeIds": [
   "k03",
   "metodo-escucha"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-signal",
  "family": "el-aparato",
  "term": "Señal",
  "aliases": [],
  "technicalOrSituatedMeaning": "Un sonido que trae información.",
  "projectUse": "Cada grabación del Decodificador, sea canción, voz o corte: guarda un texto y lo suelta cuando se oye.",
  "limits": "",
  "keys": [
   "senal",
   "senales"
  ],
  "match": [
   "cada señal",
   "tres señales"
  ],
  "exampleNodeIds": [
   "metodo-escucha"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-decode",
  "family": "el-aparato",
  "term": "Decodificar",
  "aliases": [
   "Cifra"
  ],
  "technicalOrSituatedMeaning": "Volver legible lo que está en clave.",
  "projectUse": "Aquí se hace oyendo: quedarse en una señal abre su texto. Lo que falta por oír sigue en cifra.",
  "limits": "",
  "keys": [
   "decodificar",
   "cifra",
   "descifrar"
  ],
  "match": [
   "decodificar",
   "en cifra"
  ],
  "exampleNodeIds": [
   "metodo-escucha"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-piece",
  "family": "el-aparato",
  "term": "Pieza",
  "aliases": [],
  "technicalOrSituatedMeaning": "Cada parte de un aparato que se puede señalar con el dedo.",
  "projectUse": "Un río, un barrio, una regla o una palabra: todo lo que se toca en el Visor y se lee en la Terminal.",
  "limits": "",
  "keys": [
   "pieza",
   "piezas"
  ],
  "exampleNodeIds": [
   "k03",
   "territorio-rio-medellin"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-connection",
  "family": "el-aparato",
  "term": "Conexión",
  "aliases": [],
  "technicalOrSituatedMeaning": "Lo que une dos piezas.",
  "projectUse": "Cada una tiene un tipo, como fork, tensión o circula, y una frase que dice por qué están unidas.",
  "limits": "",
  "keys": [
   "conexion",
   "conexiones"
  ],
  "exampleNodeIds": [
   "kernel",
   "b02"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-fiche",
  "family": "el-aparato",
  "term": "Ficha",
  "aliases": [
   "Lectura de una pieza"
  ],
  "technicalOrSituatedMeaning": "Lo que se sabe de una pieza, puesto siempre en el mismo orden.",
  "projectUse": "Qué es, qué se oye en ella, su relato, sus afirmaciones con cita, sus conexiones, sus fuentes y hasta dónde llegan.",
  "limits": "",
  "keys": [
   "ficha",
   "fichas"
  ],
  "exampleNodeIds": [
   "b01",
   "kernel"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-journey",
  "family": "el-aparato",
  "term": "Ruta",
  "aliases": [
   "Recorrido"
  ],
  "technicalOrSituatedMeaning": "Un camino de pieza en pieza, siguiendo sus conexiones.",
  "projectUse": "En la Terminal, «ruta» y dos nombres buscan el más corto y dicen qué une cada paso.",
  "limits": "Que haya camino entre dos piezas no prueba que una sea causa de la otra.",
  "keys": [
   "ruta",
   "recorrido",
   "recorridos"
  ],
  "exampleNodeIds": [
   "b02",
   "b06",
   "glitches"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-filter",
  "family": "el-aparato",
  "term": "Filtro y capa",
  "aliases": [
   "Filtro",
   "Capa"
  ],
  "technicalOrSituatedMeaning": "Una manera de dejar a la vista unas cosas y apagar las demás.",
  "projectUse": "«Filtros» elige familias en la vista abierta; «Capa» hace una misma pregunta en Circuito, Historial y Terminal.",
  "limits": "Lo que se apaga sigue ahí: filtrar no borra nada.",
  "keys": [
   "filtro",
   "filtros",
   "capa",
   "capas"
  ],
  "exampleNodeIds": [
   "kernel",
   "territorio"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-git",
  "family": "el-tiempo",
  "term": "Git",
  "aliases": [],
  "technicalOrSituatedMeaning": "Un programa que guarda la historia de un proyecto: cada cambio queda anotado y se puede volver a él.",
  "projectUse": "El Historial lee así a Medellín, con versiones, ramas y cambios fechados. Es la vista del tiempo.",
  "limits": "",
  "keys": [
   "git"
  ],
  "match": [
   "Git"
  ],
  "exampleNodeIds": [
   "b01",
   "b05"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "git-glossary",
  "provenance": ""
 },
 {
  "id": "glossary-version",
  "family": "el-tiempo",
  "term": "Versión",
  "aliases": [],
  "technicalOrSituatedMeaning": "En software, un estado de un programa, con su número.",
  "projectUse": "Una manera de correr la ciudad, de la v0 a la v3.0. Conviven: ninguna borra a la anterior.",
  "limits": "La numeración es propia y salta de v0.2 a v1.5. Una versión no fecha el nacimiento ni la muerte de la ciudad.",
  "keys": [
   "version",
   "versiones",
   "v"
  ],
  "kinds": [
   "versión"
  ],
  "match": [
   "esta versión",
   "cada versión",
   "una versión de la ciudad",
   "de una versión",
   "las versiones",
   "versiones anteriores"
  ],
  "exampleNodeIds": [
   "b01",
   "b02",
   "b03",
   "b04",
   "b07"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-init",
  "family": "el-tiempo",
  "term": "INIT",
  "aliases": [
   "Versión de origen"
  ],
  "technicalOrSituatedMeaning": "La orden de Git que empieza una historia y guarda su primer estado.",
  "projectUse": "El Sitio de Aná, la v0: donde esta lectura empieza a contar, agrícola, indígena y colonial.",
  "limits": "No es el año cero del valle ni la fecha en que empezó a poblarse.",
  "keys": [
   "init",
   "origen",
   "v0"
  ],
  "kinds": [
   "origen"
  ],
  "match": [
   "INIT"
  ],
  "exampleNodeIds": [
   "init-ana-metellinum"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-commit",
  "family": "el-tiempo",
  "term": "Commit",
  "aliases": [],
  "technicalOrSituatedMeaning": "En Git, un cambio guardado con su fecha y su mensaje.",
  "projectUse": "Una intervención que cambió la ciudad y se puede fechar, como el Ferrocarril, EPM, la industria del disco o la Feria de las Flores.",
  "limits": "Cada uno reúne varios acontecimientos, y cada acontecimiento tiene su propia fecha.",
  "keys": [
   "commit",
   "commits"
  ],
  "kinds": [
   "commit"
  ],
  "match": [
   "commit",
   "commits"
  ],
  "exampleNodeIds": [
   "b02-ferrocarril",
   "b02-epm"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "git-glossary",
  "provenance": ""
 },
 {
  "id": "glossary-branch",
  "family": "el-tiempo",
  "term": "Rama",
  "aliases": [
   "Branch"
  ],
  "technicalOrSituatedMeaning": "En Git, una línea de cambios que se separa de la principal y sigue por su cuenta.",
  "projectUse": "Cada mod abre una desde su versión, como MedaYork o Medetroit.",
  "limits": "Estar en la misma rama no prueba que una cosa venga de la otra.",
  "keys": [
   "rama",
   "ramas",
   "branch",
   "main"
  ],
  "match": [
   "branch"
  ],
  "exampleNodeIds": [
   "mod-medayork",
   "mod-medetroit"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "git-glossary",
  "provenance": ""
 },
 {
  "id": "glossary-merge",
  "family": "el-tiempo",
  "term": "Merge",
  "aliases": [
   "Fusión"
  ],
  "technicalOrSituatedMeaning": "En Git, juntar dos ramas en una.",
  "projectUse": "Se le dice así a una fusión de la ciudad solo cuando se sabe qué se junta y hasta dónde.",
  "limits": "Juntar no hace desaparecer las diferencias.",
  "keys": [
   "merge",
   "fusion"
  ],
  "match": [
   "merge",
   "merges"
  ],
  "exampleNodeIds": [
   "k06"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "git-glossary",
  "provenance": ""
 },
 {
  "id": "glossary-fork",
  "family": "el-tiempo",
  "term": "Fork ch’ixi",
  "aliases": [
   "Fork"
  ],
  "technicalOrSituatedMeaning": "En el software libre, una copia de un proyecto que toma su propio camino.",
  "projectUse": "Un código de afuera que la ciudad copia y pone a hacer otra cosa, sin borrar de dónde vino. Aranjuez reescribe Nueva York para su barrio.",
  "limits": "Ni calco ni mezcla pareja: la diferencia se queda.",
  "keys": [
   "fork",
   "forks",
   "fork-chixi",
   "bifurcacion"
  ],
  "match": [
   "fork",
   "forks"
  ],
  "exampleNodeIds": [
   "mod-guayaquil",
   "mod-el-poblado"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-framework",
  "family": "el-tiempo",
  "term": "Framework",
  "aliases": [],
  "technicalOrSituatedMeaning": "En software, un armazón ya hecho sobre el que se monta un programa.",
  "projectUse": "El lema o la imagen con que cada versión se organiza y se presenta: La Tacita de Plata, Plata o plomo, el Valle del Software.",
  "limits": "Un lema no es una política cumplida.",
  "keys": [
   "framework",
   "frameworks"
  ],
  "kinds": [
   "framework"
  ],
  "match": [
   "framework",
   "frameworks"
  ],
  "exampleNodeIds": [
   "framework-b01",
   "framework-b05",
   "framework-b07"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-dependency",
  "family": "el-tiempo",
  "term": "Dependencia",
  "aliases": [
   "Librería"
  ],
  "technicalOrSituatedMeaning": "En software, código ajeno que un programa necesita para correr.",
  "projectUse": "Las ciudades en que Medellín se mira y con las que se programa: Metellinum, New York, Detroit, Miami y Silicon Valley.",
  "limits": "Parecerse a una ciudad no prueba que algo haya venido de ella.",
  "keys": [
   "dependencia",
   "dependencias",
   "libreria",
   "librerias"
  ],
  "kinds": [
   "dependencia"
  ],
  "match": [
   "dependencia",
   "dependencias"
  ],
  "exampleNodeIds": [
   "ext-metellinum",
   "ext-new-york",
   "ext-detroit",
   "ext-miami-dependency",
   "ext-silicon-valley"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-mod",
  "family": "el-tiempo",
  "term": "Mod",
  "aliases": [],
  "technicalOrSituatedMeaning": "Una modificación hecha sobre un programa que ya existe, como en los videojuegos.",
  "projectUse": "Un barrio, una comunidad o un sueño de ciudad que se abre desde una versión sin reemplazarla.",
  "limits": "El nombre de un mod puede ser de esta lectura y no de la historia.",
  "keys": [
   "mod",
   "mods"
  ],
  "kinds": [
   "mod"
  ],
  "match": [
   "mod",
   "mods"
  ],
  "exampleNodeIds": [
   "mod-guayaquil",
   "mod-el-poblado",
   "mod-ciudad-primavera"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-patch",
  "family": "el-tiempo",
  "term": "Parche",
  "aliases": [
   "Patch"
  ],
  "technicalOrSituatedMeaning": "En software, un arreglo pequeño que cambia un programa sin reemplazarlo.",
  "projectUse": "Los parches cívicos de Medallo City: sellos, marcas y festivales que ajustan la imagen y dejan el código como está.",
  "limits": "Un parche no repara lo que tapa.",
  "keys": [
   "parche",
   "parches",
   "patch"
  ],
  "match": [
   "parche cívico",
   "parches cívicos"
  ],
  "exampleNodeIds": [
   "b06-parches-civicos"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-distribution",
  "family": "el-tiempo",
  "term": "Distribución",
  "aliases": [],
  "technicalOrSituatedMeaning": "En software, un programa ya empaquetado, listo para repartir.",
  "projectUse": "Lo que la ciudad empaqueta y pone a circular: marcas, festivales, el reggaetón pop, la guaracha.",
  "limits": "",
  "keys": [
   "distribucion",
   "distribuciones"
  ],
  "kinds": [
   "distribución"
  ],
  "exampleNodeIds": [
   "b06-pop",
   "b06-made-in-medellin",
   "b06-guaracha"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-state",
  "family": "el-tiempo",
  "term": "Estado del sistema",
  "aliases": [
   "Estado"
  ],
  "technicalOrSituatedMeaning": "Cómo está un sistema entero en un momento dado: corriendo, dañado, caído.",
  "projectUse": "Hay tres con ficha propia: el corrupted state, el crash y el reboot.",
  "limits": "",
  "keys": [
   "estado",
   "estados",
   "corrupted-state"
  ],
  "kinds": [
   "estado"
  ],
  "match": [
   "corrupted state"
  ],
  "exampleNodeIds": [
   "b05-corrupted-state",
   "b05-crash",
   "b06-reboot"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-crash",
  "family": "el-tiempo",
  "term": "Crash",
  "aliases": [],
  "technicalOrSituatedMeaning": "La caída de un programa que deja de responder.",
  "projectUse": "Mierdallo: el punto en que la promesa de futuro ya no sostiene a la ciudad.",
  "limits": "No quiere decir que Medellín entera se apagara.",
  "keys": [
   "crash"
  ],
  "match": [
   "crash"
  ],
  "exampleNodeIds": [
   "b05",
   "b05-crash"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-reboot",
  "family": "el-tiempo",
  "term": "Reboot",
  "aliases": [
   "Reinicio"
  ],
  "technicalOrSituatedMeaning": "Volver a arrancar un sistema después de una falla.",
  "projectUse": "El relato de una ciudad que se recompone después del crash.",
  "limits": "Reiniciar no limpia los daños ni borra las versiones anteriores.",
  "keys": [
   "reboot",
   "reinicio"
  ],
  "match": [
   "reboot"
  ],
  "exampleNodeIds": [
   "b06-reboot"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-pachaboard",
  "family": "la-placa",
  "term": "Pachaboard",
  "aliases": [
   "Placa madre"
  ],
  "technicalOrSituatedMeaning": "Palabra armada aquí con pacha, el tiempo-espacio andino, y motherboard, la placa madre a la que se conecta todo en una computadora.",
  "projectUse": "El centro del código: el Programa Medellín, la CPU, la RAM, los zero-day bugs y, pegados por fuera, los glitches.",
  "limits": "Estar en el centro del dibujo no la vuelve causa de todo.",
  "keys": [
   "pachaboard",
   "placa-madre",
   "placa"
  ],
  "kinds": [
   "placa madre",
   "componente del Pachaboard"
  ],
  "match": [
   "Pachaboard"
  ],
  "exampleNodeIds": [
   "kernel"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-kernel",
  "family": "la-placa",
  "term": "Kernel",
  "aliases": [
   "Núcleo"
  ],
  "technicalOrSituatedMeaning": "El corazón de un sistema operativo: reparte los recursos y decide qué corre.",
  "projectUse": "El de Medellín es el Pachaboard. Cada ciudad importada trae el suyo.",
  "limits": "No todo pasa por el centro.",
  "keys": [
   "kernel",
   "kernels",
   "nucleo"
  ],
  "match": [
   "kernel",
   "kernels"
  ],
  "exampleNodeIds": [
   "kernel",
   "kext-detroit",
   "kext-miami"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-external-kernel",
  "family": "la-placa",
  "term": "Kernel externo",
  "aliases": [],
  "technicalOrSituatedMeaning": "El corazón de un sistema ajeno.",
  "projectUse": "Lo que hace andar a una ciudad importada, dicho en tres elementos.",
  "limits": "",
  "keys": [
   "kernel-externo",
   "kext"
  ],
  "kinds": [
   "kernel externo"
  ],
  "match": [
   "kernel externo",
   "kernels externos"
  ],
  "exampleNodeIds": [
   "kext-detroit",
   "kext-new-york",
   "kext-miami"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-input-output",
  "family": "la-placa",
  "term": "I/O",
  "aliases": [
   "Entrada y salida"
  ],
  "technicalOrSituatedMeaning": "Entrada y salida: por donde una computadora recibe y entrega.",
  "projectUse": "Lo que manda la ciudad importada y lo que la calle le devuelve: Calle, Lealtad y Hip-Hop frente a la Nueva York de rascacielos.",
  "limits": "El intercambio tiene más sentidos que la flecha con que se dibuja.",
  "keys": [
   "io",
   "i/o"
  ],
  "kinds": [
   "I/O"
  ],
  "match": [
   "I/O"
  ],
  "exampleNodeIds": [
   "io-miami",
   "io-detroit"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-kernel-pattern",
  "family": "la-placa",
  "term": "Patrón del kernel",
  "aliases": [],
  "technicalOrSituatedMeaning": "Una operación que un sistema repite sin que nadie se la pida cada vez.",
  "projectUse": "Las reglas, los verbos y las tensiones que el Pachaboard corre en todas las versiones, como Limpieza, Extracción o Convite.",
  "limits": "",
  "keys": [
   "patron",
   "patrones"
  ],
  "kinds": [
   "patrón del kernel"
  ],
  "exampleNodeIds": [
   "cpu-extraccion",
   "k06"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-program",
  "family": "la-placa",
  "term": "Programa Medellín",
  "aliases": [
   "Programa"
  ],
  "technicalOrSituatedMeaning": "Un programa es la lista de órdenes que una computadora ejecuta.",
  "projectUse": "Seis reglas que la ciudad vuelve a correr en cada versión: Patriarcado, Comercio, Capitalidad, Limpieza, Éxito y Norte.",
  "limits": "Que una regla se repita no la vuelve la esencia de nadie.",
  "keys": [
   "programa",
   "programa-medellin"
  ],
  "match": [
   "Programa Medellín"
  ],
  "exampleNodeIds": [
   "programa-medellin"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-algorithm",
  "family": "la-placa",
  "term": "Algoritmo",
  "aliases": [],
  "technicalOrSituatedMeaning": "Una lista de pasos para llegar a un resultado.",
  "projectUse": "El orden en que la ciudad aplica sus reglas: qué hace, a quién perfila, qué intercambia.",
  "limits": "Aquí nada calcula ni predice a personas reales.",
  "keys": [
   "algoritmo",
   "algoritmos"
  ],
  "match": [
   "algoritmo",
   "algoritmos"
  ],
  "exampleNodeIds": [
   "cpu",
   "perfilamiento"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-cpu",
  "family": "la-placa",
  "term": "CPU",
  "aliases": [
   "Procesador"
  ],
  "technicalOrSituatedMeaning": "El procesador: la parte de una computadora que ejecuta las órdenes.",
  "projectUse": "Seis verbos con que la ciudad hace lo que su programa manda: acelerar, blanquear, elevar, extraer, destruir y fabricar.",
  "limits": "Son verbos para leer; no miden ninguna fuerza social.",
  "keys": [
   "cpu",
   "procesador"
  ],
  "match": [
   "CPU"
  ],
  "exampleNodeIds": [
   "cpu",
   "cpu-fabricacion",
   "cpu-destruccion"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-ram",
  "family": "la-placa",
  "term": "RAM",
  "aliases": [
   "Memoria de trabajo"
  ],
  "technicalOrSituatedMeaning": "La memoria de trabajo: lo que una computadora tiene presente mientras corre.",
  "projectUse": "El centro de la placa, Taypi ch’ixi-chhixi, donde las reglas, los verbos y las tensiones están presentes a la vez, sin resolverse.",
  "limits": "La memoria andina no es electrónica: la RAM le presta un esquema parcial.",
  "keys": [
   "ram",
   "memoria"
  ],
  "match": [
   "RAM"
  ],
  "exampleNodeIds": [
   "k06"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-zero-day",
  "family": "la-placa",
  "term": "Zero-day bugs",
  "aliases": [
   "Bugs"
  ],
  "technicalOrSituatedMeaning": "En seguridad informática, una falla que el fabricante no conoce y que por eso no tiene arreglo todavía.",
  "projectUse": "Seis tensiones que estaban desde el arranque y le contestan al programa por dentro: Matrifocalidad, Convite, Pueblo grande, Picardía, Despecho y Terruño.",
  "limits": "La falla es del programa; a ninguna comunidad se le dice bug.",
  "keys": [
   "zero-day",
   "zero-day-bugs",
   "bug",
   "bugs"
  ],
  "match": [
   "zero-day bugs",
   "zero-day bug",
   "zero-day",
   "zero day bugs"
  ],
  "exampleNodeIds": [
   "zero-day-bugs"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-exploit",
  "family": "la-placa",
  "term": "Exploit",
  "aliases": [],
  "technicalOrSituatedMeaning": "La maña que aprovecha una falla para que un programa haga otra cosa.",
  "projectUse": "No-Futuro y las prácticas que encuentran paso dentro del orden que las encierra.",
  "limits": "No toda maña libera, y nombrarla no celebra el daño.",
  "keys": [
   "exploit",
   "exploits"
  ],
  "match": [
   "exploit",
   "exploits"
  ],
  "exampleNodeIds": [
   "b05-no-futuro"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-psu",
  "family": "la-placa",
  "term": "PSU",
  "aliases": [
   "Fuente de poder"
  ],
  "technicalOrSituatedMeaning": "La fuente de poder: reparte la energía entre las piezas de una computadora.",
  "projectUse": "Agua, Fuego, Tierra, Aire y Éter abastecen el Pachaboard y la GPU.",
  "limits": "Es una energía simbólica; la de los embalses se lee aparte, con sus fuentes.",
  "keys": [
   "psu",
   "fuente-de-poder"
  ],
  "match": [
   "PSU"
  ],
  "exampleNodeIds": [
   "psu"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-element",
  "family": "la-placa",
  "term": "Elemento",
  "aliases": [],
  "technicalOrSituatedMeaning": "Cada una de las materias con que se ha imaginado hecho el mundo.",
  "projectUse": "Agua, Fuego, Tierra, Aire y Éter: los cinco que alimentan la PSU y tiñen cada versión. Son otra cosa que las circulaciones.",
  "limits": "",
  "keys": [
   "elemento",
   "elementos"
  ],
  "kinds": [
   "elemento"
  ],
  "exampleNodeIds": [
   "elemento-agua",
   "elemento-fuego",
   "elemento-tierra"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-gpu",
  "family": "la-placa",
  "term": "GPU",
  "aliases": [],
  "technicalOrSituatedMeaning": "El procesador de imágenes: calcula lo que se ve en la pantalla.",
  "projectUse": "El Meridiano psicotrópico: lo enteógeno, las drogas y las visiones con que la ciudad se imagina.",
  "limits": "Cada planta, cada droga y cada relato conserva su historia y su fuente.",
  "keys": [
   "gpu",
   "meridiano"
  ],
  "match": [
   "GPU"
  ],
  "exampleNodeIds": [
   "runtime-meridiano",
   "k03"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-gui",
  "family": "la-placa",
  "term": "Visaje / GUI",
  "aliases": [
   "GUI",
   "Interfaz gráfica"
  ],
  "technicalOrSituatedMeaning": "La GUI es la interfaz gráfica: lo que se ve y se toca de un programa.",
  "projectUse": "El Visaje: aparentar una cosa cuando se es otra. Es la cara que la ciudad pone y con la que lee a quien llega.",
  "limits": "Lo que una cara deja leer no define a nadie.",
  "keys": [
   "gui",
   "visaje",
   "interfaz-grafica"
  ],
  "kinds": [
   "interfaz gráfica"
  ],
  "match": [
   "GUI",
   "visaje"
  ],
  "exampleNodeIds": [
   "k03",
   "perfilamiento"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-hardware",
  "family": "la-placa",
  "term": "Hardware",
  "aliases": [],
  "technicalOrSituatedMeaning": "La parte de una computadora que se puede tocar.",
  "projectUse": "El valle, los cuerpos, las obras y la energía que sostienen la ciudad.",
  "limits": "Un río o una persona no se cambian como una pieza.",
  "keys": [
   "hardware"
  ],
  "kinds": [
   "hardware"
  ],
  "match": [
   "hardware"
  ],
  "exampleNodeIds": [
   "territorio",
   "psu"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-software",
  "family": "la-placa",
  "term": "Software",
  "aliases": [],
  "technicalOrSituatedMeaning": "Las órdenes que corren en una computadora: lo que no se toca y la hace andar.",
  "projectUse": "Reglas, operaciones, APIs y programas de la ciudad.",
  "limits": "No toda costumbre es código ni toda norma es una orden.",
  "keys": [
   "software"
  ],
  "match": [
   "software"
  ],
  "exampleNodeIds": [
   "programa-medellin",
   "perfilamiento"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-firmware",
  "family": "la-placa",
  "term": "Firmware",
  "aliases": [],
  "technicalOrSituatedMeaning": "Órdenes grabadas en el aparato mismo, que siguen ahí aunque cambie el programa.",
  "projectUse": "Las reglas que se quedaron en el suelo de la ciudad, como la segregación desde 1676.",
  "limits": "Decir que una tradición o un pueblo viene así de fábrica pide argumento y fuente.",
  "keys": [
   "firmware"
  ],
  "match": [
   "firmware"
  ],
  "exampleNodeIds": [
   "programa-medellin"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-runtime",
  "family": "la-placa",
  "term": "Runtime",
  "aliases": [],
  "technicalOrSituatedMeaning": "Las condiciones en que corre un programa: dónde está y qué tiene a mano.",
  "projectUse": "Los tres planos del cosmograma, Hanan, Kay y Uku Pacha, leídos como tres maneras de correr la misma ciudad.",
  "limits": "Los pachas conservan su nombre y no son la Virtual Machine.",
  "keys": [
   "runtime"
  ],
  "match": [
   "runtime"
  ],
  "exampleNodeIds": [
   "runtime-meridiano"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-virtual-machine",
  "family": "la-placa",
  "term": "Virtual Machine",
  "aliases": [
   "VM",
   "Máquina virtual"
  ],
  "technicalOrSituatedMeaning": "Una computadora hecha de software que corre dentro de otra.",
  "projectUse": "Medallo City: la ciudad de la imagen, que corre encima de la ciudad física y de sus versiones anteriores.",
  "limits": "Debajo sigue estando el hardware: el valle, el agua, los cuerpos.",
  "keys": [
   "vm",
   "virtual-machine",
   "maquina-virtual"
  ],
  "match": [
   "Virtual Machine"
  ],
  "exampleNodeIds": [
   "b06"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-chassis",
  "family": "la-placa",
  "term": "Chasis territorial",
  "aliases": [
   "Chasis"
  ],
  "technicalOrSituatedMeaning": "La caja que sostiene todo lo demás en una computadora.",
  "projectUse": "El territorio en ocho piezas: valle, río, quebradas, laderas, cerros, calles, subsuelo y aire.",
  "limits": "",
  "keys": [
   "chasis",
   "territorio"
  ],
  "kinds": [
   "chasis",
   "pieza del chasis"
  ],
  "match": [
   "chasis"
  ],
  "exampleNodeIds": [
   "territorio"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-bus",
  "family": "la-placa",
  "term": "Bus",
  "aliases": [],
  "technicalOrSituatedMeaning": "El cableado por donde se comunican las piezas de una computadora.",
  "projectUse": "En el dibujo del Chasis, lo que une sus ocho piezas de dos en dos.",
  "limits": "Es parte del dibujo; no prueba que algo circule entre ellas.",
  "keys": [
   "bus"
  ],
  "exampleNodeIds": [
   "territorio"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-circulation",
  "family": "la-placa",
  "term": "Circulación",
  "aliases": [],
  "technicalOrSituatedMeaning": "Lo que corre por dentro de un sistema y lo mantiene andando.",
  "projectUse": "Agua, oro, dinero, energía, sangre y nueve más. Cada una tiene su recorrido, se abre oyendo y se enciende en el Visor.",
  "limits": "",
  "keys": [
   "circulacion",
   "circulaciones"
  ],
  "match": [
   "circulaciones",
   "cada circulación"
  ],
  "exampleNodeIds": [
   "elemento-agua",
   "b02"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-api",
  "family": "la-placa",
  "term": "API",
  "aliases": [],
  "technicalOrSituatedMeaning": "La puerta por donde un programa pide y ofrece cosas a otro.",
  "projectUse": "Por donde la ciudad entra y sale en imágenes y deseos. Hay tres internas, Medellificación, Rizoma Punk y Ultrarresistencia, y una externa, Miamification.",
  "limits": "Una puerta no guarda todo lo que pasó por ella.",
  "keys": [
   "api",
   "apis",
   "api-interna",
   "api-externa"
  ],
  "kinds": [
   "API",
   "API interna",
   "API externa"
  ],
  "match": [
   "API",
   "APIs"
  ],
  "exampleNodeIds": [
   "api-medellificacion",
   "ext-miami",
   "api-rizoma-punk",
   "api-ultrarresistencia"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-gateway",
  "family": "la-placa",
  "term": "API Gateway",
  "aliases": [
   "Pasarela"
  ],
  "technicalOrSituatedMeaning": "La portería de las APIs: decide qué pasa de un lado al otro.",
  "projectUse": "Made in Medellín escoge qué sale con sello de ciudad y qué vuelve.",
  "limits": "",
  "keys": [
   "api-gateway",
   "gateway",
   "pasarela"
  ],
  "kinds": [
   "API Gateway"
  ],
  "match": [
   "API Gateway",
   "gateway"
  ],
  "exampleNodeIds": [
   "mod-made-in-medellin"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-glitch",
  "family": "lo-que-se-desajusta",
  "term": "Glitch",
  "aliases": [],
  "technicalOrSituatedMeaning": "Un desajuste que se nota: algo sale distinto de lo que se esperaba.",
  "projectUse": "Colonialismo interno, Neoliberalismo, Crisis climática y Conflicto armado, pegados por fuera al Pachaboard. Pueden fallar, repetirse, capturar, interrumpir o fugarse.",
  "limits": "Una violencia puede ser el programa corriendo como debe, y no un accidente.",
  "keys": [
   "glitch",
   "glitches"
  ],
  "kinds": [
   "glitch"
  ],
  "match": [
   "glitch",
   "glitches"
  ],
  "exampleNodeIds": [
   "glitches"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-failure",
  "family": "lo-que-se-desajusta",
  "term": "Fallo",
  "aliases": [],
  "technicalOrSituatedMeaning": "Cuando algo no hace lo que se esperaba de ello.",
  "projectUse": "La pregunta es para quién falla y qué deja.",
  "limits": "No le falla igual a todo el mundo, y no siempre rompe algo.",
  "keys": [
   "fallo",
   "falla"
  ],
  "exampleNodeIds": [
   "glitches"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-structural-reproduction",
  "family": "lo-que-se-desajusta",
  "term": "Reproducción estructural",
  "aliases": [],
  "technicalOrSituatedMeaning": "Un patrón que se repite porque lo que lo produce sigue corriendo.",
  "projectUse": "La segregación del suelo, el blanqueamiento o la violencia que reaparecen en versiones nuevas.",
  "limits": "Repetirse no es una identidad eterna.",
  "keys": [
   "reproduccion",
   "reproduccion-estructural"
  ],
  "match": [
   "reproducción estructural"
  ],
  "exampleNodeIds": [
   "glitch-colonialismo-interno",
   "glitch-neoliberalismo"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-capture",
  "family": "lo-que-se-desajusta",
  "term": "Captura",
  "aliases": [],
  "technicalOrSituatedMeaning": "Cuando algo que era de unos pasa a trabajar para otros.",
  "projectUse": "La primavera hecha marca, el barrio hecho fondo del video, la memoria hecha recorrido turístico.",
  "limits": "",
  "keys": [
   "captura"
  ],
  "exampleNodeIds": [
   "perfilamiento",
   "glitches"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-interruption",
  "family": "lo-que-se-desajusta",
  "term": "Interrupción",
  "aliases": [],
  "technicalOrSituatedMeaning": "Un corte: algo deja de correr por un tiempo.",
  "projectUse": "La huelga de Bello de 1920, un apagón, un crash.",
  "limits": "Parar no garantiza salir.",
  "keys": [
   "interrupcion"
  ],
  "exampleNodeIds": [
   "b05",
   "glitches"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-escape",
  "family": "lo-que-se-desajusta",
  "term": "Fuga",
  "aliases": [],
  "technicalOrSituatedMeaning": "Una salida parcial de lo que manda.",
  "projectUse": "El rizoma punk, Aranjuez cuando reescribe Nueva York, la escucha a volumen bajo.",
  "limits": "Una fuga se puede volver a capturar.",
  "keys": [
   "fuga",
   "fugas"
  ],
  "exampleNodeIds": [
   "glitches",
   "api-rizoma-punk"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-recursion",
  "family": "lo-que-se-desajusta",
  "term": "Recursividad",
  "aliases": [],
  "technicalOrSituatedMeaning": "Algo que vuelve sobre sí mismo y cada vez arranca desde donde quedó.",
  "projectUse": "La ciudad corre sus mismas reglas en cada versión: diciembre, la limpieza, el éxito.",
  "limits": "Volver no es repetir igual.",
  "keys": [
   "recursividad",
   "recursion"
  ],
  "match": [
   "recursividad"
  ],
  "exampleNodeIds": [
   "kernel",
   "glitches"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-feedback",
  "family": "lo-que-se-desajusta",
  "term": "Retroacción",
  "aliases": [
   "Feedback"
  ],
  "technicalOrSituatedMeaning": "Cuando el resultado de algo vuelve y cambia lo que lo produjo, como el pito de un micrófono frente a su parlante.",
  "projectUse": "La imagen que Medellín exporta regresa y le dice a la ciudad cómo debería verse.",
  "limits": "Que vuelva no quiere decir que las dos fuerzas sean iguales.",
  "keys": [
   "retroaccion",
   "feedback"
  ],
  "match": [
   "retroacción"
  ],
  "exampleNodeIds": [
   "api-medellificacion",
   "kernel"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-interdependence",
  "family": "lo-que-se-desajusta",
  "term": "Interdependencia",
  "aliases": [],
  "technicalOrSituatedMeaning": "Cuando varias cosas se sostienen entre sí.",
  "projectUse": "El valle, las instituciones, los cuerpos y lo que circula entre ellos.",
  "limits": "No todo depende de todo ni pasa por el centro.",
  "keys": [
   "interdependencia"
  ],
  "match": [
   "interdependencia"
  ],
  "exampleNodeIds": [
   "territorio",
   "kernel",
   "usuarios"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-user",
  "family": "quien-entra",
  "term": "Usuario",
  "aliases": [
   "User",
   "Usuarios"
  ],
  "technicalOrSituatedMeaning": "Quien usa un sistema y, al usarlo, recibe un lugar en él. Es también una de las seis capas del Stack.",
  "projectUse": "Quién entra, a quién se le cree y quién puede hablar en la ciudad.",
  "limits": "Ese lugar no agota a una persona ni la reduce a su perfil.",
  "situatedReception": "Bratton escribe que el usuario «no es un tipo de criatura sino una categoría de agentes»: una posición en un sistema (2016, p. 251; traducción propia). La posición no recibe a nadie ya formado: le da forma y le ofrece tácticas para desplazar el sistema (p. 252).",
  "keys": [
   "usuario",
   "usuarios",
   "perfiles"
  ],
  "kinds": [
   "usuarios",
   "perfiles"
  ],
  "match": [
   "usuario",
   "Usuarios",
   "los usuarios"
  ],
  "exampleNodeIds": [
   "usuarios",
   "perfilamiento"
  ],
  "definitionStatus": "localized-cotejo",
  "status": "project-decision",
  "basis": "located-primary-reception-r5",
  "provenance": "",
  "definitionClaimIds": [
   "r5-bratton-user-251",
   "r5-bratton-user-252"
  ],
  "applicationStatus": "project-decision"
 },
 {
  "id": "glossary-profiling",
  "family": "quien-entra",
  "term": "Perfilamiento",
  "aliases": [],
  "technicalOrSituatedMeaning": "Ponerle a alguien una categoría por los signos que deja ver.",
  "projectUse": "Acento, ropa, gesto, música y procedencia convertidos en perfil.",
  "limits": "Aquí nadie recibe un puntaje: se lee cómo mira la ciudad.",
  "keys": [
   "perfilamiento"
  ],
  "kinds": [
   "perfilamiento"
  ],
  "match": [
   "perfilamiento"
  ],
  "exampleNodeIds": [
   "perfilamiento",
   "perfiles-usuario"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-role",
  "family": "quien-entra",
  "term": "Rol",
  "aliases": [],
  "technicalOrSituatedMeaning": "Un papel que alguien hace para que lo reconozcan.",
  "projectUse": "El berraco, el putas, el emprendedor y el capo.",
  "limits": "Una persona, un estereotipo y un delito son tres cosas distintas.",
  "keys": [
   "rol",
   "roles",
   "perfil"
  ],
  "kinds": [
   "rol"
  ],
  "exampleNodeIds": [
   "perfil-berraco",
   "perfil-el-putas",
   "perfil-emprendedor",
   "perfil-capo"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-tag",
  "family": "quien-entra",
  "term": "Etiqueta",
  "aliases": [],
  "technicalOrSituatedMeaning": "Una palabra que se le pega a alguien y que ese alguien también puede recoger y hacer suya.",
  "projectUse": "Guiso o guisa, guasca, mañé, nea y montañero o montañera.",
  "limits": "El diccionario registra cómo se usan; lo que hacen en la ciudad se lee aparte.",
  "keys": [
   "etiqueta",
   "etiquetas"
  ],
  "kinds": [
   "etiqueta"
  ],
  "exampleNodeIds": [
   "etiqueta-guiso",
   "etiqueta-guasca",
   "etiqueta-mane",
   "etiqueta-nea",
   "etiqueta-montanero"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-permission",
  "family": "quien-entra",
  "term": "Permiso",
  "aliases": [],
  "technicalOrSituatedMeaning": "Lo que un sistema le deja hacer a cada quien.",
  "projectUse": "Quién entra, a quién se le cree, quién habla y quién queda bajo sospecha.",
  "limits": "",
  "keys": [
   "permiso",
   "permisos"
  ],
  "kinds": [
   "permisos"
  ],
  "exampleNodeIds": [
   "permisos-usuario"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-stack",
  "family": "las-capas-del-stack",
  "term": "Stack",
  "aliases": [],
  "technicalOrSituatedMeaning": "Una pila. Para Bratton (2016), la computación del planeta forma una megaestructura accidental de seis capas: Tierra, Nube, Ciudad, Dirección, Interfaz y Usuario.",
  "projectUse": "Medellín leída de abajo arriba: el valle y sus aguas, la ciudad, sus direcciones, sus interfaces, su gente y las plataformas.",
  "limits": "Las piezas de la computadora y los planos del cosmograma no son capas del Stack.",
  "keys": [
   "stack"
  ],
  "match": [
   "Stack"
  ],
  "exampleNodeIds": [
   "kernel",
   "territorio"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "bratton-stack",
  "provenance": ""
 },
 {
  "id": "glossary-earth",
  "family": "las-capas-del-stack",
  "term": "Tierra, capa del Stack",
  "aliases": [
   "Earth"
  ],
  "technicalOrSituatedMeaning": "La materia y la energía sin las que no hay computación.",
  "projectUse": "Cuencas, laderas, ríos, embalses y cuerpos del valle.",
  "limits": "La capa Tierra, el elemento Tierra y el territorio son tres cosas distintas.",
  "keys": [
   "capa-tierra",
   "earth"
  ],
  "exampleNodeIds": [
   "territorio",
   "psu",
   "elemento-tierra"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "bratton-stack",
  "provenance": ""
 },
 {
  "id": "glossary-cloud",
  "family": "las-capas-del-stack",
  "term": "Nube, capa del Stack",
  "aliases": [
   "Cloud"
  ],
  "technicalOrSituatedMeaning": "Las plataformas y los centros de datos donde se juntan el cómputo y la información.",
  "projectUse": "Medallo City, Medellinnovation y Silicon Valley: la ciudad convertida en servicio y en imagen que circula.",
  "limits": "Una nube gasta energía, agua y trabajo.",
  "keys": [
   "capa-nube",
   "nube",
   "cloud"
  ],
  "exampleNodeIds": [
   "b06",
   "b07",
   "ext-silicon-valley"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "bratton-stack",
  "provenance": ""
 },
 {
  "id": "glossary-city",
  "family": "las-capas-del-stack",
  "term": "Ciudad, capa del Stack",
  "aliases": [
   "City"
  ],
  "technicalOrSituatedMeaning": "Donde se juntan las calles, las redes, las normas y la manera de usarlas.",
  "projectUse": "Cada versión de Medellín es una configuración de esta capa, y varias pueden correr a la vez.",
  "limits": "Medellín es más que su municipio, y una versión no es una época cerrada.",
  "situatedReception": "Bratton abre esa capa contra las estrategias de smart city de catálogo y a favor de componer con inteligencia los sistemas computacionales a escala urbana (2016, p. 147; traducción propia).",
  "keys": [
   "capa-ciudad",
   "city"
  ],
  "exampleNodeIds": [
   "b01",
   "b02",
   "b06"
  ],
  "definitionStatus": "localized-cotejo",
  "status": "project-decision",
  "basis": "located-primary-reception-r5",
  "provenance": "",
  "definitionClaimIds": [
   "r5-bratton-smart-city"
  ],
  "applicationStatus": "project-decision"
 },
 {
  "id": "glossary-address",
  "family": "las-capas-del-stack",
  "term": "Dirección, capa del Stack",
  "aliases": [
   "Address"
  ],
  "technicalOrSituatedMeaning": "Lo que le da a cada cosa una dirección para poder encontrarla.",
  "projectUse": "Las calles desde Colombia con Palacé (1990), las comunas, los barrios, las estaciones, las fronteras invisibles y la pregunta de dónde es alguien.",
  "limits": "Moverse no es lo mismo que tener dirección, y tenerla no prueba que alguien vigile.",
  "situatedReception": "Para Bratton, algo «necesita una dirección para tener identidad», y la enumeración oficial de direcciones ha sido fuente de legitimidad para gobernar las ciudades (2016, p. 193; traducción propia). Toda dirección combina una singularidad, unos bifurcadores (nombres, jerarquías, prefijos) y un resolvedor; entre sus accidentes están las jerarquías sociales y el desconocimiento de lo direccionado (p. 197).",
  "keys": [
   "capa-direccion",
   "direccion",
   "address"
  ],
  "exampleNodeIds": [
   "territorio-calles-edificios",
   "permisos-usuario"
  ],
  "definitionStatus": "localized-cotejo",
  "status": "project-decision",
  "basis": "located-primary-reception-r5",
  "provenance": "",
  "definitionClaimIds": [
   "r5-bratton-address-193a",
   "r5-bratton-address-193b",
   "r5-bratton-address-197"
  ],
  "applicationStatus": "project-decision"
 },
 {
  "id": "glossary-interface",
  "family": "las-capas-del-stack",
  "term": "Interfaz, capa del Stack",
  "aliases": [
   "Interface"
  ],
  "technicalOrSituatedMeaning": "La superficie donde algo se deja ver y se deja usar.",
  "projectUse": "El Visaje, Made in Medellín y los videos con que la ciudad se proyecta.",
  "limits": "Una interfaz muestra una parte y filtra el resto.",
  "keys": [
   "capa-interfaz",
   "interfaz",
   "interface"
  ],
  "match": [
   "interfaz",
   "interfaces"
  ],
  "exampleNodeIds": [
   "k03",
   "mod-made-in-medellin"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "bratton-stack",
  "provenance": ""
 },
 {
  "id": "glossary-chixi",
  "family": "palabras-andinas",
  "term": "Ch’ixi",
  "aliases": [],
  "technicalOrSituatedMeaning": "Gris hecho de manchas menudas de blanco y negro, en aymara. Rivera Cusicanqui llama así a los contrarios que se juntan sin fundirse.",
  "projectUse": "La manera de leer esta ciudad: lo que se contradice se deja junto, a la vista.",
  "limits": "No es otra palabra para híbrido.",
  "situatedReception": "En el glosario de Filomena Nina Huarcacho, «gris, con manchas menudas de blanco y negro que se entreveran» (2010, p. 154). Rivera Cusicanqui escribe: «Es ese gris jaspeado resultante de la mezcla imperceptible del blanco y el negro, que se confunden para la percepción sin nunca mezclarse del todo» (2010, p. 69).",
  "keys": [
   "chixi"
  ],
  "match": [
   "ch’ixi"
  ],
  "exampleNodeIds": [
   "k06",
   "metodo-escucha"
  ],
  "definitionStatus": "localized-cotejo",
  "status": "project-decision",
  "basis": "rivera-2010-p69",
  "provenance": "",
  "definitionClaimIds": [
   "isc2-chixi",
   "isc2-glosario-154"
  ]
 },
 {
  "id": "glossary-chhixi",
  "family": "palabras-andinas",
  "term": "Chhixi",
  "aliases": [],
  "technicalOrSituatedMeaning": "Lo que al mezclarse pierde fuerza: poco estable, poco duradero.",
  "projectUse": "El riesgo de toda junta, escrito al lado de ch’ixi en el centro de la placa.",
  "limits": "La separa de ch’ixi una sola letra, y dicen casi lo contrario.",
  "situatedReception": "En el glosario de Nina Huarcacho, «insustancial, volátil, poco estable o duradero. Se dice de la leña que aparenta ser fuerte, pero se quema fácilmente» (2010, p. 154). Rivera Cusicanqui la distingue de ch’ixi en la página 70 de Ch’ixinakax utxiwa (2010).",
  "keys": [
   "chhixi"
  ],
  "match": [
   "chhixi"
  ],
  "exampleNodeIds": [
   "k06"
  ],
  "definitionStatus": "localized-cotejo",
  "status": "project-decision",
  "basis": "located-primary-reception-isc2",
  "provenance": "",
  "definitionClaimIds": [
   "isc2-glosario-154",
   "isc2-chixi"
  ],
  "applicationStatus": "project-decision"
 },
 {
  "id": "glossary-taypi",
  "family": "palabras-andinas",
  "term": "Taypi",
  "aliases": [],
  "technicalOrSituatedMeaning": "Centro, medio, en aymara: donde lo distinto se toca.",
  "projectUse": "Nombra el centro de la placa, la RAM. Es un lugar de contacto y de roce, sin paz garantizada.",
  "limits": "RAM no traduce taypi: las dos palabras se ponen juntas y cada una conserva la suya.",
  "situatedReception": "En el glosario de Nina Huarcacho, «centro, medio, espacio central» (2010, p. 155). Rivera Cusicanqui lo describe como contacto entre opuestos en un entramado contencioso (2018, p. 56), con encuentro y también con violencia (2015, p. 212).",
  "keys": [
   "taypi"
  ],
  "match": [
   "taypi"
  ],
  "exampleNodeIds": [
   "k06"
  ],
  "definitionStatus": "localized-cotejo",
  "status": "project-decision",
  "basis": "located-primary-reception-isc2",
  "provenance": "",
  "definitionClaimIds": [
   "isc2-taypi",
   "isc2-taypi-trama",
   "isc2-glosario-155"
  ],
  "applicationStatus": "project-decision"
 },
 {
  "id": "glossary-pacha",
  "family": "palabras-andinas",
  "term": "Pacha",
  "aliases": [],
  "technicalOrSituatedMeaning": "Tiempo y espacio juntos; también, el cosmos.",
  "projectUse": "Está en el nombre del Pachaboard y en los tres planos del cosmograma.",
  "limits": "No es una capa de software, y los pueblos andinos no dicen todos lo mismo con ella.",
  "situatedReception": "«Tiempo-espacio, cosmos», en el glosario de Nina Huarcacho (2010, p. 155).",
  "keys": [
   "pacha",
   "pachas"
  ],
  "match": [
   "pacha",
   "pachas"
  ],
  "exampleNodeIds": [
   "cosmograma"
  ],
  "definitionStatus": "localized-cotejo",
  "status": "project-decision",
  "basis": "located-primary-reception-isc2",
  "provenance": "",
  "definitionClaimIds": [
   "isc2-glosario-155"
  ],
  "applicationStatus": "project-decision"
 },
 {
  "id": "glossary-cosmogram",
  "family": "palabras-andinas",
  "term": "Cosmograma",
  "aliases": [
   "Plano del cosmograma"
  ],
  "technicalOrSituatedMeaning": "Un dibujo del mundo: qué hay arriba, qué hay aquí y qué hay abajo.",
  "projectUse": "Tres planos que vienen de los Andes, Hanan, Kay y Uku Pacha, sitúan las piezas de la ciudad.",
  "limits": "Es un préstamo declarado: no se le atribuye a los pueblos del valle de Aburrá.",
  "keys": [
   "cosmograma",
   "plano",
   "planos"
  ],
  "kinds": [
   "plano del cosmograma"
  ],
  "match": [
   "cosmograma"
  ],
  "exampleNodeIds": [
   "cosmograma",
   "cosmograma-hanan",
   "cosmograma-kay",
   "cosmograma-uku"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-hanan",
  "family": "palabras-andinas",
  "term": "Hanan Pacha",
  "aliases": [],
  "technicalOrSituatedMeaning": "El mundo de arriba, en quechua.",
  "projectUse": "El plano de la promesa, la imaginación, la altura y la atención a lo sutil.",
  "limits": "Arriba no es mejor que abajo ni es el cielo de la catequesis.",
  "situatedReception": "El glosario de Principio Potosí reverso no registra hanan; registra Alaxpacha, «el espacio de arriba-afuera, denominado por otros el mundo de arriba». Rivera lo describe como «el mundo de arriba, exterior y luminoso». Las dos palabras no son equivalentes exactas.",
  "keys": [
   "hanan",
   "hanan-pacha",
   "alaxpacha"
  ],
  "match": [
   "Hanan Pacha",
   "Hanan"
  ],
  "exampleNodeIds": [
   "cosmograma-hanan"
  ],
  "definitionStatus": "localized-cotejo",
  "status": "project-decision",
  "basis": "located-primary-reception-r3",
  "provenance": "",
  "definitionClaimIds": [
   "r3-glosario-153",
   "r3-rivera2015-akapacha",
   "r3-rivera2015-figura2"
  ],
  "applicationStatus": "project-decision"
 },
 {
  "id": "glossary-kay",
  "family": "palabras-andinas",
  "term": "Kay Pacha",
  "aliases": [],
  "technicalOrSituatedMeaning": "El mundo de aquí, en quechua.",
  "projectUse": "El plano del aquí y ahora: la placa, las versiones y la ciudad que se deja ver. La escucha también corre aquí.",
  "limits": "No es el único mundo real.",
  "situatedReception": "El glosario registra Akapacha: «este mundo», «la tierra donde vivimos humanos, animales y todo», «el aquí-ahora». Para Rivera, los mundos de arriba y de abajo «sólo pueden ser vividos desde el akapacha».",
  "keys": [
   "kay",
   "kay-pacha"
  ],
  "match": [
   "Kay Pacha",
   "Kay"
  ],
  "exampleNodeIds": [
   "cosmograma-kay"
  ],
  "definitionStatus": "localized-cotejo",
  "status": "project-decision",
  "basis": "located-primary-reception-r3",
  "provenance": "",
  "definitionClaimIds": [
   "r3-glosario-153",
   "r3-rivera2015-akapacha",
   "r3-rivera2015-figura2"
  ],
  "applicationStatus": "project-decision"
 },
 {
  "id": "glossary-uku",
  "family": "palabras-andinas",
  "term": "Uku Pacha",
  "aliases": [
   "Ukhupacha"
  ],
  "technicalOrSituatedMeaning": "El mundo de abajo y de adentro, en quechua.",
  "projectUse": "Lo oculto, lo recordado, lo sembrado, el agua bajo la calle y la oída.",
  "limits": "Abajo no es inferior ni quiere decir daño.",
  "situatedReception": "Ukhupacha es «el adentro/debajo de la tierra» en el glosario. Rivera sitúa en el manqhapacha, su par aymara, «lo auditivo y kinestésico, lo “adentro abajo”», y registra que se asocia «con el infierno». Auza Aramayo (2010, p. 133) muestra el otro lado de esa traducción colonial: el infierno «comenzó a ser asumido como un mundo bajo tierra, en el que se materializa a su vez la posibilidad andina del adentro».",
  "keys": [
   "uku",
   "uku-pacha",
   "ukhupacha",
   "manqhapacha"
  ],
  "match": [
   "Uku Pacha",
   "Uku"
  ],
  "exampleNodeIds": [
   "cosmograma-uku"
  ],
  "definitionStatus": "localized-cotejo",
  "status": "project-decision",
  "basis": "located-primary-reception-r3",
  "provenance": "",
  "definitionClaimIds": [
   "isc2-glosario-155",
   "r3-glosario-155",
   "r3-glosario-154",
   "r3-rivera2015-302",
   "r8-auza-adentro"
  ],
  "applicationStatus": "project-decision"
 },
 {
  "id": "glossary-aka",
  "family": "palabras-andinas",
  "term": "Aka pacha",
  "aliases": [
   "Akapacha"
  ],
  "technicalOrSituatedMeaning": "Este mundo, el aquí y ahora, en aymara.",
  "projectUse": "Se nombra junto a Kay Pacha, la voz quechua del plano de aquí.",
  "limits": "Son palabras de dos lenguas y no se toman por la misma.",
  "situatedReception": "«Este mundo», «la tierra donde vivimos humanos, animales y todo», «el aquí-ahora», en el glosario de Nina Huarcacho (2010, p. 153).",
  "keys": [
   "aka",
   "aka-pacha",
   "akapacha"
  ],
  "match": [
   "akapacha",
   "Aka pacha"
  ],
  "exampleNodeIds": [
   "cosmograma-kay"
  ],
  "definitionStatus": "localized-cotejo",
  "status": "project-decision",
  "basis": "located-primary-reception-isc2",
  "provenance": "",
  "definitionClaimIds": [
   "isc2-glosario-153",
   "isc2-pacha-situacion"
  ],
  "applicationStatus": "project-decision"
 },
 {
  "id": "glossary-kha-pacha",
  "family": "palabras-andinas",
  "term": "Khä pacha",
  "aliases": [],
  "technicalOrSituatedMeaning": "El mundo de lo que todavía no existe, de lo desconocido.",
  "projectUse": "Se nombra y se deja en blanco: ninguna pieza ocupa ese lugar.",
  "limits": "No promete un futuro.",
  "situatedReception": "Rivera describe un cuarto pacha, «el mundo de lo aún-no-existente, de lo desconocido», el «tiempo-espacio de lo desconocido» del tari. Su disyunción es «un peligro siempre presente» y «una posibilidad de renovación».",
  "keys": [
   "kha",
   "kha-pacha"
  ],
  "match": [
   "khä pacha"
  ],
  "exampleNodeIds": [
   "cosmograma"
  ],
  "definitionStatus": "localized-cotejo",
  "status": "project-decision",
  "basis": "located-primary-reception-r3",
  "provenance": "",
  "definitionClaimIds": [
   "r3-rivera2015-khapacha",
   "r3-rivera2015-figura2",
   "r3-glosario-154"
  ],
  "applicationStatus": "project-decision"
 },
 {
  "id": "glossary-tari",
  "family": "palabras-andinas",
  "term": "Tari",
  "aliases": [],
  "technicalOrSituatedMeaning": "Un tejido ritual andino.",
  "projectUse": "Enseña a leer el cosmograma como una tela, con el taypi en el medio y cuatro tiempos-espacios alrededor.",
  "limits": "Usarlo para dibujar Medellín es decisión de esta lectura, no regla del tejido.",
  "situatedReception": "Rivera lo dibuja como diagrama de estructuras binaria, tripartita y cuatripartita (2015, figura 2).",
  "keys": [
   "tari"
  ],
  "match": [
   "tari"
  ],
  "exampleNodeIds": [
   "cosmograma"
  ],
  "definitionStatus": "localized-cotejo",
  "status": "project-decision",
  "basis": "located-primary-reception-r3",
  "provenance": "",
  "definitionClaimIds": [
   "isc2-tari",
   "r3-rivera2015-figura2"
  ],
  "applicationStatus": "project-decision"
 },
 {
  "id": "glossary-chakana",
  "family": "palabras-andinas",
  "term": "Chakana",
  "aliases": [],
  "technicalOrSituatedMeaning": "La cruz andina.",
  "projectUse": "Nombra el cruce de los mundos. No hay una pieza que la dibuje: se lee donde los planos se tocan.",
  "limits": "No es un logotipo ni una figura universal.",
  "situatedReception": "En el glosario de Nina Huarcacho, «cruz andina». El glosario de Rivera (2018) la define como «cruz del sur» y la deriva de la raíz chaka: «puente o dique para contener aguas».",
  "keys": [
   "chakana"
  ],
  "match": [
   "chakana"
  ],
  "exampleNodeIds": [
   "cosmograma"
  ],
  "definitionStatus": "localized-cotejo",
  "status": "project-decision",
  "basis": "located-primary-reception-r3",
  "provenance": "",
  "definitionClaimIds": [
   "r3-glosario-153",
   "r3-rivera2018-chakana"
  ],
  "applicationStatus": "project-decision"
 },
 {
  "id": "glossary-serpiente",
  "family": "palabras-andinas",
  "term": "Serpiente / amaru",
  "aliases": [
   "Amaru",
   "Katari"
  ],
  "technicalOrSituatedMeaning": "Amaru es serpiente, en quechua; katari es serpiente cascabel.",
  "projectUse": "Cruza los tres planos, como el agua que baja de los filos y corre bajo la calle.",
  "limits": "Es una figura de cruce; no hay pieza ni emblema con su forma.",
  "situatedReception": "Rivera la cuenta entre las entidades ch’ixi: «es de arriba y a la vez de abajo», «como lluvia o como río subterráneo».",
  "keys": [
   "serpiente",
   "amaru",
   "katari"
  ],
  "match": [
   "amaru",
   "katari"
  ],
  "exampleNodeIds": [
   "cosmograma",
   "elemento-agua"
  ],
  "definitionStatus": "localized-cotejo",
  "status": "project-decision",
  "basis": "located-primary-reception-r3",
  "provenance": "",
  "definitionClaimIds": [
   "r3-rivera2018-serpiente",
   "r3-glosario-153",
   "r3-glosario-154"
  ],
  "applicationStatus": "project-decision"
 },
 {
  "id": "glossary-thaki",
  "family": "palabras-andinas",
  "term": "Thaki",
  "aliases": [],
  "technicalOrSituatedMeaning": "Camino o sendero, en aymara.",
  "projectUse": "La oída escucha juntos el camino y el canto.",
  "limits": "Un recorrido por aquí no es un thaki ritual: la palabra se toma como pregunta por caminar y recordar.",
  "situatedReception": "«Camino o sendero»; combinado con amt’aña, recordar, «metaforiza el acto ritual de recordar el pasado».",
  "keys": [
   "thaki"
  ],
  "match": [
   "thaki"
  ],
  "exampleNodeIds": [
   "metodo-escucha"
  ],
  "definitionStatus": "localized-cotejo",
  "status": "project-decision",
  "basis": "located-primary-reception-r3",
  "provenance": "",
  "definitionClaimIds": [
   "r3-glosario-155",
   "r3-glosario-153"
  ],
  "applicationStatus": "project-decision"
 },
 {
  "id": "glossary-qhipnayra",
  "family": "palabras-andinas",
  "term": "Qhipnayra",
  "aliases": [],
  "technicalOrSituatedMeaning": "Futuro-pasado, en aymara: caminar el presente mirando a los dos.",
  "projectUse": "Las versiones se leen juntas, y la más vieja sigue presente en la de hoy.",
  "limits": "No es rebobinar ni darle la vuelta al orden de las fechas.",
  "situatedReception": "En el glosario de Nina Huarcacho, literalmente «futuro-pasado», por la frase ritual que dice que «mirando al futuro como al pasado hay que caminar por el presente» (2010, p. 155).",
  "keys": [
   "qhipnayra",
   "qhip-nayra"
  ],
  "match": [
   "qhipnayra"
  ],
  "exampleNodeIds": [
   "metodo-escucha"
  ],
  "definitionStatus": "localized-cotejo",
  "status": "project-decision",
  "basis": "located-primary-reception-isc2",
  "provenance": "",
  "definitionClaimIds": [
   "isc2-glosario-155"
  ],
  "applicationStatus": "project-decision"
 },
 {
  "id": "glossary-kipu",
  "family": "palabras-andinas",
  "term": "Kipu / khipu",
  "aliases": [
   "Khipu",
   "Quipu"
  ],
  "technicalOrSituatedMeaning": "Cuerdas con nudos que se usaban para llevar cuentas y registrar sucesos.",
  "projectUse": "El esquema de esta computadora: cuerda y nudo para preguntar qué se cuenta, qué se recuerda y qué queda fuera.",
  "limits": "Viene de los Andes; no se le atribuye a los pueblos del valle de Aburrá.",
  "situatedReception": "«Cordeles anudados que se usaban para registrar diversos servicios, obligaciones, productos, etc., en el tiempo de los Inkas» y «registro de sucesos de una comunidad», en el glosario de Nina Huarcacho (2010, p. 154).",
  "keys": [
   "kipu",
   "khipu",
   "quipu"
  ],
  "match": [
   "kipu",
   "khipu",
   "kipus",
   "khipus"
  ],
  "exampleNodeIds": [
   "acerca"
  ],
  "definitionStatus": "localized-cotejo",
  "status": "project-decision",
  "basis": "located-primary-reception-isc2",
  "provenance": "",
  "definitionClaimIds": [
   "isc2-glosario-154"
  ],
  "applicationStatus": "project-decision"
 },
 {
  "id": "glossary-ayni",
  "family": "palabras-andinas",
  "term": "Ayni",
  "aliases": [],
  "technicalOrSituatedMeaning": "Trabajo que las familias se prestan y se devuelven, en las comunidades andinas.",
  "projectUse": "Deja una pregunta para cada intercambio: quién da y quién devuelve.",
  "limits": "No todo intercambio es ayni.",
  "situatedReception": "«Intercambio recíproco de trabajo entre familias de comunidades andinas», en el glosario de Nina Huarcacho (2010, p. 153).",
  "keys": [
   "ayni"
  ],
  "match": [
   "ayni"
  ],
  "exampleNodeIds": [
   "cosmograma"
  ],
  "definitionStatus": "localized-cotejo",
  "status": "project-decision",
  "basis": "located-primary-reception-isc2",
  "provenance": "",
  "definitionClaimIds": [
   "isc2-glosario-153"
  ],
  "applicationStatus": "project-decision"
 },
 {
  "id": "glossary-allqa",
  "family": "palabras-andinas",
  "term": "Allqa",
  "aliases": [],
  "technicalOrSituatedMeaning": "Dos colores juntos con un contraste nítido, en aymara.",
  "projectUse": "Se nombra al lado de ch’ixi: allqa separa los colores, ch’ixi los entrevera.",
  "limits": "Habla de colores, y no clasifica a personas.",
  "situatedReception": "«Combinación de dos colores con un contraste nítido», en el glosario de Nina Huarcacho (2010, p. 153).",
  "keys": [
   "allqa"
  ],
  "match": [
   "allqa"
  ],
  "exampleNodeIds": [
   "cosmograma"
  ],
  "definitionStatus": "localized-cotejo",
  "status": "project-decision",
  "basis": "located-primary-reception-isc2",
  "provenance": "",
  "definitionClaimIds": [
   "isc2-glosario-153"
  ],
  "applicationStatus": "project-decision"
 },
 {
  "id": "glossary-ear",
  "family": "el-metodo",
  "term": "Oída ch’ixi",
  "aliases": [
   "Oída"
  ],
  "technicalOrSituatedMeaning": "El método: escuchar las canciones, las voces y los relatos de la ciudad diciendo desde dónde se escuchan.",
  "projectUse": "Cada señal abre por el oído lo que la imagen no muestra.",
  "limits": "",
  "keys": [
   "oida",
   "oida-chixi"
  ],
  "kinds": [
   "método"
  ],
  "match": [
   "oída ch’ixi",
   "la oída"
  ],
  "exampleNodeIds": [
   "metodo-escucha"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-gaze",
  "family": "el-metodo",
  "term": "Mirada ch’ixi",
  "aliases": [],
  "technicalOrSituatedMeaning": "Mirar como se oye: desde un lugar declarado, dejando juntas las cosas que se contradicen.",
  "projectUse": "Acompaña a la oída en las carátulas y en las tres vistas del Visor.",
  "limits": "",
  "keys": [
   "mirada",
   "mirada-chixi"
  ],
  "match": [
   "mirada ch’ixi"
  ],
  "exampleNodeIds": [
   "acerca"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-sonic-fiction",
  "family": "el-metodo",
  "term": "Ficción sónica",
  "aliases": [],
  "technicalOrSituatedMeaning": "Para Eshun, la ficción que la música produce y que produce mundo.",
  "projectUse": "El material de primera mano: canciones, escenas y obras en que Medellín se cuenta. Los datos vienen después, a anclar.",
  "limits": "Un catálogo dice que un disco existe; para saber qué dice hay que oírlo.",
  "keys": [
   "ficcion-sonica",
   "ficcion"
  ],
  "match": [
   "ficción sónica",
   "ficciones sónicas"
  ],
  "exampleNodeIds": [
   "metodo-escucha"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-reverse-engineering",
  "family": "el-metodo",
  "term": "Ingeniería reversa",
  "aliases": [],
  "technicalOrSituatedMeaning": "Desarmar algo que ya funciona para entender cómo está hecho.",
  "projectUse": "Volver desde las canciones y la imagen de la ciudad hasta lo que las sostiene.",
  "limits": "No hay un código escrito debajo de la ciudad: es una manera de leerla.",
  "keys": [
   "ingenieria-reversa",
   "reversa"
  ],
  "match": [
   "ingeniería reversa"
  ],
  "exampleNodeIds": [
   "acerca",
   "b06"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-tension",
  "family": "el-metodo",
  "term": "Tensión ch’ixi",
  "aliases": [
   "Tensión"
  ],
  "technicalOrSituatedMeaning": "Dos cosas distintas que se rozan y se transforman sin volverse una.",
  "projectUse": "Flor y hollín, pretty y dirty: parejas que la ciudad lleva puestas a la vez.",
  "limits": "Rozarse no es empatar: el poder casi nunca está repartido igual.",
  "keys": [
   "tension-chixi"
  ],
  "match": [
   "tensión ch’ixi"
  ],
  "exampleNodeIds": [
   "k06"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-opacity",
  "family": "el-metodo",
  "term": "Opacidad",
  "aliases": [],
  "technicalOrSituatedMeaning": "Lo que no se conoce, no se ve o no se publica, y se deja así.",
  "projectUse": "Preguntas y reservas que quedan abiertas a propósito.",
  "limits": "No se inventan secretos ni se expone lo privado para llenar un vacío.",
  "keys": [
   "opacidad"
  ],
  "match": [
   "opacidad"
  ],
  "exampleNodeIds": [
   "usuarios",
   "metodo-escucha"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-memetics",
  "family": "el-metodo",
  "term": "Memética",
  "aliases": [
   "Meme"
  ],
  "technicalOrSituatedMeaning": "Cómo una imagen o una frase se copia, cambia y se riega.",
  "projectUse": "La eterna primavera, la marca de ciudad, el visaje: cambian cada vez que alguien los repite.",
  "limits": "Que algo se repita no prueba que sea cierto ni de dónde salió.",
  "keys": [
   "memetica",
   "meme",
   "memes"
  ],
  "match": [
   "memética"
  ],
  "exampleNodeIds": [
   "mod-ciudad-primavera",
   "b06-visaje-memetica"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-method",
  "family": "el-metodo",
  "term": "Log de reversa",
  "aliases": [
   "Método",
   "Log"
  ],
  "technicalOrSituatedMeaning": "Un log es el registro de lo que un programa va haciendo.",
  "projectUse": "El artículo que cuenta, entrada por entrada, cómo se oyó la ciudad y cómo tomó forma esta consola.",
  "limits": "",
  "keys": [
   "metodo",
   "log",
   "logs"
  ],
  "kinds": [
   "log de método"
  ],
  "match": [
   "log de reversa"
  ],
  "exampleNodeIds": [
   "metodo-escucha",
   "acerca"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-claim",
  "family": "las-fuentes",
  "term": "Afirmación",
  "aliases": [
   "Claim"
  ],
  "technicalOrSituatedMeaning": "Una sola cosa dicha, con la fuente que la sostiene.",
  "projectUse": "En cada ficha lleva su cita y dice si es un hecho, una lectura o algo en disputa.",
  "limits": "Una afirmación con apoyo no prueba todo lo demás de la ficha.",
  "keys": [
   "afirmacion",
   "afirmaciones",
   "claim"
  ],
  "exampleNodeIds": [
   "acerca"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-source",
  "family": "las-fuentes",
  "term": "Fuente",
  "aliases": [],
  "technicalOrSituatedMeaning": "El original donde se leyó, se oyó o se vio algo.",
  "projectUse": "Un libro, un acta, un disco o un video, con la página, el minuto o la dirección para volver a él.",
  "limits": "",
  "keys": [
   "fuente",
   "fuentes"
  ],
  "kinds": [
   "fuente"
  ],
  "exampleNodeIds": [
   "acerca"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-event",
  "family": "las-fuentes",
  "term": "Acontecimiento",
  "aliases": [],
  "technicalOrSituatedMeaning": "Algo que pasó y tiene fecha.",
  "projectUse": "Un disco, un decreto, una huelga, una obra: le ponen fecha a una pieza sin encerrar a su versión.",
  "limits": "Cuando una fecha no se sabe, se dice.",
  "keys": [
   "acontecimiento",
   "acontecimientos",
   "evento"
  ],
  "kinds": [
   "acontecimiento"
  ],
  "exampleNodeIds": [
   "b06-innovacion"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-statuses",
  "family": "las-fuentes",
  "term": "Estatutos",
  "aliases": [
   "Estatuto"
  ],
  "technicalOrSituatedMeaning": "Lo que dice qué respalda a una pieza, a una conexión o a una afirmación.",
  "projectUse": "«Documentada» remite a un original; una lectura dice lo que se oye; la arquitectura ordena las piezas y no afirma nada de la ciudad.",
  "limits": "«En disputa» avisa que las fuentes no coinciden.",
  "keys": [
   "estatuto",
   "estatutos"
  ],
  "exampleNodeIds": [
   "acerca"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-entry",
  "family": "las-fuentes",
  "term": "Entrada",
  "aliases": [],
  "technicalOrSituatedMeaning": "Un apunte de un archivo, con su propio título.",
  "projectUse": "Las piezas que cuentan una parte de una versión: un lugar, una obra, una costumbre, una palabra.",
  "limits": "",
  "keys": [
   "entrada",
   "entradas"
  ],
  "kinds": [
   "entrada"
  ],
  "exampleNodeIds": [
   "b05-no-futuro",
   "b02-ferrocarril"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-resguardo",
  "family": "el-valle-antiguo",
  "term": "Resguardo",
  "aliases": [],
  "technicalOrSituatedMeaning": "En la Colonia, la tierra que la administración le asignaba a un pueblo de indios, con su tributo, su doctrina y sus linderos.",
  "projectUse": "San Lorenzo de Aburrá, formado en 1616, es el resguardo del valle. El sitio de Aná, donde se erigió la villa, es otro lugar.",
  "limits": "Reunía gentes de procedencias distintas: no es el nombre de un pueblo.",
  "keys": [
   "resguardo",
   "resguardos"
  ],
  "match": [
   "resguardo"
  ],
  "exampleNodeIds": [
   "init-ana-metellinum"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-antes-del-presente",
  "family": "el-valle-antiguo",
  "term": "Antes del presente (AP)",
  "aliases": [
   "AP",
   "BP"
  ],
  "technicalOrSituatedMeaning": "Una manera de dar edades por radiocarbono: años contados hacia atrás desde 1950.",
  "projectUse": "Así se leen las fechas de La Morena y de la cerámica más antigua del valle, con su laboratorio y su margen.",
  "limits": "Restar no la vuelve año del calendario: hay que calibrarla, y cada informe dice cómo.",
  "keys": [
   "ap",
   "bp",
   "antes-del-presente"
  ],
  "match": [
   "AP"
  ],
  "exampleNodeIds": [
   "init-ana-metellinum"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-termoluminiscencia",
  "family": "el-valle-antiguo",
  "term": "Termoluminiscencia",
  "aliases": [],
  "technicalOrSituatedMeaning": "Un método que fecha la última vez que una cerámica o una piedra se calentó.",
  "projectUse": "Fecha las viviendas de Piedras Blancas, donde la arqueología encuentra sal, hilado y cestería.",
  "limits": "Sus fechas no se juntan con las de radiocarbono sin decirlo.",
  "keys": [
   "termoluminiscencia"
  ],
  "match": [
   "termoluminiscencia"
  ],
  "exampleNodeIds": [
   "ana-sal-caminos"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 },
 {
  "id": "glossary-estilo-ceramico",
  "family": "el-valle-antiguo",
  "term": "Estilo cerámico",
  "aliases": [
   "Ferrería",
   "Marrón Inciso"
  ],
  "technicalOrSituatedMeaning": "Una manera de agrupar la cerámica por su forma, su pasta y su decoración.",
  "projectUse": "Ferrería y Marrón Inciso son estilos con fechas, no pueblos.",
  "limits": "Un estilo no es una etnia ni una lengua: la arqueología del valle discute esas equivalencias.",
  "keys": [
   "estilo",
   "estilo-ceramico",
   "ferreria",
   "marron-inciso"
  ],
  "match": [
   "estilo cerámico",
   "estilos cerámicos",
   "Marrón Inciso"
  ],
  "exampleNodeIds": [
   "init-ana-metellinum"
  ],
  "definitionStatus": "defined-operational",
  "status": "project-decision",
  "basis": "project-contract",
  "provenance": ""
 }
];
