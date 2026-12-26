// Solo estos campos de exhibición llegan al Lector.
export interface Lectura {
  titulo: string;
  credito: string;
  prosa: string[];
  citas?: string[];
  referencias?: [string, string][];
  jav?: string;
}

export const lecturas: Record<string, Lectura> = {
  'metrallo-sonico': {
    titulo: 'Miseria de Medallo', credito: 'Dos títulos para Medallo',
    prosa: ['En «Miseria de Medallo», la sexta pista de Desplazados, de Fértil Miseria, Medellín cabe en las tres sílabas de Medallo. Quince años después, Maluma le añade una palabra en inglés. Juntos, los dos títulos dejan oír lo que le queda a cada lado del nombre: a un lado, miseria; al otro, City.'],
  },
  'metrallo-data': {
    titulo: 'La erre de Metrallo', credito: 'Lectura de Castañeda Naranjo y Henao Salazar · 2014',
    prosa: ['Medallo, Metrallo y Metrallín quedaron por escrito. En la página 87, Luz Stella Castañeda Naranjo y José Ignacio Henao Salazar siguen esos usos entre novela y prensa. La máquina toma uno de ellos para nombrar una versión de la ciudad, y los otros siguen sonando dentro de la misma lectura.'],
    referencias: [['La lectura crítica · p. 87', 'https://revistavirtual.ucn.edu.co/index.php/RevistaUCN/article/download/553/1099/2731']],
  },
  'metrallo-operacion': {
    titulo: 'Quién cuida el agua', credito: 'Operación ch’ixi · Éxito y convite',
    prosa: ['En «Medallo City» suena la ciudad que mide una vida por su éxito. Junto a ese disco cabe la historia que recogió G. V. Ríos Rivera en La Aldea Parte Alta, donde hubo que reunir dinero, levantar un tanque y turnarse para cuidar la conducción de agua. ¿En qué momento se puede decir que alguien ganó? Mañana le toca a otra persona cuidar la tubería.'],
    jav: 'El agua vuelve material la pregunta por el algoritmo: pide recursos, decisiones y mantenimiento.',
    referencias: [['G. V. Ríos Rivera · 2021, pp. 53–54', 'https://bibliotecadigital.udea.edu.co/handle/10495/21743']],
  },
  'primavera-sonico': {
    titulo: 'Ciudad Primavera', credito: 'Anuncio de J Balvin',
    prosa: ['En el registro de Ciudad Primavera, la música y el público vuelven a convocar la estación. El nombre de La Eterna circula ahora dentro de un concierto.',
      'A Ciudad Primavera se entraba con boleta. J Balvin puso esas dos palabras en el anuncio del concierto de Medellín, pero antes de llegar al escenario la primavera ya llevaba años en boca de quienes decían La Eterna.'],
    referencias: [['Video del concierto · J Balvin', 'https://www.youtube.com/watch?v=cAoTXK26R40']],
  },
  'primavera-data': {
    titulo: 'Una flor a cuestas', credito: 'Historia de los silleteros · C. Arango Bedoya, 2023',
    prosa: ['Flores y hortalizas bajaban de Santa Elena a lomo de gente, cuenta la historia de los silleteros publicada por la Alcaldía. El desfile oficial de 1957 les dio otro recorrido. Desde entonces el nombre de Ciudad Primavera viaja entre la promoción turística y la música.',
      'El aire que se respiraba el día del concierto sigue siendo una pregunta, y responderla pide una medición con estación, fecha y contaminante.'],
    referencias: [['Arango Bedoya · Historia de los silleteros', 'https://www.medellin.gov.co/es/sala-de-prensa/noticias/historia-de-los-silleteros-origenes-tradicion-y-evolucion/']],
  },
  'primavera-operacion': {
    titulo: '¿Quién carga la flor?', credito: 'Operación ch’ixi · seguir una reaparición',
    prosa: ['El log 04 de «Log de reversa» devuelve a la primavera un peso, el de la silleta que alguien carga monte abajo. Lleva esa carga hasta el anuncio de J Balvin. La flor llega al escenario en forma de nombre. ¿Quién puede cobrar por ella allí? ¿Quién sigue cargándola?',
      'Queda la pregunta por el néctar que se extrae de esa flor. Seguirla exige guardar los dos recorridos, el del trabajo y el del nombre que vende entradas.'],
    jav: 'la flor fue trabajo antes que marca.',
  },
  'ana-sonico': {
    titulo: 'Un abrazo de siglos atrás', credito: 'Escucha en la montaña',
    citas: ['Que hasta mi oída llegue el relato de la paz de los Aburraes, es la bendición de la escucha. Me surge una inmensa gratitud que inmediatamente me conmueve. Porque siento en mi oída un abrazo de siglos atrás.',
      'Las pavas me enseñan que si las aves cantan, ellas son el avant garde, y que entre sus formas también hay quienes se expresan con la disonancia y no con la melodía.'],
    prosa: ['Las aves llegan en el recuerdo de una escucha en la montaña.'],
  },
  'ana-data': {
    titulo: 'Lo que oyó el escribano', credito: 'Lectura de Juan Bautista Sardela · relación de 1541',
    prosa: ['En la relación de la expedición de Jorge Robledo quedaron por escrito tambores y bocinas. Dos páginas más adelante Sardela registra el nombre Avurra y el que le pusieron los recién llegados, San Bartolomé. Quién escribió esos nombres tiene firma y fecha. La paz que una escucha alcanza a oír siglos después llega por otro relato, y nadie dejó escrito cómo pasó de boca en boca.'],
    referencias: [['Sardela · edición de 1864, t. II, pp. 313–316', 'https://archive.org/details/coleccindedocume02crde']],
  },
  'ana-operacion': {
    titulo: 'Dos oídas en el filo', credito: 'Operación ch’ixi · volver sobre lo oído',
    prosa: ['Vuelve desde las bocinas que registró el escribano hasta las pavas que hoy se oyen en la montaña. De una escucha queda la letra de un hombre que acompañaba una expedición. De la otra, alguien que hoy puede quedarse en la montaña oyendo la disonancia. ¿Qué habría recogido cada oído de haber podido quedarse tanto como el otro?',
      'El log 03 de «Log de reversa» sigue una omisión precisa. Sardela escribió que le nombraron más de cincuenta pueblos. Los nombres quedaron fuera de su relación.'],
    jav: 'Cuando el capitán preguntó por otro valle, los habitantes «le dieron por memoria más de cincuenta pueblos», y el escribano no anotó ninguno (p. 316).',
  },
};
