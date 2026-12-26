import { VERSION_KEYS, VERSION_TRACKS, VERSION_SECTIONS, VERSION_WEIGHTS, VERSION_SECONDS, versionStageKey } from '../../domain/version-tracks';
import { WORLD_KEYS } from '../../domain/listening';

type Reference = [string, string];
interface Section {
  title: string;
  prose: string[];
  figure: [string, string, string];
  links?: Reference[];
}
interface Version {
  label: string;
  title: string;
  framework: string;
  sections: [Section, Section, Section];
}

const machine = (id: string, title: string): Reference => [title, '/?node=' + id];
const git = (id: string, title: string): Reference => [title, '/?mode=git&node=' + id];
const circuit = (id: string, title: string): Reference => [title, '/?mode=circuit&node=' + id];

// Los hechos son los de la semilla.
export const versions: Record<typeof VERSION_KEYS[number], Version> = {
  origen: {
    label: 'v0', title: 'Sitio de Aná', framework: 'Aná agrícola e indígena',
    sections: [
      {
        title: 'Aná',
        prose: [
          'Elena canta debajo del agua. Leonel Vásquez cuenta que, al volver sobre sus registros subacuáticos, oyó la misma vitalidad en el nacimiento del río y aguas abajo, adonde ya llegan los residuos de la ciudad. Por ese canto entra otro nombre. Aná vuelve a sonar en boca de lxs primerxs habitantes, y en esta versión cada nombre es un dato sonoro.',
          'El valle guarda otros nombres por escrito. En la relación de 1541, Juan Bautista Sardela anotó Avurra y, sobre él, San Bartolomé, el nombre que le impuso la expedición. Entre esas dos palabras queda la distancia que separa lo que la gente nombraba de lo que un escribano alcanzó a escribir.',
        ],
        figure: ['Nacimiento', 'Cauce', 'Valle'],
        links: [['Juan Bautista Sardela · relación de 1541, ed. 1864, t. II, pp. 313–316', 'https://archive.org/details/coleccindedocume02crde']],
      },
      {
        title: 'El río reúne',
        prose: [
          'Con Jorge Barco la escucha baja con el río desde su nacimiento. El registro de contacto pone en primer plano una materia planetaria, el agua, la circulación que abre esta versión y que en la máquina hace posible la vida en común. Aná es libre, madre y sabia: guía el cultivo, lleva noticias y da vida.',
          'Antes de la villa, el río reunía a quienes se acercaban a cambiar lo que tenían, a sembrar o a quedarse. Por el valle pasaba la sal rumbo a las provincias del oriente, y la hueste de 1541 encontró acequias hechas a mano. En la figura el agua sale del cauce hacia las acequias y los sembrados, y el curso del río da la medida de una vecindad.',
        ],
        figure: ['Agua', 'Acequia', 'Cultivo y encuentro'],
        links: [machine('territorio-rio-medellin', 'Río Medellín / Aburrá'), machine('elemento-agua', 'Agua'), machine('ana-sal-caminos', 'Sal, caminos y acequias')],
      },
      {
        title: 'Lo que guarda el cauce',
        prose: [
          '«Uray», de Arpa, devuelve la escucha por el agua hasta las piezas del Sitio de Aná. En el Historial, la relación de 1541 queda junto a las casas de Piedras Blancas, a la sal, los caminos y las acequias, a las viviendas de los muertos de El Volador y La Colinita y al resguardo de San Lorenzo en 1616. El Circuito lleva esas piezas al Chasis territorial, donde el valle y el río tienen su propio lugar.',
          'Sardela anotó que le dieron de memoria más de cincuenta pueblos, y no escribió ninguno. La lengua del valle tampoco quedó escrita. La música abre un lugar para volver sobre esa falta y seguir el trayecto entre una voz, un camino y lo poco que llegó a la página.',
        ],
        figure: ['Relación de 1541', 'Caminos y acequias', 'Chasis territorial'],
        links: [git('init-ana-metellinum', 'Aná en el Historial'), circuit('territorio-rio-medellin', 'El cauce en el Circuito'), machine('territorio', 'Chasis territorial'), machine('ana-lengua', 'La lengua que no quedó escrita')],
      },
    ],
  },
  'tacita-de-plata': {
    label: 'v0.1', title: 'MedaYork', framework: 'La Tacita de Plata',
    sections: [
      {
        title: 'Un paseo y un pregón',
        prose: [
          '«Compai Diodoro» lleva la voz de paseo. La grabación de Buitrago y sus Muchachos, con composición de Toño Fuentes, gira en un disco de 78 revoluciones. En la villa cívica la voz también tenía que viajar: el auto de la primera erección se pregonó en 1671 por voz de Mateo Solano. La segunda erección llegó en 1675, y en 1676 el cabildo ordenó retirar de los solares junto a la plaza a indígenas, mulatos y mestizos.',
          'El pregón dibuja la plaza como el lugar donde se manda y donde se oye. En el octavario de la Candelaria se juntaban gentes que ocupaban lugares distintos en el orden de la Villa, y en 1761 tocaba allí el arpa un herrero, José de Escobar. La Tacita de Plata, apodo registrado en el siglo XIX, le da a esta versión su marco de pulcritud cívica, el mismo en que corre la Limpieza. MedaYork nombra el deseo de comercio, altura y distinción que la Villa ensaya frente al espejo de New York.',
        ],
        figure: ['Pregón', 'Plaza', 'Villa'],
      },
      {
        title: 'Lo que vale el oro',
        prose: [
          'Crew Peligrosos dice MedaYork desde la calle. En su video, Aranjuez, las casas y el Metro componen una ciudad que se puede volver a nombrar con rap, baile y grafiti. Nicky Jam hace circular las mismas sílabas como «MedaYork Baby». Entre las dos voces se oye a quién se le ofrece la ciudad y quién se da un nombre en ella.',
          'Por esta versión circulan el oro, el dinero y la arriería. Distintos pueblos del territorio, entre ellos quienes trabajaron la orfebrería llamada quimbaya, le dieron al metal forma de ornamento y de figura ritual, y en MedaYork conduce entre cuerpos y mundos. La extracción colonial le impone otra medida: el peso, el tributo y la corona lo vuelven riqueza arrebatada. En el siglo XIX Medellín fue el principal mercado de metales preciosos de la república, y por los caminos los arrieros llevaban mercancías y encargos fiados a la confianza.',
        ],
        figure: ['Orfebrería', 'Extracción y corona', 'Dinero y arriería'],
        links: [['Nicky Jam · MedaYork Baby, publicación original', 'https://www.facebook.com/NickyJamPR/photos/medayork-baby/10152385733181159/'], ['Crew Peligrosos · Festival Centro', 'https://festivalcentro.gov.co/artista/crew-peligrosos'], machine('b01-comercio', 'La red mercantil y el crédito arriero')],
      },
      {
        title: 'El ruido de la plaza',
        prose: [
          '«aputería», de NANAY, vuelve el ruido un lugar de disputa. La colonia irrumpe en la ficción como crujido de carabelas, plomo y voces que se pisan. El fuego suena entre la hoguera y lo que se levanta sobre el suelo tomado. En ese montaje entra también la resistencia ch’ixi, que hace ruido dentro del orden que quisiera callarla.',
          'En el Circuito, Metellinum lleva hacia la Villa y el orden de su plaza, y New York le presta el espejo de la banca y los rascacielos. La arriería abre rutas de carga y lleva consigo reglas de autoridad masculina: el Patriarcado también corre por el camino. El Historial deja seguir la planta de la Villa y la arriería como dos maneras de repartir trayectos, mercancías y permisos. En esa cuadrícula sobre la vega de Santa Elena empieza a perfilarse otra máquina.',
        ],
        figure: ['Metellinum', 'Plaza', 'Camino de arriería'],
        links: [git('b01', 'Erecciones y orden de la Villa en el Historial'), circuit('b01', 'Metellinum y sus conexiones'), machine('b01-patriarcado', 'Patriarcado'), machine('b01-medallo-york', 'Fork MedaYork')],
      },
    ],
  },
  'capital-industrial': {
    label: 'v0.2', title: 'Medetroit', framework: 'Medellín, Capital industrial de Colombia',
    sections: [
      {
        title: 'Gasolina y hollín',
        prose: [
          'Gonzalo Arango le dice «mi pequeña Detroit» a Medellín, y en la frase se le juntan el afecto, la gasolina y el hollín. La ciudad que se llama capital industrial gira de día y de noche. En medio de ese movimiento, Arango busca un rincón donde pueda florecer la flor inútil de la poesía.',
          'Medetroit vuelve a pronunciar Detroit desde la pista de baile. En la primera década de los dos mil, el nombre circulaba por los foros de MedellinStyle, entre avisos de fiestas y música y software compartidos. Años después volvió anunciado como encuentro entre escenas. La pequeña Detroit de Arango y la ciudad intergaláctica del techno caben en la misma bahía, la que une la fábrica con Metrallo.',
        ],
        figure: ['La pequeña Detroit', 'Foros', 'Medetroit'],
        links: [['Gonzalo Arango · Medellín a solas contigo, texto', 'https://www.gonzaloarango.com/ideas/medellin.html'], ['Dreaming Festival · Medetroit 2026', 'https://ra.co/events/2355685']],
      },
      {
        title: 'Una pista bajo la fábrica',
        prose: [
          'En el video del toque de DJ Stingray, el recinto bajo tierra se llena de imágenes subacuáticas. Por una noche, la electrónica vuelve habitable lo que había quedado abandonado. Las pistas que sostienen colectivos como MOVE son otro rincón para la flor de Arango, una fuga que ocurre dentro de la ciudad industrial.',
          'Por debajo de esa pista corre el petróleo, arde el fuego de la fundición y el agua se vuelve electricidad. Ferrocarril, fuego y petróleo son las circulaciones de esta versión, y en el Visor conviven con las naves que llegan de afuera. De un lado quedan los cuerpos expuestos al hollín. Del otro despega la ciudad que el baile vuelve intergaláctica, con el hardware y la corriente de esa misma ciudad.',
        ],
        figure: ['Petróleo y agua', 'Corriente y hardware', 'Electrónica'],
        links: [machine('b02-hidroelectricidad', 'Hidroelectricidad'), machine('b02-ferrocarril', 'Ferrocarril'), machine('b06-techno', 'Techno')],
      },
      {
        title: 'Ciudad Futura',
        prose: [
          '«Ciudad Futura», de Dsum, entra al chasis de Medetroit por Monofónicos. Los ocho remixes de la pista hacen circular el mismo material con otros ritmos y atmósferas. En esa red de versiones, la ciudad que había movido carga por rieles, agua por turbinas y música en discos vuelve a distribuir sonido, ahora por un sello digital.',
          'En el Historial, el túnel de La Quiebra, la generación de Guadalupe I y la creación de EPM guardan sus fechas: 1929, 1932 y 1955. En la figura, el Ferrocarril y la Hidroelectricidad acoplan sus tiempos al de las fábricas, y el prensaje de discos gira en el mismo eje. Agua, oro y dinero cambian de conducción al pasar por esa máquina, y la bolsa lleva la aceleración de la industria hacia otra manera de hacer circular el valor.',
        ],
        figure: ['Ferrocarril', 'Hidroelectricidad', 'Fábrica y bolsa'],
        links: [git('b02', 'Medetroit en el Historial'), circuit('b02-hidroelectricidad', 'Circuito de la Hidroelectricidad'), machine('b02-ferrocarril', 'El Ferrocarril en la Maquinaria'), machine('b02-industria-discografica', 'Industria discográfica y prensaje'), ['Monofónicos · Ciudad Futura', 'https://monofonicos.net/albums/mnf013-dsum-ciudad-futura/']],
      },
    ],
  },
  'eterna-primavera': {
    label: 'v1.5', title: 'La Eterna', framework: 'La Eterna Primavera',
    sections: [
      {
        title: 'Cuando la estación se queda',
        prose: [
          'El Combo de las Estrellas canta «Cuando me vaya» mientras la orquesta sostiene el baile. La canción anuncia una partida sin soltar todavía a quienes bailan. La Eterna Primavera vive de una prórroga parecida: a la estación que se acaba la vuelven a poner en cartel, como se vuelve a convocar una Ciudad Primavera para el concierto de J Balvin.',
          'En 1957 las flores tomaron el recorrido oficial del desfile de silleteros. Ya tenían otros caminos: habían bajado de Santa Elena a la espalda de quienes las cultivaban y las cargaban. De ese paso aprende La Eterna a convertir una flor que dura unos días en una imagen que se actualiza cada vez que hace falta.',
        ],
        figure: ['Cultivo', 'Desfile', 'Ciudad Primavera'],
        links: [['Desfile oficial de 1957 · Historial', '/?mode=git&event=event-r4-desfile-1957']],
      },
      {
        title: 'El aire que se vende',
        prose: [
          'En el registro de Ciudad Primavera, el escenario devuelve la flor amplificada al público. Detrás del brillo, La Eterna sigue enchufada a la pequeña Detroit. Su circulación es la energía: la corriente hidroeléctrica sostiene una ciudad cada vez más acelerada, y las avionetas prolongan hacia arriba el impulso de la fábrica y del ferrocarril.',
          'La primavera deja mirar ese crecimiento como si todavía se estuviera en el Sitio de Aná. La flor persiste, y en el valle también se acumula el hollín. El SIATA mide esa atmósfera con sensores. La promesa de un clima perpetuo es una frase de promoción, y pone la ciudad a la venta con una sola de las dos imágenes.',
        ],
        figure: ['Hidroelectricidad', 'Aire y avionetas', 'Promoción'],
        links: [machine('b03-clima', 'Clima'), machine('b04-aeronautica', 'Aeronáutica'), machine('b03-flor', 'Flor')],
      },
      {
        title: 'Lo que se abre en el espejismo',
        prose: [
          'En «Espejismo», el tránsito por Santa devuelve la primavera a la montaña. La montaña adentro hizo este disco en Santa Elena, y ahí la flor de La Eterna tiene otro espesor. La belleza puede traer de vuelta lo que la proyección había dejado atrás: el cultivo, la neblina y la montaña que todavía respira.',
          'El Circuito deja seguir la flor en dos direcciones. Una llega a Ciudad Primavera, donde la estación se vuelve espectáculo. La otra baja al suelo que la hace crecer, a la silleta y a las familias que la componen con lo que cultivan. En el Historial, el desfile tiene su fecha; la montaña abre un tiempo que esa fecha apenas alcanza a tocar.',
        ],
        figure: ['Montaña', 'Flor', 'Proyección'],
        links: [['Ediciones Éter · Santa, catálogo', 'https://formaviva.com/ediciones-eter/santa'], git('b03', 'La Eterna en el Historial'), circuit('b03-flor', 'La Flor en el Circuito'), machine('b03-silleteros', 'La figura del silletero')],
      },
    ],
  },
  'medellin-de-las-nieves': {
    label: 'v2.0', title: 'Metrallo', framework: 'Plata o plomo',
    sections: [
      {
        title: 'El preso',
        prose: [
          '«El preso», de Fruko y sus Tesos, canta desde el encierro, y la salsa lo pone a bailar en la calle. Lo que duele y lo que mueve el cuerpo se sostienen en un mismo compás. En las músicas de baile de la época, del chucu chucu a la salsa, esa convivencia deja dar visaje en medio del caos. Es un modo ch’ixi-chhixi de seguir bailando una vida que pesa.',
          'Metrallo le mete una erre a Medallo. El giro quedó por escrito, junto a Medallo y Metrallín, en el estudio en que Castañeda Naranjo y Henao Salazar siguen esos usos entre novela y prensa; los mismos autores llaman parlache al habla que lxs jóvenes de los barrios populares hicieron suya. Aquí el nombre toma el marco Plata o plomo para seguir cómo la amenaza se instala en los cuerpos, las rutas y las maneras de hablar.',
        ],
        figure: ['Encierro', 'Salsa', 'Visaje'],
        links: [['Castañeda Naranjo y Henao Salazar · 2014, p. 87', 'https://revistavirtual.ucn.edu.co/index.php/RevistaUCN/article/download/553/1099/2731']],
      },
      {
        title: 'Madre Muerte',
        prose: [
          'En una cara de Sacrilegio, Parabellum puso «Madre Muerte»; en la otra, «Engendro 666». La etiqueta fecha la grabación en marzo de 1987. El ultrametal lleva a la escucha la densidad de una época en que la ciudad incorporó a su tráfico la sangre, el plomo, la metralla y la cocaína.',
          'Sangre y nieve son las circulaciones de esta versión. En el Visor la nieve desciende por Metrallo y la sangre late en sus conductos. La pequeña Detroit sigue ahí, con su capacidad de mover cosas a gran velocidad, y esa capacidad sirve ahora a la circulación que le come el futuro a la ciudad. La música pone el oído en lo que queda del cuerpo bajo esa presión.',
        ],
        figure: ['Sangre', 'Plomo', 'Nieve'],
        links: [machine('b04-nieve', 'Nieve en la Maquinaria'), machine('b04-parlache', 'Parlache')],
      },
      {
        title: '¿Es bala o pólvora?',
        prose: [
          'En «bala-pólvora eterna», NANAY deja la pregunta suspendida sobre la ciudad: ¿estamos matándonos o celebrando? Un estallido puede caer de los dos lados de la escucha. Cuando lo que viene es Medallo City, esa indeterminación vuelve como luces proyectadas sobre una matanza.',
          'El Circuito lleva de Metrallo a la entrada de Miami, a Medellificación y al crash. En el Historial se puede seguir la diferencia entre el daño fechado y la ficción de un sistema que explota. Entre el baile, la cantina y la despedida, la fiesta y el dolor comparten una pieza. La luz de la fiesta persiste en una rama; en otra queda lo que la ciudad perdió.',
        ],
        figure: ['Metrallo', 'Entrada Miami', 'Crash'],
        links: [git('b04', 'Metrallo en el Historial'), circuit('b04', 'Metrallo y sus conexiones'), machine('b04-fiesta-dolor', 'Fiesta y dolor')],
      },
    ],
  },
  'ciudad-podrida': {
    label: 'Crash', title: 'Mierdallo', framework: 'No-Futuro · Ciudad Podrida',
    sections: [
      {
        title: 'Miseria de Medallo',
        prose: [
          'Fértil Miseria pronuncia el nombre familiar de la ciudad junto a la miseria que la habita. Mierdallo es la Ciudad Podrida que nombra el punk, el presente hecho mierda cuando se cae la promesa de futuro. El nombre se extiende por el rizoma que Carlos Alberto David Bravo sigue en Castilla, entre galladas, bandas y fanzines que se rompen y vuelven a brotar.',
          'Perder el futuro abre otro camino en el tiempo. Hay quien dice que el pasado era mejor y, desde ese mismo presente, arma una banda. Lo que una versión de la ciudad expulsa alimenta otro modo de vivir, en el mismo suelo que alimenta la flor. El crash corta la promesa del progreso, y la música empieza a hacer algo con el corte.',
        ],
        figure: ['Ciudad Podrida', 'Rizoma Punk', 'No-Futuro'],
      },
      {
        title: 'Vagabundo soy',
        prose: [
          '«Vagabundo soy» lleva al baile la tristeza de andar sin un lugar seguro adonde llegar. Después del crash, perder el futuro puede sonar a despecho. Esa música deja vivir la contradicción en el cuerpo, triste y todavía bailando, ch’ixi-chhixi.',
          'El humo es la circulación del crash. Cruza la Ciudad Podrida y deja ver a ratos lo que la rodea, hasta el morro de basura de Moravia. Se pierden las rutas de ascenso y se abren otros caminos entre el barrio, la cantina y la música. El paso quebrado del punk y la vuelta del baile guardan maneras distintas de seguir.',
        ],
        figure: ['Humo', 'Despecho', 'Baile'],
        links: [machine('b04-despecho', 'Despecho'), circuit('b05', 'Cruces de la Ciudad Podrida'), machine('b05-moravia', 'Moravia')],
      },
      {
        title: 'Mierdallo City™',
        prose: [
          'NANAY le pone una marca a Mierdallo. La misma palabra que escupía el punk puede volver registrada, circular como imagen y vender el recuerdo del desastre. «Mierdallo City™» hace oír esa posibilidad dentro del nombre.',
          'En el Historial, No-Futuro guarda el corte, y el Rizoma Punk abre una puerta lateral: fanzines escritos a máquina, bares que fueron refugio, un EP en Discos Fuentes. El Circuito lleva de ahí al arranque de Medallo City. Después del crash, la ciudad vuelve a circular por visajes, pantallas y memes que recompilan versiones anteriores, y la transición deja oír la diferencia entre un futuro perdido y el que ahora se proyecta.',
        ],
        figure: ['Crash', 'Memética', 'Virtual Machine'],
        links: [git('b05', 'El crash en el Historial'), circuit('b07', 'Del crash a Medallo City'), machine('b05-rizoma-punk', 'El rizoma punk')],
      },
    ],
  },
  medellinnovation: {
    label: 'v3.0 · Virtual Machine', title: 'Medallo City', framework: 'Medellín, aquí todo florece',
    sections: [
      {
        title: 'Welcome to Medellín',
        prose: [
          'Maluma abre Papi Juancho con «Medallo City». En el video, la torre Coltejer vuelve a definir desde arriba el perfil de la ciudad. Quien baja del aeropuerto por Las Palmas lee Welcome to Medellín antes que Bienvenido a Medellín. La ciudad le habla al de afuera con un nombre que deja oír el Medallo de acá.',
          'Medallo City es la Virtual Machine v3.0. Ejecuta la Villa, la industria y La Eterna como materiales que se pueden volver a combinar. La Tacita de Plata reaparece en un llamado municipal y la primavera vuelve como marca, «Medellín, aquí todo florece». Desde la imagen de la calle, el fénix forzado reaparece en videos, series y festivales. Dentro de la misma versión corre Medellinnovation, que ofrece esa recombinación como promesa de innovación y toma El Valle del Software por marco.',
        ],
        figure: ['Medallo de acá', 'Medallo City', 'Virtual Machine'],
      },
      {
        title: 'Medellificación',
        prose: [
          'AlcolirykoZ pone la medellificación en la voz. La palabra hace oír una ciudad que se vuelve imagen de sí misma hasta circular como destino, propiedad y oportunidad de inversión. En el relato de la canción, a Gilmer le piden el apartamento para subir el arriendo y alquilarlo por Airbnb. La voz sigue ese paso de habitante a cliente, y el meme viaja más rápido que el barrio del que toma sus señas.',
          'Carretera, datos y metro son las circulaciones de esta versión. La vía por la que baja quien llega del aeropuerto comparte la Maquinaria con las redes de datos, y las dos llevan a lugares que el visitante ya vio en pantallas. El metro, que empezó a operar entre Niquía y Poblado en 1995, sube después en cables hacia las laderas. La ciudad virtualizada ocupa suelo: su señal tiene cables, corriente y cuerpos que trabajan.',
        ],
        figure: ['Carretera y metro', 'Datos e imagen', 'Turismo y renta'],
        links: [['AlcolirykoZ · Medellificación, video oficial', 'https://www.youtube.com/watch?v=TE1qzHz7goU'], machine('b04-medellificacion', 'Medellificación'), machine('b06-visaje-memetica', 'Visaje y memética'), machine('b06-reordenamientos', 'Urbanismo social y metrocables')],
      },
      {
        title: '¿Sueñan las bichotas con ovejas sintéticas?',
        prose: [
          '«hiperb», de NANAY, entra por el plástico de una ciudad que también se rehace el cuerpo. Medellín silicona, la cultura de lo pimped y la bichota suenan aquí como superficies construidas. Pueden volver visible una manera de hacerse propia la imagen y, a la vez, circular en la economía que la pone a trabajar.',
          'El Circuito enlaza la Silicona y la entrada de Miami con la repetición memética, del carriel al reel. Medellinnovation suma a esa versión de sí El Valle del Software, Ruta N, el Distrito de Ciencia, Tecnología e Innovación y el SIATA, que también oye el valle con una red de estaciones de ruido. El pop y sus parches cívicos, el visaje memético y el software circulan por la misma versión, y las anteriores vuelven por sus voces, sus materiales y las imágenes que quedaron disponibles para otra ejecución.',
        ],
        figure: ['Silicona', 'Medellinnovation', 'Recombinación'],
        links: [git('b07', 'Virtual Machine v3.0 en el Historial'), circuit('b07', 'Medallo City en el Circuito'), machine('b06-valle-software', 'El Valle del Software'), machine('b07-siata', 'SIATA')],
      },
    ],
  },
};

export const versionFolios = VERSION_KEYS.flatMap(key =>
  VERSION_TRACKS[key].map((track, stage) => ({
    id: 'version-' + track.id,
    version: key,
    target: { kind: 'node', id: WORLD_KEYS[key] },
    revision: 1,
    mode: ['sonico', 'data', 'operacion'][stage],
    stage,
    label: VERSION_SECTIONS[stage],
    weight: VERSION_WEIGHTS[stage],
    key: versionStageKey(key, stage),
    ...(stage ? { after: 'version-' + VERSION_TRACKS[key][stage - 1].id } : {}),
    alternatives: [[{ recording: 'version-' + track.id, seconds: VERSION_SECONDS }]],
    track,
    section: versions[key].sections[stage],
  })),
);

export const versionTargets = Object.fromEntries([
  ...VERSION_KEYS.map(key => [WORLD_KEYS[key], key]),
  ['b06', 'medellinnovation'],
]);
