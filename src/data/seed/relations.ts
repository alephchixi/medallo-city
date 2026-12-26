// Las conexiones: qué une a qué, y por qué.
import type { RelationRecord } from '../../domain/types';

export const SEED_RELATIONS: RelationRecord[] = [
 {
  "id": "rel-seq-init-b01",
  "sourceId": "init-ana-metellinum",
  "targetId": "b01",
  "kind": "reading-sequence",
  "label": "del sitio de libres a la villa",
  "explanation": "Del sitio de libres de Aná se pasa a la villa. La distinción de Álvarez entre Aná y San Lorenzo y el auto de 1675 que refiere Jaramillo sostienen el paso.",
  "status": "project-decision",
  "sourceIds": [
   "h3-f6-011-f012-a",
   "h3-f6-011-f012-j"
  ],
  "claimIds": [
   "p24-ana-san-lorenzo",
   "p24-auto-villa"
  ]
 },
 {
  "id": "rel-seq-b01-b02",
  "sourceId": "b01",
  "targetId": "b02",
  "kind": "reading-sequence",
  "label": "se proyecta en la máquina industrial (v0.2)",
  "explanation": "De la Villa se pasa a La Pequeña Detroit: del orden de la plaza al de la fábrica.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-seq-b02-b03",
  "sourceId": "b02",
  "targetId": "b03",
  "kind": "reading-sequence",
  "label": "de producir a mostrarse en flor",
  "explanation": "De la ciudad que produce se pasa a la que se muestra en flor: de La Pequeña Detroit a La Eterna.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-seq-b03-b04",
  "sourceId": "b03",
  "targetId": "b04",
  "kind": "reading-sequence",
  "label": "se desborda en el meridiano psicotrópico (v2.0)",
  "explanation": "De La Eterna se pasa a Metrallo: la imagen primaveral queda frente a otro régimen de exposición.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-seq-b04-b05",
  "sourceId": "b04",
  "targetId": "b05",
  "kind": "reading-sequence",
  "label": "el asedio termina en caída",
  "explanation": "De Metrallo se pasa a Mierdallo: el asedio y el No-Futuro quedan uno junto al otro.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-seq-b05-b06",
  "sourceId": "b05",
  "targetId": "b06",
  "kind": "reading-sequence",
  "label": "después de la caída, una imagen que corre sola",
  "explanation": "Cuando la promesa de futuro deja de sostener la ciudad, lo que sigue corriendo es su relato: la imagen que se reproduce en pantallas y recorridos, encima de las versiones rotas.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-prog-metellinum-init",
  "sourceId": "ext-metellinum",
  "targetId": "init-ana-metellinum",
  "kind": "manifests",
  "label": "la librería colonial",
  "explanation": "Metellinum trae su librería colonial al Sitio de Aná, que Álvarez distingue del pueblo indígena de San Lorenzo. Las dos demarcaciones no se equiparan.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-011-f012-a"
  ],
  "claimIds": [
   "p24-ana-san-lorenzo"
  ]
 },
 {
  "id": "rel-ext-metellinum-b01",
  "sourceId": "ext-metellinum",
  "targetId": "b01",
  "kind": "fork",
  "label": "de la matriz colonial sale una villa",
  "explanation": "De Metellinum deriva la Villa: la matriz colonial toma forma en el auto de 1675 que refiere Jaramillo.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-011-f012-j"
  ],
  "claimIds": [
   "p24-auto-villa"
  ]
 },
 {
  "id": "rel-ext-new-york-b01",
  "sourceId": "ext-new-york",
  "targetId": "b01",
  "kind": "fork",
  "label": "el deseo mercantil y de altura",
  "explanation": "New York entra en esta versión como referencia del deseo mercantil y de altura.",
  "status": "interpretation",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-ext-detroit-b02",
  "sourceId": "ext-detroit",
  "targetId": "b02",
  "kind": "fork",
  "label": "el espejo de la ciudad del motor",
  "explanation": "Detroit se bifurca hacia La Pequeña Detroit: la industria del valle leída en el espejo de la ciudad del motor.",
  "status": "interpretation",
  "sourceIds": [
   "r5-arango-medellin-a-solas"
  ],
  "claimIds": [
   "r5-arango-hollin"
  ]
 },
 {
  "id": "rel-opt-detroit-eterna",
  "sourceId": "b02",
  "targetId": "b03",
  "kind": "transforms",
  "label": "optimización estética interna sobre La Pequeña Detroit",
  "explanation": "La Eterna optimiza la estética de La Pequeña Detroit: la producción queda detrás y la flor delante.",
  "status": "interpretation",
  "sourceIds": [
   "r5-arango-medellin-a-solas"
  ],
  "claimIds": [
   "r5-arango-hollin"
  ]
 },
 {
  "id": "rel-miami-medellificacion",
  "sourceId": "ext-miami",
  "targetId": "api-medellificacion",
  "kind": "transforms",
  "label": "una imagen que sale y vuelve",
  "explanation": "Miamification y Medellificación se comparan por lo mismo: cómo sale, circula y vuelve una imagen de ciudad.",
  "status": "interpretation",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-medellificacion-b04",
  "sourceId": "api-medellificacion",
  "targetId": "b04",
  "kind": "manifests",
  "label": "interfaz y exportación de la narcocultura",
  "explanation": "Medellificación le trae a Metrallo la pregunta por los nombres que circulan. Su apoyo son los usos escritos del contranombre, y es un apoyo corto.",
  "status": "interpretation",
  "sourceIds": [
   "castaneda-henao-lectura-critica-2014"
  ],
  "claimIds": [
   "claim-metrallo-uso-documentado"
  ]
 },
 {
  "id": "rel-medellificacion-b06",
  "sourceId": "api-medellificacion",
  "targetId": "b06",
  "kind": "manifests",
  "label": "interfaz pop global y franquicia urbana",
  "explanation": "Medellificación lleva a Medallo City la circulación de imágenes; la marca anunciada en 2021 es la operación que la sostiene.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-019-f14216"
  ],
  "claimIds": [
   "p24-marca-florece-2021"
  ]
 },
 {
  "id": "rel-kext-medellin-metellinum",
  "sourceId": "kext-medellin-extremadura",
  "targetId": "ext-metellinum",
  "kind": "manifests",
  "label": "catolicismo, castellano y reino",
  "explanation": "Catolicismo, Latín-Castellano y Reino Español: los tres elementos del kernel de Medellín (Extremadura) corren en la dependencia Metellinum.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-kext-new-york",
  "sourceId": "kext-new-york",
  "targetId": "ext-new-york",
  "kind": "manifests",
  "label": "edificios, bolsa y cosmópolis",
  "explanation": "Edificación, Bolsa comercial y Kosmopolites: los tres elementos del kernel de New York corren en la dependencia New York.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-kext-detroit",
  "sourceId": "kext-detroit",
  "targetId": "ext-detroit",
  "kind": "manifests",
  "label": "fábrica, ferrocarril y reloj",
  "explanation": "Fábrica, Ferrocarril y Chronos: los tres elementos del kernel de Detroit corren en la dependencia Detroit.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-kext-silicon-valley",
  "sourceId": "kext-silicon-valley",
  "targetId": "ext-silicon-valley",
  "kind": "manifests",
  "label": "virtualización, audiovisión y memética",
  "explanation": "Virtualización, Audiovisión y Memética: los tres elementos del kernel de Silicon Valley corren en la dependencia Silicon Valley.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-kext-miami",
  "sourceId": "kext-miami",
  "targetId": "ext-miami-dependency",
  "kind": "manifests",
  "label": "intercambio, aviones y vicio",
  "explanation": "Intercambio, Aeronáutica y Vice: los tres elementos del kernel de Miami corren en la dependencia Miami.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-miami-api-dependency",
  "sourceId": "ext-miami-dependency",
  "targetId": "ext-miami",
  "kind": "opens-to",
  "label": "el puerto se vuelve interfaz",
  "explanation": "La dependencia Miami da paso a Miamification, su interfaz en el valle.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-rio-territorio-b01",
  "sourceId": "territorio-rio-medellin",
  "targetId": "b01-territorio",
  "kind": "sustains",
  "label": "soporte hidrográfico de la vega",
  "explanation": "El río entra como soporte territorial de la lectura de la Villa. El reparto de solares que transcribe Álvarez documenta una orden sobre el centro, sin localizar por sí solo los playones o asentamientos ribereños.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-011-f012-a"
  ],
  "claimIds": [
   "p24-plaza-segregacion"
  ]
 },
 {
  "id": "rel-quebrada-santa-elena-b01",
  "sourceId": "territorio-quebrada-santa-elena",
  "targetId": "b01-territorio",
  "kind": "sustains",
  "label": "abastecimiento de agua dulce",
  "explanation": "La quebrada le daba el agua a la villa. Sobre su vega se trazaron los solares, y con ellos el orden de quién vive cerca de la plaza y quién se va más lejos.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-011-f012-f"
  ],
  "claimIds": [
   "p24-santa-elena-playa"
  ]
 },
 {
  "id": "rel-rio-hidroelectricidad",
  "sourceId": "territorio-rio-medellin",
  "targetId": "b02-hidroelectricidad",
  "kind": "analogy",
  "label": "agua urbana / generación regional",
  "explanation": "El río urbano y la generación hidroeléctrica se leen en comparación: dos maneras de convertir agua en ciudad. Guadalupe I, que EPM fecha en 1932, no está sobre el río Medellín; pertenece a una cadena regional de cuencas.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-014-f14180"
  ],
  "claimIds": [
   "p24-guadalupe-1932",
   "isc2-a003",
   "isc2-a004"
  ]
 },
 {
  "id": "rel-hidro-epm",
  "sourceId": "b02-hidroelectricidad",
  "targetId": "b02-epm",
  "kind": "sustains",
  "label": "matriz técnica de la empresa pública",
  "explanation": "La generación hidroeléctrica sostiene a EPM: Guadalupe I opera desde 1932 y la empresa nace en 1955, al reunir agua, alcantarillado, energía y telecomunicaciones. La red es anterior a la institución que la administra.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-014-f14180",
   "h3-f6-015-f14187"
  ],
  "claimIds": [
   "p24-guadalupe-1932",
   "p24-epm-1955",
   "isc2-a003",
   "isc2-a004"
  ]
 },
 {
  "id": "rel-epm-reordenamientos",
  "sourceId": "b02-epm",
  "targetId": "b06-reordenamientos",
  "kind": "sustains",
  "label": "financiación de infraestructura cívica",
  "explanation": "Los recursos de los servicios públicos dejan la pregunta por lo que financian en los reordenamientos urbanos.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-015-f14187"
  ],
  "claimIds": [
   "p24-epm-1955"
  ]
 },
 {
  "id": "rel-b02-conurbacion-rio",
  "sourceId": "b02-conurbacion",
  "targetId": "territorio-rio-medellin",
  "kind": "transforms",
  "label": "canalización y polución del cauce",
  "explanation": "La ocupación metropolitana y la transformación del río van juntas en la lectura; la asociación de municipios y la canalización son hechos distintos.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-013-f14169",
   "h3-f6-013-f006"
  ],
  "claimIds": [
   "p24-amva-municipios",
   "p24-rio-urbanizacion"
  ]
 },
 {
  "id": "rel-flor-hollin",
  "sourceId": "b02-flor-hollin",
  "targetId": "b03-flor",
  "kind": "tension",
  "label": "humo fabril / jardín idílico",
  "explanation": "El humo de la fábrica y el jardín de la promoción quedan en fricción. Es un contraste de lectura mientras no se sitúe en una emisión y una imagen concretas.",
  "status": "interpretation",
  "sourceIds": [
   "r5-arango-medellin-a-solas"
  ],
  "claimIds": [
   "r5-arango-hollin"
  ]
 },
 {
  "id": "rel-flor-mala-hierba",
  "sourceId": "b03-flor",
  "targetId": "b05-mala-hierba",
  "kind": "tension",
  "label": "jardín podado / crecimiento no normado",
  "explanation": "La flor de promoción y la mala hierba del punk que describe Bravo se enfrentan: jardín podado contra crecimiento sin norma.",
  "status": "interpretation",
  "sourceIds": [
   "bravo-mala-hierba"
  ],
  "claimIds": [
   "claim-rizoma-punk"
  ]
 },
 {
  "id": "rel-tacita-ciudad-podrida",
  "sourceId": "b01-ontologia",
  "targetId": "b05-ciudad-podrida",
  "kind": "tension",
  "label": "orden patricio / degradación colapsada",
  "explanation": "La pulcritud de La Tacita de Plata queda frente a la descomposición de La Ciudad Podrida. Es un contraste entre dos imágenes, no una transformación histórica demostrada.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-011-f012-o",
   "bravo-mala-hierba"
  ],
  "claimIds": [
   "p24-tacita-1846",
   "r5-bravo-p10"
  ]
 },
 {
  "id": "rel-valle-software-rebusque",
  "sourceId": "b06-valle-software",
  "targetId": "b06-parches-civicos",
  "kind": "tension",
  "label": "promesa tecnológica / operación de imagen",
  "explanation": "La promesa tecnológica del Valle del Software roza con los Parches cívicos: son programas y operaciones de imagen distintos. Parches cívicos no representa a toda la economía popular.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-018-f14219"
  ],
  "claimIds": [
   "p24-valle-plan"
  ]
 },
 {
  "id": "rel-k01-b01",
  "sourceId": "k01",
  "targetId": "b01-capitalidad",
  "kind": "manifests",
  "label": "monopolio mercantil temprano",
  "explanation": "La Villa se vuelve centro: en 1826, según Álvarez, la designan capital de Antioquia.",
  "status": "project-decision",
  "sourceIds": [
   "h3-f6-011-f012-a"
  ],
  "claimIds": [
   "p24-capital-1826"
  ]
 },
 {
  "id": "rel-k02-b01",
  "sourceId": "k02",
  "targetId": "b01-limpieza",
  "kind": "manifests",
  "label": "decretos de aseo y policía",
  "explanation": "Limpieza se lee en la licencia de policía que en 1871 se exigió para pedir limosna, registrada por Ortiz Mesa. La disposición vale para ese año.",
  "status": "project-decision",
  "sourceIds": [
   "h3-f6-011-f012-o"
  ],
  "claimIds": [
   "p24-limosna-1871"
  ]
 },
 {
  "id": "rel-k02-b03",
  "sourceId": "k02",
  "targetId": "b03-belleza-genero",
  "kind": "manifests",
  "label": "pedagogía del ornato cívico",
  "explanation": "Limpieza organiza una lectura de la selección visual de la interfaz floral. La nota promocional municipal ofrece una imagen a examinar.",
  "status": "project-decision",
  "sourceIds": [
   "h3-f6-016-f14202"
  ],
  "claimIds": [
   "p24-eterna-promocion"
  ]
 },
 {
  "id": "rel-k04-b04",
  "sourceId": "k04",
  "targetId": "b04-metrallo",
  "kind": "manifests",
  "label": "extraer valor bajo asedio",
  "explanation": "Bajo asedio también se saca valor: el territorio que se controla y lo que pasa por él se vuelven recurso. Extracción se oye aquí en medio de la violencia.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-k04-b05",
  "sourceId": "k04",
  "targetId": "b05-crash",
  "kind": "manifests",
  "label": "residuo de la valorización",
  "explanation": "Extracción abre la pregunta por lo que queda como residuo en la lectura del crash.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-k05-b01",
  "sourceId": "k05",
  "targetId": "b01-exploits",
  "kind": "manifests",
  "label": "chicha clandestina y desacato",
  "explanation": "Aceleración se asoma en los juegos que, según Patiño, persistieron pese a su prohibición.",
  "status": "project-decision",
  "sourceIds": [
   "h3-f6-011-f012-p"
  ],
  "claimIds": [
   "p24-juegos-prohibicion"
  ]
 },
 {
  "id": "rel-k05-b05",
  "sourceId": "k05",
  "targetId": "b05-ultrametal",
  "kind": "manifests",
  "label": "vértigo hecho sonido",
  "explanation": "Subir el ritmo, llegar primero, producir más. En el ultrametal esa orden se oye por el otro extremo: tanta velocidad que ya no lleva a ninguna parte.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-k07-b06",
  "sourceId": "k07",
  "targetId": "b06-fenix-fantasma",
  "kind": "manifests",
  "label": "tutela del relato de rehabilitación",
  "explanation": "Patriarcado pregunta quién puede producir y cambiar el relato de Medallo City.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-escucha-b06-diciembre",
  "sourceId": "metodo-escucha",
  "targetId": "b06-diciembre",
  "kind": "manifests",
  "label": "diciembre como tregua cívica",
  "explanation": "La oída ch’ixi propone escuchar cómo luces, comida y baile sincronizan una escena de diciembre. Una tregua de toda la ciudad no se deduce de la celebración.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-flor-mala-hierba-primavera",
  "sourceId": "b05-mala-hierba",
  "targetId": "b06-primavera-actualizada",
  "kind": "reactivates",
  "label": "maleza reactivada como paisajismo corregido",
  "explanation": "La mala hierba reaparece corregida: la maleza del crash vuelve como paisajismo en los corredores verdes.",
  "status": "interpretation",
  "sourceIds": [
   "bravo-mala-hierba"
  ],
  "claimIds": [
   "r5-bravo-p10"
  ]
 },
 {
  "id": "rel-analogia-detroit",
  "sourceId": "ext-detroit",
  "targetId": "b02-pequena-detroit",
  "kind": "analogy",
  "label": "resonancia estructural Motor City / metalmecánica",
  "explanation": "Pequeña Detroit es una analogía: Motor City y la metalmecánica del valle puestas una junto a otra.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-015-f14190"
  ],
  "claimIds": [
   "p24-simesa-1938"
  ]
 },
 {
  "id": "rel-reactiva-medetroit",
  "sourceId": "b02-pequena-detroit",
  "targetId": "b04-medetroit",
  "kind": "reactivates",
  "label": "el paradigma industrial reactivado bajo asedio",
  "explanation": "La fundición y el turno ya eran la comparación con Detroit. Con los despidos de los ochenta la comparación vuelve, y ahora habla de la fábrica que cierra.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-008-f073"
  ],
  "claimIds": [
   "r5-cnmh-crisis"
  ]
 },
 {
  "id": "rel-medetroit-no-futuro",
  "sourceId": "b04-medetroit",
  "targetId": "b05-no-futuro",
  "kind": "tension",
  "label": "colapso industrial / exploit del tiempo",
  "explanation": "La fábrica que despide y el porvenir negado se rozan: Medetroit y No-Futuro leen juntos trabajo y futuro, sin cerrar otras trayectorias de la ciudad.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-008-f073",
   "h3-f6-023-f14281"
  ],
  "claimIds": [
   "r5-cnmh-crisis",
   "p24-rodrigo-1990"
  ]
 },
 {
  "id": "rel-limpieza-pretty-dirty",
  "sourceId": "b01-limpieza",
  "targetId": "b06-pretty-dirty",
  "kind": "transforms",
  "label": "higienismo transmutado en pulcritud estética",
  "explanation": "La higiene que ordenaba la ciudad vuelve como estilo: pretty o dirty, pulcritud o calle. En los dos casos alguien decide quién puede aparecer y cómo.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-011-f012-o",
   "p25-pretty-dirty"
  ],
  "claimIds": [
   "p24-tacita-1846",
   "p25-pretty-dirty-catalogo"
  ]
 },
 {
  "id": "rel-k03-arrieria",
  "sourceId": "k03",
  "targetId": "b01-arrieria-huasca",
  "kind": "manifests",
  "label": "pregón como exhibición y advertencia",
  "explanation": "La GUI abre una lectura del visaje y de la presentación sonora en el camino.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-k03-perifericos",
  "sourceId": "k03",
  "targetId": "b04-perifericos",
  "kind": "manifests",
  "label": "prótesis como exhibición armada",
  "explanation": "La GUI abre una lectura del visaje como presentación del cuerpo mediante objetos.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-arrieria-perifericos",
  "sourceId": "b01-arrieria-huasca",
  "targetId": "b04-perifericos",
  "kind": "transforms",
  "label": "del pregón a la contramarca armada",
  "explanation": "La lectura entre mundos pone en relación códigos del camino y objetos corporales del asedio.",
  "status": "interpretation",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-perifericos-visaje",
  "sourceId": "b04-perifericos",
  "targetId": "b06-visaje-memetica",
  "kind": "transforms",
  "label": "de la moto en las palmas al reel de TikTok",
  "explanation": "Los objetos con que un cuerpo se presenta pasan a la pantalla: de la moto al reel.",
  "status": "interpretation",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-arrieria-discografica",
  "sourceId": "b01-arrieria-huasca",
  "targetId": "b02-industria-discografica",
  "kind": "analogy",
  "label": "circulación: camino y prensaje",
  "explanation": "La escucha entre mundos acerca camino e industria discográfica como circuitos de circulación.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-013-f006"
  ],
  "claimIds": [
   "p24-arrieros-mercancias"
  ]
 },
 {
  "id": "rel-tension-aire-ultrametal",
  "sourceId": "b04-aire-radio",
  "targetId": "b05-ultrametal",
  "kind": "tension",
  "label": "espectro saturado / distorsión extrema",
  "explanation": "El aire ocupado por radios y avisos roza con el aire ocupado por la distorsión del ultrametal. Son aparatos distintos; lo que comparten es la saturación.",
  "status": "interpretation",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-ultrametal-pop",
  "sourceId": "b05-ultrametal",
  "targetId": "b06-pop",
  "kind": "analogy",
  "label": "del sismo subterráneo a la factoría global",
  "explanation": "Ultrametal y pop urbano se comparan como dos maneras de ocupar el territorio acústico.",
  "status": "interpretation",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-metrallo-opens-crash",
  "sourceId": "b04-metrallo",
  "targetId": "b05-crash",
  "kind": "opens-to",
  "label": "el asedio abre el crash",
  "explanation": "Los homicidios de 1991 pesan en las dos piezas. En una son la medida de una ciudad sitiada; en la otra, el año en que la promesa de progreso deja de correr.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-017-f14214"
  ],
  "claimIds": [
   "p24-homicidios-1991"
  ]
 },
 {
  "id": "rel-crash-reboot",
  "sourceId": "b05-crash",
  "targetId": "b06-reboot",
  "kind": "lineage",
  "label": "del crash nace el reboot institucional",
  "explanation": "Después de la caída hay que contar la ciudad de nuevo. La Línea K, en 2004, es uno de los lugares donde ese relato empieza, y donde se pregunta qué deja fuera.",
  "status": "interpretation",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-crash-fenix",
  "sourceId": "b05-crash",
  "targetId": "b06-fenix-fantasma",
  "kind": "lineage",
  "label": "la ceniza como materia del fénix",
  "explanation": "El fénix de Medallo City se lee frente al crash: qué retoma de la ceniza y qué deja fuera un relato de renacimiento.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-020-f14229"
  ],
  "claimIds": [
   "p24-narcos-sinopsis"
  ]
 },
 {
  "id": "rel-escucha-arrieria",
  "sourceId": "metodo-escucha",
  "targetId": "b01-arrieria-huasca",
  "kind": "manifests",
  "label": "pregón, campana y trova arriera",
  "explanation": "La oída entra a la arriería por lo que sonaba en el camino: el pregón, la campana, la trova. Desde ahí pregunta qué músicas se le acercan.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-escucha-obrera",
  "sourceId": "metodo-escucha",
  "targetId": "b02-maquina-obrera",
  "kind": "manifests",
  "label": "sirena fabril y reloj sincronizador",
  "explanation": "La oída ch’ixi propone entrar en el trabajo por sus señales y ritmos. La huelga de Bello ofrece un anclaje escrito.",
  "status": "project-decision",
  "sourceIds": [
   "h3-f6-014-f14185",
   "h3-f6-014-f14186"
  ],
  "claimIds": [
   "p24-huelga-bello-1920"
  ]
 },
 {
  "id": "rel-escucha-aire-radio",
  "sourceId": "metodo-escucha",
  "targetId": "b04-aire-radio",
  "kind": "manifests",
  "label": "radiotelefonía y frecuencias del asedio",
  "explanation": "La oída ch’ixi propone auscultar el espectro técnico y sus formas de aviso o control.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-escucha-ultrametal",
  "sourceId": "metodo-escucha",
  "targetId": "b05-ultrametal",
  "kind": "manifests",
  "label": "blast-beats del no futuro",
  "explanation": "La oída ch’ixi propone entrar en el ultrametal por la grabación, sus condiciones y su circulación.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-escucha-pop",
  "sourceId": "metodo-escucha",
  "targetId": "b06-pop",
  "kind": "manifests",
  "label": "factoría global del reggaetón",
  "explanation": "La oída ch’ixi propone entrar en el pop por obra, grabación, producción y circulación. La noticia del rodaje de Latin Flow es un anclaje audiovisual y no prueba un prestigio mundial.",
  "status": "project-decision",
  "sourceIds": [
   "h3-f6-020-f14231"
  ],
  "claimIds": [
   "p24-latin-flow-rodaje"
  ]
 },
 {
  "id": "rel-k07-patriarcado",
  "sourceId": "k07",
  "targetId": "b01-patriarcado",
  "kind": "manifests",
  "label": "padre-empresario y familia tutelar",
  "explanation": "Patriarcado organiza la lectura de los controles sobre relaciones y mujeres descritos por Patiño.",
  "status": "project-decision",
  "sourceIds": [
   "h3-f6-011-f012-p"
  ],
  "claimIds": [
   "p24-control-mujeres"
  ]
 },
 {
  "id": "rel-k06-flor-hollin",
  "sourceId": "k06",
  "targetId": "b02-flor-hollin",
  "kind": "manifests",
  "label": "antítesis flor/hollín",
  "explanation": "En la RAM, flor y hollín coexisten en fricción: ninguno limpia al otro.",
  "status": "project-decision",
  "sourceIds": [
   "rivera-cusicanqui-mundo-chixi",
   "ensayos-chixi-cusicanqui"
  ],
  "claimIds": [
   "p24-taypi-friccion",
   "claim-chixi-condition"
  ]
 },
 {
  "id": "rel-k06-pretty-dirty",
  "sourceId": "k06",
  "targetId": "b06-pretty-dirty",
  "kind": "manifests",
  "label": "fricción ch’ixi entre pulcritud y calle",
  "explanation": "La RAM mantiene juntas las diferencias de Pretty/dirty sin hacerlas una fusión. Rivera aporta un método ch’ixi.",
  "status": "project-decision",
  "sourceIds": [
   "ensayos-chixi-cusicanqui",
   "rivera-cusicanqui-mundo-chixi"
  ],
  "claimIds": [
   "claim-chixi-condition"
  ]
 },
 {
  "id": "rel-k05-aceleracion",
  "sourceId": "k05",
  "targetId": "b02-aceleracion",
  "kind": "manifests",
  "label": "aceleración industrial del valle",
  "explanation": "Aceleración toma cuerpo en el valle industrial: los tiempos de producir frente a los de vivir y moverse.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-aire-aeronautica",
  "sourceId": "territorio-aire",
  "targetId": "b04-aeronautica",
  "kind": "sustains",
  "label": "autopista invisible de la aviación clandestina",
  "explanation": "Desde el aeropuerto Olaya Herrera salían cargamentos al exterior. El mismo aire que lleva el clima y las señales fue pista y ruta de salida.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-008-f073"
  ],
  "claimIds": [
   "r5-cnmh-olaya"
  ]
 },
 {
  "id": "rel-nadaismo-rizoma",
  "sourceId": "b05-nadaismo",
  "targetId": "b05-rizoma-punk",
  "kind": "analogy",
  "label": "desacatos nadaístas y punk en comparación",
  "explanation": "El manifiesto de 1958 se pone junto a la memoria punk que describe Bravo: dos desacatos distintos, sin genealogía entre ellos y sin sumar a Débora Arango al movimiento.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-019-f14217",
   "bravo-mala-hierba"
  ],
  "claimIds": [
   "p24-nadaismo-1958",
   "claim-rizoma-punk"
  ]
 },
 {
  "id": "rel-rizoma-ultrametal",
  "sourceId": "b05-rizoma-punk",
  "targetId": "b05-ultrametal",
  "kind": "lineage",
  "label": "de la autogestión punk al ultrametal",
  "explanation": "Las redes del rizoma punk dejan la pregunta por quién pudo sostener las grabaciones del ultrametal.",
  "status": "interpretation",
  "sourceIds": [
   "bravo-mala-hierba"
  ],
  "claimIds": [
   "claim-rizoma-punk"
  ]
 },
 {
  "id": "rel-k01-innovacion",
  "sourceId": "k01",
  "targetId": "b06-innovacion",
  "kind": "manifests",
  "label": "consagración global del marketing urbano",
  "explanation": "Capitalidad lee la proyección de un reconocimiento internacional. El concurso anunciado por Citi en 2013 ancla un episodio.",
  "status": "project-decision",
  "sourceIds": [
   "h3-f6-021-f14254"
  ],
  "claimIds": [
   "p24-award-2013"
  ]
 },
 {
  "id": "rel-escucha-kernel",
  "sourceId": "metodo-escucha",
  "targetId": "k01",
  "kind": "sustains",
  "label": "alimenta el encuentro con el Pachaboard",
  "explanation": "La Oída ch’ixi propone entrar al Pachaboard desde la ficción sónica y sus tensiones. El taypi de Rivera orienta una fricción sin síntesis; la placa y su método de escucha son elaboración de arquitectura.",
  "status": "project-decision",
  "sourceIds": [
   "rivera-cusicanqui-mundo-chixi",
   "ensayos-chixi-cusicanqui"
  ],
  "claimIds": [
   "p24-taypi-friccion",
   "claim-chixi-condition"
  ]
 },
 {
  "id": "rel-k08-b01-comercio",
  "sourceId": "k08",
  "targetId": "b01-comercio",
  "kind": "manifests",
  "label": "red mercantil y crédito arriero",
  "explanation": "El patrón de Comercio recoge el transporte y los encargos arrieros descritos en la historia vial. El vínculo ordena la lectura del intercambio.",
  "status": "project-decision",
  "sourceIds": [
   "h3-f6-013-f006"
  ],
  "claimIds": [
   "p24-arrieros-mercancias"
  ]
 },
 {
  "id": "rel-k08-b02-textil",
  "sourceId": "k08",
  "targetId": "b02-industria-textil",
  "kind": "manifests",
  "label": "mercado manufacturero y grandes telares",
  "explanation": "Los grandes telares producen para vender. Comercio se oye aquí en la tela que sale de la fábrica y busca mercado.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-k08-b03-turismo",
  "sourceId": "k08",
  "targetId": "b03-turismo",
  "kind": "manifests",
  "label": "mercantilización turística del paisaje",
  "explanation": "Comercio pasa por la promoción turística y por el trabajo de quienes componen las silletas. Un objetivo de promoción no es un ingreso probado.",
  "status": "project-decision",
  "sourceIds": [
   "h3-f6-016-f14202",
   "h3-f6-015-f14197"
  ],
  "claimIds": [
   "p24-eterna-promocion",
   "p24-silletas-familias"
  ]
 },
 {
  "id": "rel-k08-b04-meridiano",
  "sourceId": "k08",
  "targetId": "b04-meridiano",
  "kind": "manifests",
  "label": "meridiano psicotrópico y mercado global",
  "explanation": "Comercio organiza la pregunta del sistema por los circuitos del narcotráfico.",
  "status": "project-decision",
  "sourceIds": [
   "h3-f6-017-f14211"
  ],
  "claimIds": [
   "p24-tranquilandia-1984"
  ]
 },
 {
  "id": "rel-k08-b05-quiebre",
  "sourceId": "k08",
  "targetId": "b05-corrupted-state",
  "kind": "manifests",
  "label": "economías sumergidas del colapso",
  "explanation": "Comercio abre la pregunta por los intercambios que persisten en la lectura del crash.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-k08-b06-made-in-medellin",
  "sourceId": "k08",
  "targetId": "b06-made-in-medellin",
  "kind": "manifests",
  "label": "marca global y comercio de exportación",
  "explanation": "El comercio vende también la imagen de la ciudad: una marca que circula como cualquier otro producto.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-sit-hanan-b03",
  "sourceId": "cosmograma-hanan",
  "targetId": "b03",
  "kind": "situates",
  "label": "la eterna primavera como plano elevado",
  "explanation": "Una ciudad en primavera eterna es una promesa puesta en alto. Por eso la interfaz de las flores se mira desde el plano de arriba, el de lo que se imagina.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-sit-hanan-flor",
  "sourceId": "cosmograma-hanan",
  "targetId": "b03-flor",
  "kind": "situates",
  "label": "el lado bello de la flor",
  "explanation": "El runtime Hanan permite leer la flor como imagen de belleza que desborda su uso comercial.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-016-f14205"
  ],
  "claimIds": [
   "p24-orquideologia-1966"
  ]
 },
 {
  "id": "rel-sit-hanan-silleteros",
  "sourceId": "cosmograma-hanan",
  "targetId": "b03-silleteros",
  "kind": "situates",
  "label": "la flor que baja de la montaña",
  "explanation": "Hanan sitúa la lectura de altura junto al cultivo y armado de silletas que describe Artesanías de Colombia.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-015-f14197"
  ],
  "claimIds": [
   "p24-silletas-familias"
  ]
 },
 {
  "id": "rel-sit-hanan-clima",
  "sourceId": "cosmograma-hanan",
  "targetId": "b03-clima",
  "kind": "situates",
  "label": "el valle suspendido en su clima",
  "explanation": "Hanan sitúa la primavera continua como imagen de suspensión. La nota promocional usa ese apelativo.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-016-f14202"
  ],
  "claimIds": [
   "p24-eterna-promocion"
  ]
 },
 {
  "id": "rel-sit-hanan-actualizaciones",
  "sourceId": "cosmograma-hanan",
  "targetId": "b03-actualizaciones-florales",
  "kind": "situates",
  "label": "la flor reescrita como poesía",
  "explanation": "Hanan abre un lugar para las derivas poéticas de los motivos florales.",
  "status": "interpretation",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-sit-hanan-escucha",
  "sourceId": "cosmograma-hanan",
  "targetId": "metodo-escucha",
  "kind": "situates",
  "label": "la escucha atenta a lo sutil",
  "explanation": "La Oída ch’ixi entra en Hanan Pacha para atender a lo sutil y al volumen bajo. No sube a un plano mejor: la misma escucha corre en Kay y en Uku Pacha.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-sit-hanan-montanas",
  "sourceId": "cosmograma-hanan",
  "targetId": "territorio-filos-cerros",
  "kind": "situates",
  "label": "montaña, neblina y altura",
  "explanation": "Hanan Pacha conecta la entrada de altura con las laderas como motivo de escucha.",
  "status": "interpretation",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-sit-hanan-b06",
  "sourceId": "cosmograma-hanan",
  "targetId": "b06",
  "kind": "situates",
  "label": "lo que la ciudad levanta",
  "explanation": "Hanan Pacha abre en Medallo City una entrada de atención y volumen bajo.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-sit-hanan-primavera-actualizada",
  "sourceId": "cosmograma-hanan",
  "targetId": "b06-primavera-actualizada",
  "kind": "situates",
  "label": "la flor que persiste en la ciudad actual",
  "explanation": "Hanan abre un lugar para la persistencia poética de la imagen primaveral.",
  "status": "interpretation",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-sit-hanan-metrocable",
  "sourceId": "cosmograma-hanan",
  "targetId": "b06-reordenamientos",
  "kind": "situates",
  "label": "la maquinaria que se eleva",
  "explanation": "Hanan sitúa el ascenso del cable dentro de la lectura de altura. La fecha comercial de la Línea K procede del operador; el runtime es una asignación de arquitectura.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-019-f14227"
  ],
  "claimIds": [
   "p24-linea-k-2004"
  ]
 },
 {
  "id": "rel-sit-hanan-arrieria",
  "sourceId": "cosmograma-hanan",
  "targetId": "b01-arrieria-huasca",
  "kind": "situates",
  "label": "la trova en el camino de montaña",
  "explanation": "Los arrieros andaban por lo alto y las canciones se aprendían de oídas. Desde ahí se escuchan: caminos de montaña con tiples, bambucos y pasillos.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-013-f006"
  ],
  "claimIds": [
   "p24-arrieros-mercancias"
  ]
 },
 {
  "id": "rel-sit-kay-kernel",
  "sourceId": "cosmograma-kay",
  "targetId": "kernel",
  "kind": "situates",
  "label": "la placa, en el mundo de aquí",
  "explanation": "El Pachaboard corre dentro de Kay Pacha: su CPU, su Programa Medellín, sus Zero-day bugs y su RAM operan en la ciudad, su maquinaria y sus versiones, en conexión con los otros dos planos.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-sit-kay-b01",
  "sourceId": "cosmograma-kay",
  "targetId": "b01",
  "kind": "situates",
  "label": "la perfección de La Tacita de Plata",
  "explanation": "Kay Pacha sitúa la Villa en el runtime de las manifestaciones materiales. Orden, lujo y pulcritud son preguntas del recorrido, no propiedades de toda la población.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-sit-kay-ontologia",
  "sourceId": "cosmograma-kay",
  "targetId": "b01-ontologia",
  "kind": "situates",
  "label": "normar, limpiar, distinguir",
  "explanation": "Kay Pacha sitúa la entrada Ontología de La Tacita de Plata en la pregunta por norma e imagen pública.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-011-f012-o",
   "h3-f6-011-f012-a"
  ],
  "claimIds": [
   "p24-tacita-1846",
   "p24-plaza-segregacion"
  ]
 },
 {
  "id": "rel-sit-kay-medayork",
  "sourceId": "cosmograma-kay",
  "targetId": "b01-medallo-york",
  "kind": "situates",
  "label": "rascacielos y lujo mercantil",
  "explanation": "Kay Pacha sitúa la aspiración de altura y comercio de MedaYork en la superficie visible. Es una ubicación interpretativa: rascacielos e instituciones se documentan aparte.",
  "status": "interpretation",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-sit-kay-b02",
  "sourceId": "cosmograma-kay",
  "targetId": "b02",
  "kind": "situates",
  "label": "la maquinaria fabril",
  "explanation": "Kay Pacha sitúa La Pequeña Detroit: el plano del trabajo y la infraestructura.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-sit-kay-discografica",
  "sourceId": "cosmograma-kay",
  "targetId": "b02-industria-discografica",
  "kind": "situates",
  "label": "la superficie acústica",
  "explanation": "Kay sitúa la producción y la circulación de discos en la superficie material: estudio, prensado y distribución, las funciones que describe Arias Calle.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-015-f065"
  ],
  "claimIds": [
   "p24-industria-musical"
  ]
 },
 {
  "id": "rel-sit-kay-feria",
  "sourceId": "cosmograma-kay",
  "targetId": "b03-feria",
  "kind": "situates",
  "label": "la flor como espectáculo",
  "explanation": "Kay sitúa el desfile en la superficie pública: la flor como espectáculo, desde el desfile oficial de 1957.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-016-f14198"
  ],
  "claimIds": [
   "p24-desfile-1957"
  ]
 },
 {
  "id": "rel-sit-kay-turismo",
  "sourceId": "cosmograma-kay",
  "targetId": "b03-turismo",
  "kind": "situates",
  "label": "el paisaje como producto",
  "explanation": "Kay Pacha sitúa la entrada turística de La Eterna en la pregunta por paisaje y consumo. Programas y efectos se documentan por separado.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-016-f14202"
  ],
  "claimIds": [
   "p24-eterna-promocion"
  ]
 },
 {
  "id": "rel-sit-kay-belleza",
  "sourceId": "cosmograma-kay",
  "targetId": "b03-belleza-genero",
  "kind": "situates",
  "label": "las formas del cuerpo",
  "explanation": "El runtime Kay Pacha sitúa la entrada de belleza en la pregunta por forma, imagen y cuerpo.",
  "status": "interpretation",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-sit-kay-b06",
  "sourceId": "cosmograma-kay",
  "targetId": "b06",
  "kind": "situates",
  "label": "la ciudad entera, aquí y ahora",
  "explanation": "Kay Pacha integra a Medallo City entera: la ciudad, su programa, sus luces y sus placeres.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-sit-kay-pop",
  "sourceId": "cosmograma-kay",
  "targetId": "b06-pop",
  "kind": "situates",
  "label": "el sonido de la superficie",
  "explanation": "Kay sitúa la circulación visible del pop y sus imágenes. El rodaje de Latin Flow ofrece un anclaje.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-020-f14231"
  ],
  "claimIds": [
   "p24-latin-flow-rodaje"
  ]
 },
 {
  "id": "rel-sit-kay-diciembre",
  "sourceId": "cosmograma-kay",
  "targetId": "b06-diciembre",
  "kind": "situates",
  "label": "luces y pólvora",
  "explanation": "Diciembre pasa en el cuerpo y en la calle: luces, pólvora y las mismas canciones en todas las casas a la vez. Es el aquí y ahora de una ciudad entera.",
  "status": "interpretation",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-sit-kay-made-in-medellin",
  "sourceId": "cosmograma-kay",
  "targetId": "b06-made-in-medellin",
  "kind": "situates",
  "label": "la marca visible",
  "explanation": "Kay sitúa el uso visible de una procedencia como marca. La elección de 2021 ancla una operación de ciudad; conciertos y ropa quedan fuera.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-019-f14216"
  ],
  "claimIds": [
   "p24-marca-florece-2021"
  ]
 },
 {
  "id": "rel-sit-kay-pretty-dirty",
  "sourceId": "cosmograma-kay",
  "targetId": "b06-pretty-dirty",
  "kind": "situates",
  "label": "alta costura y discoteca",
  "explanation": "Kay Pacha sitúa la fricción pretty/dirty en forma, cuerpo e imagen.",
  "status": "interpretation",
  "sourceIds": [
   "p25-pretty-dirty"
  ],
  "claimIds": [
   "p25-pretty-dirty-catalogo"
  ]
 },
 {
  "id": "rel-sit-kay-software",
  "sourceId": "cosmograma-kay",
  "targetId": "b06-valle-software",
  "kind": "situates",
  "label": "el programa de software",
  "explanation": "Kay Pacha sitúa el Valle del Software en el runtime de sus posibles manifestaciones. La línea del plan municipal 2020–2023 ancla el contexto; codificar la ciudad como máquina es elaboración de arquitectura.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-018-f14219"
  ],
  "claimIds": [
   "p24-valle-plan"
  ]
 },
 {
  "id": "rel-sit-kay-metellinum",
  "sourceId": "cosmograma-kay",
  "targetId": "ext-metellinum",
  "kind": "situates",
  "label": "dependencia colonial",
  "explanation": "Todas las dependencias corren en Kay Pacha: el fork colonial Metellinum entra al sistema por el plano terrenal.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-sit-kay-new-york",
  "sourceId": "cosmograma-kay",
  "targetId": "ext-new-york",
  "kind": "situates",
  "label": "dependencia mercantil",
  "explanation": "Kay Pacha sitúa New York en el runtime de las manifestaciones materiales. Banca, intercambio y altura son motivos de su espejo mercantil, no transferencias históricas demostradas.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-sit-kay-detroit",
  "sourceId": "cosmograma-kay",
  "targetId": "ext-detroit",
  "kind": "situates",
  "label": "dependencia industrial",
  "explanation": "Kay Pacha sitúa el espejo Detroit en el plano del taller, el ensamblaje y el tiempo de trabajo. Las transferencias industriales se documentan por caso.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-sit-kay-silicon",
  "sourceId": "cosmograma-kay",
  "targetId": "ext-silicon-valley",
  "kind": "situates",
  "label": "dependencia tecnológica",
  "explanation": "Silicon Valley queda en Kay Pacha, el mundo de aquí y ahora: el de lo que una dependencia tecnológica deja a la vista en la ciudad.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-sit-kay-miami",
  "sourceId": "cosmograma-kay",
  "targetId": "ext-miami",
  "kind": "situates",
  "label": "API transnacional",
  "explanation": "Kay Pacha sitúa Miamification en el plano de lo que circula a la vista.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-sit-kay-medellificacion",
  "sourceId": "cosmograma-kay",
  "targetId": "api-medellificacion",
  "kind": "situates",
  "label": "interfaz de exportación",
  "explanation": "Kay Pacha sitúa Medellificación en el runtime de las manifestaciones de una imagen circulante. La promoción digital anunciada en 2026 ancla un acto institucional; los circuitos culturales tienen sus propias fuentes.",
  "status": "project-decision",
  "sourceIds": [
   "h3-f6-021-f14250"
  ],
  "claimIds": [
   "p24-promocion-digital"
  ]
 },
 {
  "id": "rel-sit-kay-aire",
  "sourceId": "cosmograma-kay",
  "targetId": "territorio-aire",
  "kind": "situates",
  "label": "la superficie aérea y acústica",
  "explanation": "Kay Pacha abre la pregunta por atmósfera, sonido y transmisión desde el territorio del aire. Son recorridos de lectura distintos, no una infraestructura común ya documentada.",
  "status": "interpretation",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-sit-kay-valle",
  "sourceId": "cosmograma-kay",
  "targetId": "territorio-valle-aburra",
  "kind": "situates",
  "label": "toda la ciudad",
  "explanation": "Kay Pacha sitúa el Valle de Aburrá como entrada territorial. La asociación de diez municipios, descrita por el AMVA, ancla una escala administrativa; no delimita por sí sola toda la cuenca o toda la ciudad.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-013-f14169"
  ],
  "claimIds": [
   "p24-amva-municipios"
  ]
 },
 {
  "id": "rel-sit-kay-rio",
  "sourceId": "cosmograma-kay",
  "targetId": "territorio-rio-medellin",
  "kind": "situates",
  "label": "el eje de la ciudad",
  "explanation": "El río ofrece un recorrido material de Kay Pacha. La historia de caminos describe canalización y urbanización.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-013-f006"
  ],
  "claimIds": [
   "p24-rio-urbanizacion"
  ]
 },
 {
  "id": "rel-sit-uku-b04",
  "sourceId": "cosmograma-uku",
  "targetId": "b04",
  "kind": "situates",
  "label": "la memoria bajo el daño",
  "explanation": "Uku Pacha abre en Metrallo una pregunta por memoria, ocultamiento y duelo. El registro municipal de homicidios de 1991 ancla una dimensión histórica; abajo no equivale a violencia.",
  "status": "project-decision",
  "sourceIds": [
   "h3-f6-017-f14214"
  ],
  "claimIds": [
   "p24-homicidios-1991"
  ]
 },
 {
  "id": "rel-sit-uku-metrallo",
  "sourceId": "cosmograma-uku",
  "targetId": "b04-metrallo",
  "kind": "situates",
  "label": "lo que la ciudad balística entierra",
  "explanation": "Uku sitúa en Metrallo la memoria del dolor: lo que se entierra y lo que se sigue buscando. El registro retrospectivo del PISC ancla un periodo.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-017-f14214"
  ],
  "claimIds": [
   "p24-homicidios-1991"
  ]
 },
 {
  "id": "rel-sit-uku-nieve",
  "sourceId": "cosmograma-uku",
  "targetId": "b04-nieve",
  "kind": "situates",
  "label": "la economía subterránea",
  "explanation": "Uku abre un lugar para los flujos de sustancias y dinero que aquí se llaman Nieve.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-008-f073"
  ],
  "claimIds": [
   "r5-cnmh-clase-emergente"
  ]
 },
 {
  "id": "rel-sit-uku-meridiano",
  "sourceId": "cosmograma-uku",
  "targetId": "b04-meridiano",
  "kind": "situates",
  "label": "las rutas que quedan ocultas",
  "explanation": "Uku Pacha sitúa el Meridiano en la pregunta por circuitos que quedan ocultos.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-017-f14211"
  ],
  "claimIds": [
   "p24-tranquilandia-1984"
  ]
 },
 {
  "id": "rel-sit-uku-fiesta-dolor",
  "sourceId": "cosmograma-uku",
  "targetId": "b04-fiesta-dolor",
  "kind": "situates",
  "label": "la fiesta sobre la tumba",
  "explanation": "En la época de las bombas las calles de Manrique y Castilla se llenaron de salsa. Abajo están las dos cosas juntas: el baile y los muertos que se recuerdan bailando.",
  "status": "interpretation",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-sit-uku-perifericos",
  "sourceId": "cosmograma-uku",
  "targetId": "b04-perifericos",
  "kind": "situates",
  "label": "el cuerpo bajo amenaza",
  "explanation": "El arma y la moto se llevan pegadas al cuerpo, y el cuerpo las lleva porque algo lo amenaza. Es una capa de abajo: la que se siente antes de verse.",
  "status": "interpretation",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-sit-uku-b05",
  "sourceId": "cosmograma-uku",
  "targetId": "b05",
  "kind": "situates",
  "label": "el subsuelo de la caída",
  "explanation": "Uku Pacha abre en Mierdallo una pregunta por pérdida y lo que queda fuera de la promesa.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-sit-uku-ultrametal",
  "sourceId": "cosmograma-uku",
  "targetId": "b05-ultrametal",
  "kind": "situates",
  "label": "el metal como sismógrafo",
  "explanation": "Uku sitúa la lectura del conflicto en el ultrametal. La presentación de Metal Medallo ofrece un objeto de investigación.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-018-f418"
  ],
  "claimIds": [
   "p24-metal-presentacion"
  ]
 },
 {
  "id": "rel-sit-uku-parabellum",
  "sourceId": "cosmograma-uku",
  "targetId": "b05-parabellum",
  "kind": "situates",
  "label": "el sonido crudo de Castilla",
  "explanation": "Un disco a 45 revoluciones, grabado en 1987, con Madre Muerte de un lado y Engendro 666 del otro. Lo que ahí suena viene de abajo, del plano del oído y de lo oculto.",
  "status": "interpretation",
  "sourceIds": [
   "p25-sacrilegio"
  ],
  "claimIds": [
   "p25-sacrilegio-catalogo"
  ]
 },
 {
  "id": "rel-sit-uku-crash",
  "sourceId": "cosmograma-uku",
  "targetId": "b05-crash",
  "kind": "situates",
  "label": "lo que queda bajo el crash",
  "explanation": "Uku Pacha sitúa el crash como interrupción de la promesa y pregunta por lo que sigue vivo debajo de ella.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-017-f14214"
  ],
  "claimIds": [
   "p24-homicidios-1991"
  ]
 },
 {
  "id": "rel-sit-uku-corrupted",
  "sourceId": "cosmograma-uku",
  "targetId": "b05-corrupted-state",
  "kind": "situates",
  "label": "lo que el poder armado oculta",
  "explanation": "Uku sitúa la lectura de Corrupted State. La Comisión caracteriza a Los Pepes como red de alianzas.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-018-f14222"
  ],
  "claimIds": [
   "p24-pepes-red"
  ]
 },
 {
  "id": "rel-sit-uku-mala-hierba",
  "sourceId": "cosmograma-uku",
  "targetId": "b05-mala-hierba",
  "kind": "situates",
  "label": "cenizas y vacío",
  "explanation": "Uku Pacha sitúa las cenizas y el vacío de Mierdallo como entrada hacia lo que rebrota fuera de una imagen ordenada.",
  "status": "interpretation",
  "sourceIds": [
   "bravo-mala-hierba"
  ],
  "claimIds": [
   "r5-bravo-p10"
  ]
 },
 {
  "id": "rel-sit-uku-fronteras",
  "sourceId": "cosmograma-uku",
  "targetId": "b06-fronteras",
  "kind": "situates",
  "label": "lo que la ciudad inteligente no muestra",
  "explanation": "Uku sitúa las restricciones de tránsito descritas por el estudio de Belén y Altavista y por el CNMH.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-008-f227",
   "h3-f6-008-f073"
  ],
  "claimIds": [
   "p24-fronteras-restricciones"
  ]
 },
 {
  "id": "rel-sit-uku-leyenda",
  "sourceId": "cosmograma-uku",
  "targetId": "b06-leyenda",
  "kind": "situates",
  "label": "la memoria del asedio como mercancía",
  "explanation": "Uku abre la pregunta por el dolor que puede quedar fuera de una imagen comercial. La sinopsis de Narcos es un objeto de representación, sin efecto turístico demostrado.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-020-f14229"
  ],
  "claimIds": [
   "p24-narcos-sinopsis"
  ]
 },
 {
  "id": "rel-sit-uku-fenix",
  "sourceId": "cosmograma-uku",
  "targetId": "b06-fenix-fantasma",
  "kind": "situates",
  "label": "el trauma bajo el fénix",
  "explanation": "Uku Pacha pregunta qué deja fuera el fénix de un relato de renacimiento.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-020-f14229"
  ],
  "claimIds": [
   "p24-narcos-sinopsis"
  ]
 },
 {
  "id": "rel-sit-uku-visaje-memetico",
  "sourceId": "cosmograma-uku",
  "targetId": "b06-visaje-memetica",
  "kind": "situates",
  "label": "el visaje como máscara",
  "explanation": "Una pose de opulencia muestra mucho y tapa otro tanto. Uku Pacha, el mundo de abajo, pregunta por lo que el visaje deja escondido.",
  "status": "interpretation",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-sit-uku-k03",
  "sourceId": "cosmograma-uku",
  "targetId": "k03",
  "kind": "situates",
  "label": "el visaje que oculta",
  "explanation": "Uku Pacha conecta la GUI Visaje con la pregunta por lo que una apariencia deja fuera.",
  "status": "interpretation",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-sit-uku-miami",
  "sourceId": "cosmograma-uku",
  "targetId": "ext-miami",
  "kind": "situates",
  "label": "circuitos ocultos",
  "explanation": "Entre el valle y Miami pasan imágenes de consumo a la vista de todos, y otras cosas que no se anuncian. El plano de abajo pregunta por las que no se ven.",
  "status": "interpretation",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-sit-uku-santa-elena",
  "sourceId": "cosmograma-uku",
  "targetId": "territorio-quebrada-santa-elena",
  "kind": "situates",
  "label": "el agua que corre bajo la calle",
  "explanation": "La cobertura de Santa Elena bajo La Playa, descrita por Pérez Figueroa, ancla una entrada al agua que sigue corriendo bajo la ciudad.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-011-f012-f"
  ],
  "claimIds": [
   "p24-santa-elena-playa"
  ]
 },
 {
  "id": "rel-sit-uku-embalses",
  "sourceId": "cosmograma-uku",
  "targetId": "b02-hidroelectricidad",
  "kind": "situates",
  "label": "las aguas represadas",
  "explanation": "La historia de Guadalupe I narrada por EPM ancla una entrada hidroeléctrica.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-014-f14180"
  ],
  "claimIds": [
   "p24-guadalupe-1932"
  ]
 },
 {
  "id": "rel-k03-visaje-memetica",
  "sourceId": "k03",
  "targetId": "b06-visaje-memetica",
  "kind": "manifests",
  "label": "del carriel al reel",
  "explanation": "El Visaje pasa a la pantalla: las acciones de promoción con creadores de contenido lo llevan del carriel al reel.",
  "status": "project-decision",
  "sourceIds": [
   "h3-f6-021-f14250"
  ],
  "claimIds": [
   "p24-promocion-digital"
  ]
 },
 {
  "id": "rel-fiesta-diciembre",
  "sourceId": "b04-fiesta-dolor",
  "targetId": "b06-diciembre",
  "kind": "analogy",
  "label": "la fiesta del asedio reactivada como rito decembrino",
  "explanation": "La fiesta del asedio y la de diciembre se parecen en el desborde. Pólvora, músicas y prácticas se sitúan evento por evento.",
  "status": "interpretation",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-flor-feria-tension",
  "sourceId": "b03-flor",
  "targetId": "b03-feria",
  "kind": "tension",
  "label": "flor bella / flor espectáculo",
  "explanation": "La flor como belleza que eleva y la flor como desfile de consumo conviven sin fundirse: el mismo objeto pertenece a Hanan y a Kay Pacha.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-016-f14198"
  ],
  "claimIds": [
   "p24-desfile-1957"
  ]
 },
 {
  "id": "rel-sit-hanan-montana-neblina",
  "sourceId": "cosmograma-hanan",
  "targetId": "b03-montana-neblina",
  "kind": "situates",
  "label": "la montaña adentro",
  "explanation": "Hanan Pacha propone escuchar altura y atención desde la entrada de montaña.",
  "status": "interpretation",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-sit-hanan-ambient",
  "sourceId": "cosmograma-hanan",
  "targetId": "b06-ambient-microsound",
  "kind": "situates",
  "label": "calma, ambient, microsound",
  "explanation": "Hanan sitúa la propuesta de escucha de volumen bajo como una lectura de calma y detalle.",
  "status": "interpretation",
  "sourceIds": [
   "p25-santa",
   "p25-sublime-repulsiva"
  ],
  "claimIds": [
   "p25-santa-catalogo",
   "p25-sublime-repulsiva-catalogo"
  ]
 },
 {
  "id": "rel-sit-kay-guaracha",
  "sourceId": "cosmograma-kay",
  "targetId": "b06-guaracha",
  "kind": "situates",
  "label": "el zapateo en la superficie",
  "explanation": "Kay sitúa el movimiento visible de la guaracha. Su inclusión en una programación abre un espacio de circulación.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-020-f14233"
  ],
  "claimIds": [
   "p24-guaracha-programa"
  ]
 },
 {
  "id": "rel-sit-kay-techno",
  "sourceId": "cosmograma-kay",
  "targetId": "b06-techno",
  "kind": "situates",
  "label": "el club y la pista",
  "explanation": "Kay Pacha sitúa la entrada Techno en la pregunta por sonido, luz y cuerpo. El anuncio municipal de una noche electrónica en 2023 ancla programación.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-021-f14242"
  ],
  "claimIds": [
   "p24-electronica-feria-2023"
  ]
 },
 {
  "id": "rel-sit-uku-techno",
  "sourceId": "cosmograma-uku",
  "targetId": "b06-techno",
  "kind": "situates",
  "label": "la madrugada subterránea",
  "explanation": "Uku abre una lectura de lo oculto en la noche electrónica.",
  "status": "interpretation",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-sit-uku-despecho",
  "sourceId": "cosmograma-uku",
  "targetId": "b04-despecho",
  "kind": "situates",
  "label": "el duelo como memoria cantada",
  "explanation": "Uku abre un lugar para el duelo cantado. La clasificación de Guingue-Valencia distingue despecho, carrilera y parranda; la ubicación en el cosmograma es de arquitectura.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-012-f14156"
  ],
  "claimIds": [
   "p24-guasca-carrilera"
  ]
 },
 {
  "id": "rel-escucha-ambient",
  "sourceId": "metodo-escucha",
  "targetId": "b06-ambient-microsound",
  "kind": "manifests",
  "label": "escucha lenta y de volumen bajo",
  "explanation": "La Oída ch’ixi propone una entrada de escucha lenta desde Ambient, microsound y grabación de campo.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-ambient-pop-tension",
  "sourceId": "b06-ambient-microsound",
  "targetId": "b06-pop",
  "kind": "tension",
  "label": "volumen bajo / factoría global",
  "explanation": "El volumen bajo y la saturación quedan en fricción: la escena de ambient frente a la factoría del pop.",
  "status": "interpretation",
  "sourceIds": [
   "p25-santa",
   "p25-medallo-city"
  ],
  "claimIds": [
   "p25-santa-catalogo",
   "p25-medallo-city-catalogo"
  ]
 },
 {
  "id": "rel-guaracha-techno-tension",
  "sourceId": "b06-guaracha",
  "targetId": "b06-techno",
  "kind": "tension",
  "label": "guaracha de la calle / techno de club",
  "explanation": "Las dos llenan la madrugada con una máquina de ritmo, y una se baila en la calle mientras la otra se guarda en el club. El mismo pulso separa a los públicos.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-020-f14233",
   "h3-f6-021-f14242"
  ],
  "claimIds": [
   "p24-guaracha-programa",
   "p24-electronica-feria-2023"
  ]
 },
 {
  "id": "rel-diciembre-guaracha",
  "sourceId": "b06-diciembre",
  "targetId": "b06-guaracha",
  "kind": "analogy",
  "label": "el chucu-chucu acelerado",
  "explanation": "Los discos bailables de diciembre sincronizaban la ciudad entera una vez al año. La guaracha se oye como ese baile acelerado, sin esperar a diciembre.",
  "status": "interpretation",
  "sourceIds": [
   "p25-canonazos-1",
   "h3-f6-020-f14233"
  ],
  "claimIds": [
   "p25-canonazos-1-catalogo",
   "p24-guaracha-programa"
  ]
 },
 {
  "id": "rel-discografica-despecho",
  "sourceId": "b02-industria-discografica",
  "targetId": "b04-despecho",
  "kind": "lineage",
  "label": "del prensaje a la rocola",
  "explanation": "Del prensaje a la rocola: los discos fabricados y distribuidos llegan a la cantina.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-015-f065"
  ],
  "claimIds": [
   "p24-industria-musical"
  ]
 },
 {
  "id": "rel-montana-silleteros",
  "sourceId": "b03-montana-neblina",
  "targetId": "b03-silleteros",
  "kind": "sustains",
  "label": "la montaña que sostiene la silleta",
  "explanation": "La montaña de Santa Elena sostiene la silleta: allí se cultivan las flores y se componen, como describe Artesanías de Colombia.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-015-f14197"
  ],
  "claimIds": [
   "p24-silletas-familias"
  ]
 },
 {
  "id": "rel-montanas-neblina",
  "sourceId": "territorio-filos-cerros",
  "targetId": "b03-montana-neblina",
  "kind": "sustains",
  "label": "el filo que sostiene la niebla",
  "explanation": "La neblina se queda donde el terreno sube. Los filos que cierran el valle le dan a la montaña de adentro su altura, su agua y sus caminos.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-017-f14208"
  ],
  "claimIds": [
   "p24-arvi-objetivos"
  ]
 },
 {
  "id": "rel-el-tierra-init",
  "sourceId": "elemento-tierra",
  "targetId": "init-ana-metellinum",
  "kind": "imbues",
  "label": "la vega cultivada y el resguardo",
  "explanation": "Álvarez distingue Aná y San Lorenzo y sitúa en Aná una parroquia en 1659; ese pasaje ancla el poblamiento.",
  "status": "project-decision",
  "sourceIds": [
   "h3-f6-011-f012-a"
  ],
  "claimIds": [
   "p24-ana-san-lorenzo"
  ]
 },
 {
  "id": "rel-el-agua-init",
  "sourceId": "elemento-agua",
  "targetId": "init-ana-metellinum",
  "kind": "imbues",
  "label": "la vega del río",
  "explanation": "El río le dio nombre a la provincia y la vega le dio suelo al sitio. Antes de la villa, al valle se le conoce por su agua.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-el-tierra-b01",
  "sourceId": "elemento-tierra",
  "targetId": "b01",
  "kind": "imbues",
  "label": "la villa colonial",
  "explanation": "Tierra tiñe la Villa: soporte y asentamiento. De esa afinidad no se deduce un régimen higiénico ni tributario.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-el-fuego-b02",
  "sourceId": "elemento-fuego",
  "targetId": "b02",
  "kind": "imbues",
  "label": "calderas y hollín",
  "explanation": "Telares, turbinas y rieles piden calor. En la ciudad puesta a producir el fuego es caldera, y lo que deja en el aire es hollín.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-el-tierra-b02",
  "sourceId": "elemento-tierra",
  "targetId": "b02",
  "kind": "imbues",
  "label": "telares, metal y fábrica",
  "explanation": "Tierra tiñe La Pequeña Detroit: los telares, el metal y la disciplina obrera.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-el-fuego-detroit",
  "sourceId": "elemento-fuego",
  "targetId": "ext-detroit",
  "kind": "imbues",
  "label": "fundiciones",
  "explanation": "Una ciudad de fábricas empieza en la fundición. El espejo de Detroit se enciende con el mismo fuego que trabajó el acero de Simesa.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-el-tierra-detroit",
  "sourceId": "elemento-tierra",
  "targetId": "ext-detroit",
  "kind": "imbues",
  "label": "talleres y ensamblaje",
  "explanation": "El taller y el ensamblaje pesan y no se mueven de su sitio. De Detroit, la tierra toma el suelo donde se trabaja y el horario que ata a él.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-el-fuego-kdetroit",
  "sourceId": "elemento-fuego",
  "targetId": "kext-detroit",
  "kind": "imbues",
  "label": "la fábrica",
  "explanation": "De las tres cosas que trae el kernel de Detroit, la Fábrica es la que arde: transformar una materia en otra, por turnos.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-el-tierra-kdetroit",
  "sourceId": "elemento-tierra",
  "targetId": "kext-detroit",
  "kind": "imbues",
  "label": "el ferrocarril",
  "explanation": "El Ferrocarril va cosido al suelo. Es la parte del kernel de Detroit que necesita terreno, durmientes y un túnel para atravesar la montaña.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-el-aire-b03",
  "sourceId": "elemento-aire",
  "targetId": "b03",
  "kind": "imbues",
  "label": "neblina y altura",
  "explanation": "La flor se ofrece con su clima. La altura, la bruma y el buen aire son lo que la ciudad de la primavera anuncia antes de mostrar a quien cultiva.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-el-agua-b03",
  "sourceId": "elemento-agua",
  "targetId": "b03",
  "kind": "imbues",
  "label": "la flor y la bruma",
  "explanation": "Sin agua no hay flor, y sin flor no hay desfile. La bruma y el riego sostienen una postal en la que casi nunca salen.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-el-fuego-b04",
  "sourceId": "elemento-fuego",
  "targetId": "b04",
  "kind": "imbues",
  "label": "el asedio balístico",
  "explanation": "Bala, bomba y pólvora. En la ciudad sitiada el fuego deja de ser caldera y se vuelve daño.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-el-aire-b04",
  "sourceId": "elemento-aire",
  "targetId": "b04",
  "kind": "imbues",
  "label": "aviación y radiofrecuencia",
  "explanation": "Por el aire iban las avionetas y las frecuencias de radio. En la ciudad sitiada el cielo es una ruta y una frecuencia.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-el-fuego-calles-edificios",
  "sourceId": "elemento-fuego",
  "targetId": "territorio-calles-edificios",
  "kind": "imbues",
  "label": "el calor de la calle",
  "explanation": "Fuego tiñe las calles y los edificios: intensidad y transformación. Que sea el territorio más caliente es una posición de lectura, no una medición térmica.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-el-fuego-b05",
  "sourceId": "elemento-fuego",
  "targetId": "b05",
  "kind": "imbues",
  "label": "cenizas",
  "explanation": "La afinidad Fuego lee en Mierdallo las cenizas y el vacío que deja la explosión.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-el-tierra-b05",
  "sourceId": "elemento-tierra",
  "targetId": "b05",
  "kind": "imbues",
  "label": "mala hierba y podredumbre",
  "explanation": "La afinidad Tierra lee en Mierdallo la mala hierba que brota de la podredumbre, junto a La Ciudad Podrida.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-el-eter-b06",
  "sourceId": "elemento-eter",
  "targetId": "b06",
  "kind": "imbues",
  "label": "la máquina virtual",
  "explanation": "La afinidad Éter lee en la Virtual Machine la memética y el transmedia de streaming.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-el-fuego-b06",
  "sourceId": "elemento-fuego",
  "targetId": "b06",
  "kind": "imbues",
  "label": "las luces",
  "explanation": "La afinidad Fuego lee en la Virtual Machine las luces: el alumbrado decembrino y el pop global.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-el-tierra-metellinum",
  "sourceId": "elemento-tierra",
  "targetId": "ext-metellinum",
  "kind": "imbues",
  "label": "la matriz colonial",
  "explanation": "Lo primero que trae la matriz colonial es una manera de repartir el suelo: qué sitio se vuelve villa y con qué nombre.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-el-tierra-kmedellin-extremadura",
  "sourceId": "elemento-tierra",
  "targetId": "kext-medellin-extremadura",
  "kind": "imbues",
  "label": "el reino",
  "explanation": "El Reino Español llega como tierra administrada. De las tres cosas de ese kernel es la que pone linderos, títulos y autoridades.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-el-eter-kmedellin-extremadura",
  "sourceId": "elemento-eter",
  "targetId": "kext-medellin-extremadura",
  "kind": "imbues",
  "label": "la fe",
  "explanation": "El Catolicismo entra sin peso y lo cambia todo: qué se teme, qué se celebra y con qué palabra se nombra lo de abajo.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-el-tierra-new-york",
  "sourceId": "elemento-tierra",
  "targetId": "ext-new-york",
  "kind": "imbues",
  "label": "rascacielos y banca",
  "explanation": "Un rascacielos es suelo puesto de pie. La ciudad que se mira en Nueva York quiere esa altura y la banca que la paga.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-el-agua-new-york",
  "sourceId": "elemento-agua",
  "targetId": "ext-new-york",
  "kind": "imbues",
  "label": "la bolsa",
  "explanation": "La afinidad Agua lee circulación e intercambio en el espejo New York. La banca es un motivo de comparación, no una propiedad física ni una filiación financiera demostrada.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-el-tierra-knew-york",
  "sourceId": "elemento-tierra",
  "targetId": "kext-new-york",
  "kind": "imbues",
  "label": "edificación",
  "explanation": "La Edificación es la parte del kernel de Nueva York que se puede tocar: levantar, ocupar una manzana, hacerse ver desde lejos.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-el-agua-knew-york",
  "sourceId": "elemento-agua",
  "targetId": "kext-new-york",
  "kind": "imbues",
  "label": "bolsa comercial",
  "explanation": "El dinero de la Bolsa se mide en corrientes y en liquidez. De ese kernel, es la parte que nunca se queda quieta.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-el-eter-silicon-valley",
  "sourceId": "elemento-eter",
  "targetId": "ext-silicon-valley",
  "kind": "imbues",
  "label": "un nombre y una promesa",
  "explanation": "Lo que llega de ese espejo no pesa: un nombre, un vocabulario de innovación, la promesa de un Valle del Software. Debajo hay cables y energía.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-el-aire-silicon-valley",
  "sourceId": "elemento-aire",
  "targetId": "ext-silicon-valley",
  "kind": "imbues",
  "label": "las plataformas",
  "explanation": "La afinidad con Aire propone leer la circulación de imágenes y mensajes del espejo Silicon Valley. Es una asociación de arquitectura, no una clasificación física de plataformas.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-el-eter-ksilicon-valley",
  "sourceId": "elemento-eter",
  "targetId": "kext-silicon-valley",
  "kind": "imbues",
  "label": "virtualización y memética",
  "explanation": "Una ciudad virtualizada y vuelta meme circula sin su suelo. Son las dos partes de ese kernel que menos se dejan agarrar.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-el-aire-ksilicon-valley",
  "sourceId": "elemento-aire",
  "targetId": "kext-silicon-valley",
  "kind": "imbues",
  "label": "audiovisión",
  "explanation": "La imagen con sonido viaja por ondas y pantallas. De ese kernel es la parte que llega por el aire a todas partes al mismo tiempo.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-el-aire-miami",
  "sourceId": "elemento-aire",
  "targetId": "ext-miami",
  "kind": "imbues",
  "label": "tráfico aéreo",
  "explanation": "Entre el valle y Miami hay un vuelo. Por ese puente de aire pasan mercancías, viajeros, música y una idea de cómo se ve el éxito.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-el-agua-miami",
  "sourceId": "elemento-agua",
  "targetId": "ext-miami",
  "kind": "imbues",
  "label": "puerto y flujos",
  "explanation": "Miami es puerto. Lo que va y viene por esa interfaz entra como marea: intercambio, consumo, gente que se fue y gente que vuelve.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-el-aire-kmiami",
  "sourceId": "elemento-aire",
  "targetId": "kext-miami",
  "kind": "imbues",
  "label": "aeronáutica",
  "explanation": "De las tres cosas del kernel de Miami, la Aeronáutica es la que cruza el aire: acorta la distancia y vuelve ruta lo que era frontera.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-el-agua-kmiami",
  "sourceId": "elemento-agua",
  "targetId": "kext-miami",
  "kind": "imbues",
  "label": "intercambio",
  "explanation": "El Intercambio corre como el agua, buscando por dónde pasar. En ese kernel es la parte que conecta a todas las demás.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-el-eter-medellificacion",
  "sourceId": "elemento-eter",
  "targetId": "api-medellificacion",
  "kind": "imbues",
  "label": "la exportación inmaterial",
  "explanation": "El rótulo «exportación inmaterial» designa aquí la circulación de estéticas, sonido y marcas. La afinidad Éter no elimina sus cuerpos, trabajo e infraestructuras.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-el-agua-rio-medellin",
  "sourceId": "elemento-agua",
  "targetId": "territorio-rio-medellin",
  "kind": "imbues",
  "label": "el río canalizado",
  "explanation": "La afinidad Agua lee el río interno de la ciudad en su cauce canalizado.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-el-agua-quebrada-santa-elena",
  "sourceId": "elemento-agua",
  "targetId": "territorio-quebrada-santa-elena",
  "kind": "imbues",
  "label": "ríos y quebradas",
  "explanation": "Las quebradas crecen en invierno, se canalizan, se cubren con una avenida y siguen corriendo debajo. Es el agua más vieja de la ciudad y la más escondida.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-el-tierra-valle-aburra",
  "sourceId": "elemento-tierra",
  "targetId": "territorio-valle-aburra",
  "kind": "imbues",
  "label": "la cuenca",
  "explanation": "La afinidad Tierra lee en el valle la depresión andina y la conurbación.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-el-aire-valle-aburra",
  "sourceId": "elemento-aire",
  "targetId": "territorio-valle-aburra",
  "kind": "imbues",
  "label": "la atmósfera confinada",
  "explanation": "La afinidad Aire lee la dimensión atmosférica del valle: el aire que la cuenca confina.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-el-tierra-montanas",
  "sourceId": "elemento-tierra",
  "targetId": "territorio-montanas",
  "kind": "imbues",
  "label": "las pendientes",
  "explanation": "La tierra de la ladera puede moverse. Encima se levantaron las casas de quienes no tuvieron otra parte, y unos sensores vigilan que no se venga abajo.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-el-tierra-filos-cerros",
  "sourceId": "elemento-tierra",
  "targetId": "territorio-filos-cerros",
  "kind": "imbues",
  "label": "las alturas",
  "explanation": "La afinidad Tierra lee en filos y cerros el borde que cierra el valle.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-el-aire-filos-cerros",
  "sourceId": "elemento-aire",
  "targetId": "territorio-filos-cerros",
  "kind": "imbues",
  "label": "la altura",
  "explanation": "En los filos la ciudad se queda sin suelo y empieza el aire: pájaros en El Volador, viento, y el valle entero visto desde arriba.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-el-aire-aire",
  "sourceId": "elemento-aire",
  "targetId": "territorio-aire",
  "kind": "imbues",
  "label": "la atmósfera",
  "explanation": "La afinidad Aire lee la capa atmosférica y las rutas de vuelo.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-el-eter-aire",
  "sourceId": "elemento-eter",
  "targetId": "territorio-aire",
  "kind": "imbues",
  "label": "las ondas",
  "explanation": "Una emisión de radio está en todas partes y en ninguna. Es la parte del aire que no trae clima sino voces.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-el-agua-cloacas-tuneles",
  "sourceId": "elemento-agua",
  "targetId": "territorio-cloacas-tuneles",
  "kind": "imbues",
  "label": "las cloacas",
  "explanation": "El agua que la ciudad usa y no quiere volver a ver baja por aquí, por tubos que recogen lo de todas las casas.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-el-tierra-cloacas-tuneles",
  "sourceId": "elemento-tierra",
  "targetId": "territorio-cloacas-tuneles",
  "kind": "imbues",
  "label": "los túneles",
  "explanation": "Para que haya una ciudad debajo hay que abrir la tierra. El túnel es suelo vaciado, y lo que sostiene es la calle de encima.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-sit-uku-cloacas",
  "sourceId": "cosmograma-uku",
  "targetId": "territorio-cloacas-tuneles",
  "kind": "situates",
  "label": "la Medellín subterránea",
  "explanation": "Las cloacas y los túneles son una entrada material al abajo: conducciones que corren bajo la calle y quedan fuera de la vista. El plano no se reduce a ellas.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-023-f14275"
  ],
  "claimIds": [
   "p24-interceptor-proposito"
  ]
 },
 {
  "id": "rel-sit-kay-calles",
  "sourceId": "cosmograma-kay",
  "targetId": "territorio-calles-edificios",
  "kind": "situates",
  "label": "la superficie de la ciudad",
  "explanation": "Kay Pacha es la ciudad entera y su superficie: las calles y los edificios son el suelo por donde todo corre.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-014-f14176"
  ],
  "claimIds": [
   "p24-nomenclatura-berrio",
   "isc2-a008"
  ]
 },
 {
  "id": "rel-f10-exec-blanqueamiento-limpieza",
  "sourceId": "cpu-blanqueamiento",
  "targetId": "k02",
  "kind": "executes",
  "label": "blanquea para limpiar",
  "explanation": "Limpieza pone la regla y Blanqueamiento la cumple: hacer presentable. No es lo mismo blanquear una fachada, una memoria o un dinero; cada caso dice hasta dónde sirve la comparación.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-exec-aceleracion-exito",
  "sourceId": "k05",
  "targetId": "programa-exito",
  "kind": "executes",
  "label": "acelera para triunfar",
  "explanation": "Aceleración ejecuta Éxito: la presión de llegar primero o producir más.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-exec-extraccion-comercio",
  "sourceId": "k04",
  "targetId": "k08",
  "kind": "executes",
  "label": "extrae para comerciar",
  "explanation": "Para que algo entre en el intercambio, primero hay que volverlo recurso. Extracción hace ese paso y Comercio lo pone a circular.",
  "status": "interpretation",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-exec-visaje-norte",
  "sourceId": "programa-norte",
  "targetId": "k03",
  "kind": "manifests",
  "label": "aparenta ser el otro",
  "explanation": "El Norte se nota en la cara que se pone: Visaje muestra la aspiración de parecerse a un afuera. Las ciudades del Norte son comparaciones, no un disfraz que lleven todos los habitantes.",
  "status": "interpretation",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-exec-destruccion-patriarcado",
  "sourceId": "cpu-destruccion",
  "targetId": "k07",
  "kind": "executes",
  "label": "arbitra por la fuerza",
  "explanation": "Destrucción ejecuta Patriarcado: la autoridad que arbitra por la fuerza y el daño que deja.",
  "status": "interpretation",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-exec-fabricacion-comercio",
  "sourceId": "cpu-fabricacion",
  "targetId": "k08",
  "kind": "executes",
  "label": "fabrica para vender",
  "explanation": "Fabricación ejecuta Comercio: se produce para vender. Lo textil, lo discográfico y lo digital son procesos distintos.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-015-f065"
  ],
  "claimIds": [
   "p24-industria-musical",
   "isc2-a006"
  ]
 },
 {
  "id": "rel-f10-exec-fabricacion-exito",
  "sourceId": "cpu-fabricacion",
  "targetId": "programa-exito",
  "kind": "executes",
  "label": "la fábrica como prueba del éxito",
  "explanation": "En esta ciudad el triunfo se demuestra con algo hecho: una tela, un disco, una empresa. Producir en serie es una manera de cumplir la regla.",
  "status": "interpretation",
  "sourceIds": [
   "r5-arango-medellin-a-solas"
  ],
  "claimIds": [
   "r5-arango-hacer"
  ]
 },
 {
  "id": "rel-f10-ten-matrifocalidad-patriarcado",
  "sourceId": "zd-matrifocalidad",
  "targetId": "k07",
  "kind": "tension",
  "label": "el padre manda, la madre gobierna",
  "explanation": "En la misma casa, el padre manda y la madre gobierna. Las dos autoridades se rozan sin que una borre a la otra. Es una manera de oír la casa, no el retrato de todas las familias.",
  "status": "interpretation",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-ten-convite-comercio",
  "sourceId": "zd-convite",
  "targetId": "k08",
  "kind": "tension",
  "label": "cobrar y prestar",
  "explanation": "Reciprocidad e intercambio quedan en tensión en un caso: La Aldea Parte Alta sostiene su agua con trabajo compartido, apoyo técnico, compras y aportes de dinero. Esa organización no equivale a gratuidad ni prueba una salida completa del Comercio.",
  "status": "interpretation",
  "sourceIds": [
   "rc4-rios-agua-2021"
  ],
  "claimIds": [
   "rc4-convite-construccion",
   "rc4-convite-mantenimiento"
  ]
 },
 {
  "id": "rel-f10-ten-pueblo-capitalidad",
  "sourceId": "zd-pueblo-grande",
  "targetId": "k01",
  "kind": "tension",
  "label": "el centro y la vereda",
  "explanation": "Pueblo grande le discute a Capitalidad: el centro frente a la vereda y sus pertenencias cercanas.",
  "status": "interpretation",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-ten-picardia-limpieza",
  "sourceId": "zd-picardia",
  "targetId": "k02",
  "kind": "tension",
  "label": "la fachada limpia y la boca sucia",
  "explanation": "La limpieza pide una fachada sin mancha y la picardía le contesta con la boca sucia. Ninguna calla a la otra.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-ten-despecho-exito",
  "sourceId": "zd-despecho",
  "targetId": "programa-exito",
  "kind": "tension",
  "label": "triunfar y saberse perdedor",
  "explanation": "Despecho le contesta a Éxito: frente al mandato de triunfar, la derrota cantada.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-012-f14156"
  ],
  "claimIds": [
   "p24-guasca-carrilera"
  ]
 },
 {
  "id": "rel-f10-ten-terruno-norte",
  "sourceId": "zd-terruno",
  "targetId": "programa-norte",
  "kind": "tension",
  "label": "anhelar al otro y proclamar lo propio",
  "explanation": "El apego a un lugar y el deseo de un afuera quedan en fricción. Terruño y Norte son posiciones de lectura, no convicciones de toda la población.",
  "status": "interpretation",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-leak-norte-colonialismo",
  "sourceId": "programa-norte",
  "targetId": "glitch-colonialismo-interno",
  "kind": "leaks",
  "label": "mirar al otro, despreciar al de al lado",
  "explanation": "Medirse con un afuera tiene un revés: mirar por encima del hombro al de al lado. Norte se fuga cuando esa comparación reordena las jerarquías de adentro.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-leak-patriarcado-colonialismo",
  "sourceId": "k07",
  "targetId": "glitch-colonialismo-interno",
  "kind": "leaks",
  "label": "el linaje como jerarquía",
  "explanation": "La autoridad que pasa de padre a hijo también dice de qué familia se es y qué lugar toca. Por el linaje, Patriarcado se cruza con la jerarquía colonial.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-leak-extraccion-colonialismo",
  "sourceId": "k04",
  "targetId": "glitch-colonialismo-interno",
  "kind": "leaks",
  "label": "extraer del territorio propio",
  "explanation": "Extraer del territorio propio pide tratar a alguien, o a un lugar, como recurso. Ahí Extracción se vuelve Colonialismo interno: la jerarquía queda dentro de la misma ciudad.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-leak-exito-neoliberalismo",
  "sourceId": "programa-exito",
  "targetId": "glitch-neoliberalismo",
  "kind": "leaks",
  "label": "el éxito como única medida",
  "explanation": "Cuando el logro es la única medida, los demás criterios de vida se estrechan hacia el mercado. Es una fuga posible, no una consecuencia necesaria de buscar éxito.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-leak-comercio-neoliberalismo",
  "sourceId": "k08",
  "targetId": "glitch-neoliberalismo",
  "kind": "leaks",
  "label": "todo circula, todo se vende",
  "explanation": "Cuando todo circula y todo se vende, el precio termina siendo la medida de lo demás. Por ahí se fuga Comercio hacia Neoliberalismo.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-leak-aceleracion-neoliberalismo",
  "sourceId": "k05",
  "targetId": "glitch-neoliberalismo",
  "kind": "leaks",
  "label": "más rápido, más barato",
  "explanation": "Más rápido y más barato: la presión de velocidad se fuga hacia la desregulación.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-leak-patriarcado-neoliberalismo",
  "sourceId": "k07",
  "targetId": "glitch-neoliberalismo",
  "kind": "leaks",
  "label": "el patrón y el emprendedor",
  "explanation": "El patrón de la casa y el de la empresa se parecen en cómo mandan. Algo de esa autoridad sigue, y algo cambia, cuando quien manda se llama emprendedor.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-leak-aceleracion-clima",
  "sourceId": "k05",
  "targetId": "glitch-crisis-climatica",
  "kind": "leaks",
  "label": "quemar para ir más rápido",
  "explanation": "Los ritmos de producción y de movilidad se fugan hacia la crisis climática: quemar para ir más rápido.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-leak-extraccion-clima",
  "sourceId": "k04",
  "targetId": "glitch-crisis-climatica",
  "kind": "leaks",
  "label": "la cuenca como recurso",
  "explanation": "Sacar de la cuenca lo que sirve deja algo atrás: por ahí la extracción se fuga hacia la crisis climática.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-leak-comercio-clima",
  "sourceId": "k08",
  "targetId": "glitch-crisis-climatica",
  "kind": "leaks",
  "label": "el flujo que no se detiene",
  "explanation": "Un flujo de mercancías que no se detiene tiene efectos que el precio no cuenta. Por ahí se fuga Comercio hacia la crisis climática.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-leak-fabricacion-clima",
  "sourceId": "cpu-fabricacion",
  "targetId": "glitch-crisis-climatica",
  "kind": "leaks",
  "label": "lo que la fábrica vierte",
  "explanation": "Lo que la fábrica vierte se fuga hacia la crisis climática. No todas vierten lo mismo ni cualquier descarga explica un cambio de clima.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-leak-destruccion-conflicto",
  "sourceId": "cpu-destruccion",
  "targetId": "glitch-conflicto-armado",
  "kind": "leaks",
  "label": "la destrucción sin fin",
  "explanation": "El daño y la interrupción se fugan hacia el conflicto armado.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-leak-aceleracion-conflicto",
  "sourceId": "k05",
  "targetId": "glitch-conflicto-armado",
  "kind": "leaks",
  "label": "la bala y la moto",
  "explanation": "El cambio de ritmo y la violencia se leen juntos en Metrallo: la bala y la moto.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-leak-comercio-conflicto",
  "sourceId": "k08",
  "targetId": "glitch-conflicto-armado",
  "kind": "leaks",
  "label": "la guerra como negocio",
  "explanation": "La guerra también mueve plata: alguien la paga y algo circula con ella. Comercio se fuga por ese lado, el de la guerra como negocio.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-man-colonialismo-tacita",
  "sourceId": "glitch-colonialismo-interno",
  "targetId": "b01-ontologia",
  "kind": "manifests",
  "label": "inscrito en La Tacita de Plata",
  "explanation": "El Colonialismo interno queda inscrito en La Tacita de Plata: la pregunta es qué jerarquías locales deja fuera esa imagen.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-man-neoliberalismo-detroit",
  "sourceId": "glitch-neoliberalismo",
  "targetId": "b02-industria-textil",
  "kind": "manifests",
  "label": "la apertura cierra los telares",
  "explanation": "Neoliberalismo toma cuerpo en los telares: la apertura y las transformaciones de la industria.",
  "status": "project-decision",
  "sourceIds": [
   "h3-f6-015-f14190"
  ],
  "claimIds": [
   "p24-simesa-1938"
  ]
 },
 {
  "id": "rel-f10-man-neoliberalismo-valle",
  "sourceId": "glitch-neoliberalismo",
  "targetId": "ext-silicon-valley",
  "kind": "manifests",
  "label": "emprendimiento e incubadora",
  "explanation": "Neoliberalismo toma cuerpo en Silicon Valley: la promesa del emprendimiento, con el Valle del Software como contexto.",
  "status": "project-decision",
  "sourceIds": [
   "h3-f6-018-f14219"
  ],
  "claimIds": [
   "p24-valle-plan"
  ]
 },
 {
  "id": "rel-f10-man-clima-valle",
  "sourceId": "glitch-crisis-climatica",
  "targetId": "territorio-valle-aburra",
  "kind": "manifests",
  "label": "el aire atrapado en la cuenca",
  "explanation": "El valle es angosto y las montañas lo cierran. Lo que la ciudad quema se queda adentro, y el SIATA lo mide sobre la misma cuenca que lo atrapa.",
  "status": "project-decision",
  "sourceIds": [
   "h3-f6-013-f14161"
  ],
  "claimIds": [
   "p24-siata-monitoreo"
  ]
 },
 {
  "id": "rel-f10-man-clima-rio",
  "sourceId": "glitch-crisis-climatica",
  "targetId": "territorio-rio-medellin",
  "kind": "manifests",
  "label": "el río que carga lo vertido",
  "explanation": "El río carga lo vertido. El Interceptor Sur, con su propósito de saneamiento según EPM, es un proyecto: no mide resultados ni explica cambios de clima.",
  "status": "project-decision",
  "sourceIds": [
   "h3-f6-023-f14275"
  ],
  "claimIds": [
   "p24-interceptor-proposito"
  ]
 },
 {
  "id": "rel-f10-man-conflicto-metrallo",
  "sourceId": "glitch-conflicto-armado",
  "targetId": "b04-metrallo",
  "kind": "manifests",
  "label": "la ciudad balística",
  "explanation": "Las cifras del conflicto tienen calles. En la ciudad balística se pregunta por ellas en un solo lugar y en un solo año, sin olvidar que fueron personas.",
  "status": "project-decision",
  "sourceIds": [
   "h3-f6-017-f14214"
  ],
  "claimIds": [
   "p24-homicidios-1991"
  ]
 },
 {
  "id": "rel-f10-man-conflicto-fronteras",
  "sourceId": "glitch-conflicto-armado",
  "targetId": "b06-fronteras",
  "kind": "manifests",
  "label": "las fronteras que sobreviven",
  "explanation": "Las fronteras impuestas en la guerra siguen preguntando por el tránsito en Medallo City. Los informes que las documentan cubren un periodo anterior.",
  "status": "project-decision",
  "sourceIds": [
   "h3-f6-008-f227",
   "h3-f6-008-f073"
  ],
  "claimIds": [
   "p24-fronteras-restricciones"
  ]
 },
 {
  "id": "rel-f10-man-exito-detroit",
  "sourceId": "programa-exito",
  "targetId": "b02-pequena-detroit",
  "kind": "manifests",
  "label": "la empresa fundada",
  "explanation": "Éxito se muestra en el espejo fabril: la empresa fundada como logro.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-man-exito-poder",
  "sourceId": "programa-exito",
  "targetId": "b04-poder",
  "kind": "manifests",
  "label": "el traqueto que compra la finca",
  "explanation": "Éxito se exhibe en el poder de Metrallo: comprar y ostentar.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-man-exito-innovacion",
  "sourceId": "programa-exito",
  "targetId": "b06-innovacion",
  "kind": "manifests",
  "label": "la ciudad más innovadora",
  "explanation": "Ganar un concurso y repetirlo hasta que se vuelva apellido. El título de 2013 es la regla del Éxito dicha en voz alta por la ciudad.",
  "status": "project-decision",
  "sourceIds": [
   "h3-f6-021-f14254"
  ],
  "claimIds": [
   "p24-award-2013"
  ]
 },
 {
  "id": "rel-f10-man-norte-madeinmedellin",
  "sourceId": "programa-norte",
  "targetId": "b06-made-in-medellin",
  "kind": "manifests",
  "label": "Made in Medellín",
  "explanation": "Norte sitúa la imagen exportable de ciudad en Medallo City. La promoción digital anunciada en 2026 ancla un recorrido institucional; los efectos comerciales quedan abiertos.",
  "status": "project-decision",
  "sourceIds": [
   "h3-f6-021-f14250"
  ],
  "claimIds": [
   "p24-promocion-digital"
  ]
 },
 {
  "id": "rel-f10-man-norte-medayork",
  "sourceId": "programa-norte",
  "targetId": "b01-medallo-york",
  "kind": "manifests",
  "label": "soñarse Nueva York",
  "explanation": "En MedaYork el Norte toma cuerpo: el deseo de parecerse a Nueva York.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-sus-norte-medellificacion",
  "sourceId": "programa-norte",
  "targetId": "api-medellificacion",
  "kind": "sustains",
  "label": "la mirada puesta afuera",
  "explanation": "La mirada puesta en el Norte sostiene a Medellificación: la imagen de la ciudad sale hacia ese afuera y vuelve cambiada. Cada circulación concreta tiene su propio documento.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-open-norte-miami",
  "sourceId": "programa-norte",
  "targetId": "ext-miami",
  "kind": "opens-to",
  "label": "Miami como horizonte",
  "explanation": "Norte tiene en Miami uno de sus horizontes, y por ahí se abre Miamification. No todos los habitantes aspiran a Miami, ni el espejo hace de Medellín una ciudad delictiva.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-react-medellificacion-kernel",
  "sourceId": "api-medellificacion",
  "targetId": "kernel",
  "kind": "transforms",
  "label": "vuelve a la placa",
  "explanation": "La imagen exportada vuelve y toca la placa: Medellificación llega al Pachaboard con la pregunta por lo que cambia en lo que se espera de la ciudad. Que reprograme algo es una figura, no un efecto medido.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-man-blanqueamiento-tacita",
  "sourceId": "cpu-blanqueamiento",
  "targetId": "b01-ontologia",
  "kind": "manifests",
  "label": "La Tacita de Plata",
  "explanation": "La pulcritud de la tacita también blanquea: una apariencia limpia que ordena quién cabe en ella. El apodo está registrado desde 1846.",
  "status": "project-decision",
  "sourceIds": [
   "h3-f6-011-f012-o"
  ],
  "claimIds": [
   "p24-tacita-1846"
  ]
 },
 {
  "id": "rel-f10-man-blanqueamiento-poder",
  "sourceId": "cpu-blanqueamiento",
  "targetId": "b04-poder",
  "kind": "manifests",
  "label": "lavar la plata",
  "explanation": "Blanqueamiento se acerca a la pregunta por cómo se presenta como legítimo un dinero. La analogía no acredita ninguna operación de lavado.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-man-blanqueamiento-reboot",
  "sourceId": "cpu-blanqueamiento",
  "targetId": "b06-reboot",
  "kind": "manifests",
  "label": "blanquear el crash",
  "explanation": "Un relato de renacimiento también blanquea: deja la ciudad presentable, y hay memorias que no caben en él. El reboot se oye aquí por lo que deja fuera.",
  "status": "interpretation",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-man-elevacion-neblina",
  "sourceId": "cpu-elevacion",
  "targetId": "b03-montana-neblina",
  "kind": "manifests",
  "label": "la mística de la altura",
  "explanation": "Subir la montaña y cambiar de aire es una de las formas más viejas de esta operación. Allá arriba la altura se vuelve casi una creencia, y debajo hay oficio.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-man-elevacion-flor",
  "sourceId": "cpu-elevacion",
  "targetId": "b03-flor",
  "kind": "manifests",
  "label": "la flor como ensueño",
  "explanation": "Una planta que se cultiva, se compra y se carga termina puesta por encima de todos, hecha símbolo. Subirla es también dejar de ver el trabajo.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-man-elevacion-ambient",
  "sourceId": "cpu-elevacion",
  "targetId": "b06-ambient-microsound",
  "kind": "manifests",
  "label": "la escena de volumen bajo",
  "explanation": "Elevación se escucha también en el volumen bajo de Medallo City: ambient, microsound y lowercase.",
  "status": "interpretation",
  "sourceIds": [
   "p25-santa",
   "p25-sublime-repulsiva"
  ],
  "claimIds": [
   "p25-santa-catalogo",
   "p25-sublime-repulsiva-catalogo"
  ]
 },
 {
  "id": "rel-f10-man-destruccion-metrallo",
  "sourceId": "cpu-destruccion",
  "targetId": "b04-metrallo",
  "kind": "manifests",
  "label": "la bomba y el asedio",
  "explanation": "Destrucción toma cuerpo en Metrallo, en el daño humano. El registro de homicidios de 1991 da una de sus dimensiones, sin explicar toda la violencia ni sus causas.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-017-f14214"
  ],
  "claimIds": [
   "p24-homicidios-1991"
  ]
 },
 {
  "id": "rel-f10-man-destruccion-crash",
  "sourceId": "cpu-destruccion",
  "targetId": "b05-crash",
  "kind": "manifests",
  "label": "tumbar la rama principal",
  "explanation": "Tumbar no siempre es demoler un edificio. En el crash lo que se cae es la línea por la que la ciudad creía avanzar.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-017-f14214"
  ],
  "claimIds": [
   "p24-homicidios-1991"
  ]
 },
 {
  "id": "rel-f10-man-fabricacion-textil",
  "sourceId": "cpu-fabricacion",
  "targetId": "b02-industria-textil",
  "kind": "manifests",
  "label": "los grandes telares",
  "explanation": "Aquí el verbo tiene máquinas, turnos y un reglamento. En la tejeduría se ve además quién fabrica: primero mujeres y niños, después hombres.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-015-f14191"
  ],
  "claimIds": [
   "p24-coltejer-1907"
  ]
 },
 {
  "id": "rel-f10-man-fabricacion-pop",
  "sourceId": "cpu-fabricacion",
  "targetId": "b06-pop",
  "kind": "manifests",
  "label": "la fábrica de éxitos",
  "explanation": "Una canción tras otra, con catálogo, estudio y estadio lleno. La producción en serie que empezó en los telares sigue, y ahora saca voces.",
  "status": "project-decision",
  "sourceIds": [
   "h3-f6-020-f14231"
  ],
  "claimIds": [
   "p24-latin-flow-rodaje"
  ]
 },
 {
  "id": "rel-f10-man-picardia-exploits",
  "sourceId": "zd-picardia",
  "targetId": "b01-exploits",
  "kind": "manifests",
  "label": "las disidencias del pueblo",
  "explanation": "Picardía se oye en las disidencias frente a la norma: la salida ingeniosa donde la regla cierra. Los exploits de la Villa son entradas de lectura; cada episodio tiene su propia fuente.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-011-f012-p"
  ],
  "claimIds": [
   "p24-juegos-prohibicion"
  ]
 },
 {
  "id": "rel-f10-man-picardia-nadaismo",
  "sourceId": "zd-picardia",
  "targetId": "b05-nadaismo",
  "kind": "analogy",
  "label": "irreverencias comparadas sin genealogía",
  "explanation": "La picardía popular y el desacato nadaísta se comparan como irreverencias: desacreditar lo consagrado, reírse del orden. El Primer Manifiesto Nadaísta, de 1958, es un antecedente escrito; la picardía viene de otras escenas.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-019-f14217",
   "isc2-wiki-14496"
  ],
  "claimIds": [
   "p24-nadaismo-1958",
   "isc2-a009"
  ]
 },
 {
  "id": "rel-f10-man-despecho-cantina",
  "sourceId": "zd-despecho",
  "targetId": "b04-despecho",
  "kind": "manifests",
  "label": "cantina y rocola",
  "explanation": "La pena se junta con otras y se vuelve costumbre: una moneda en la rocola, una mesa, una canción de dos minutos y medio que todos se saben.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-012-f14156"
  ],
  "claimIds": [
   "p24-guasca-carrilera"
  ]
 },
 {
  "id": "rel-f10-man-convite-rizoma",
  "sourceId": "zd-convite",
  "targetId": "b05-rizoma-punk",
  "kind": "manifests",
  "label": "la autogestión barrial",
  "explanation": "Las redes barriales que describe Bravo se leen junto al Convite. Es una extrapolación: no todas las redes barriales son la misma.",
  "status": "project-decision",
  "sourceIds": [
   "bravo-mala-hierba"
  ],
  "claimIds": [
   "claim-rizoma-punk"
  ]
 },
 {
  "id": "rel-f10-man-terruno-silleteros",
  "sourceId": "zd-terruno",
  "targetId": "b03-feria",
  "kind": "manifests",
  "label": "el orgullo de la tierrita",
  "explanation": "Terruño se muestra en la feria: el orgullo de la tierrita desfila con las familias que preparan silletas en Santa Elena.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-015-f14197"
  ],
  "claimIds": [
   "p24-silletas-familias"
  ]
 },
 {
  "id": "rel-f10-man-matrifocalidad-metrallo",
  "sourceId": "zd-matrifocalidad",
  "targetId": "b04-metrallo",
  "kind": "manifests",
  "label": "la cucha en la ciudad del asedio",
  "explanation": "Matrifocalidad abre en Metrallo la pregunta por la maternidad y el cuidado: la cucha en la ciudad del asedio.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-man-pueblo-conurbacion",
  "sourceId": "zd-pueblo-grande",
  "targetId": "b02-conurbacion",
  "kind": "manifests",
  "label": "la metrópoli hecha de pueblos",
  "explanation": "Pueblo grande se ve en la metrópoli hecha de pueblos: la asociación de diez municipios del Área Metropolitana.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-013-f14169"
  ],
  "claimIds": [
   "p24-amva-municipios"
  ]
 },
 {
  "id": "rel-f10-open-kay-meridiano",
  "sourceId": "cosmograma-kay",
  "targetId": "runtime-meridiano",
  "kind": "opens-to",
  "label": "por el lado enteógeno",
  "explanation": "Desde Kay Pacha se abre el Meridiano psicotrópico: la GPU corre conectada al plano de aquí, por el lado enteógeno de la ciudad.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-open-meridiano-nieve",
  "sourceId": "runtime-meridiano",
  "targetId": "b04-nieve",
  "kind": "opens-to",
  "label": "la nieve",
  "explanation": "De las visiones se pasa a la mercancía. La cocaína altera la percepción de quien la usa y también la economía de la ciudad que la exporta.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-open-meridiano-mercado",
  "sourceId": "runtime-meridiano",
  "targetId": "b04-meridiano",
  "kind": "opens-to",
  "label": "las rutas del mercado global",
  "explanation": "El Meridiano abre hacia el mercado global y la circulación de sustancias.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-open-meridiano-aeronautica",
  "sourceId": "runtime-meridiano",
  "targetId": "b04-aeronautica",
  "kind": "opens-to",
  "label": "el salto de cordillera",
  "explanation": "El Meridiano abre hacia la aeronáutica: vuelos, aparatos y pistas sin identificar.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-open-meridiano-nadaismo",
  "sourceId": "runtime-meridiano",
  "targetId": "b05-nadaismo",
  "kind": "opens-to",
  "label": "la marihuana nadaísta y Ancón",
  "explanation": "Antes del punk hubo quien quiso desacreditar el orden con un manifiesto y con unas acuarelas. El desvío de la percepción entra aquí por el desacato.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-open-meridiano-techno",
  "sourceId": "runtime-meridiano",
  "targetId": "b06-techno",
  "kind": "opens-to",
  "label": "el club y la madrugada",
  "explanation": "En el club la madrugada se alarga y el cuerpo oye de otra manera. La percepción cambia ahí por la repetición, la oscuridad y el volumen.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-open-meridiano-neblina",
  "sourceId": "runtime-meridiano",
  "targetId": "b03-montana-neblina",
  "kind": "opens-to",
  "label": "los viajes de la montaña",
  "explanation": "El Meridiano abre una lectura enteógena de la montaña y la altura. Ninguna especie de hongo, práctica o experiencia queda documentada por esta asociación.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-open-meridiano-elevacion",
  "sourceId": "runtime-meridiano",
  "targetId": "cpu-elevacion",
  "kind": "opens-to",
  "label": "imaginar también es procesar",
  "explanation": "Elevación corre por la GPU: la imaginación y el cambio de percepción se procesan juntos.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-sus-meridiano-conflicto",
  "sourceId": "runtime-meridiano",
  "targetId": "glitch-conflicto-armado",
  "kind": "sustains",
  "label": "la renta que sostiene la guerra",
  "explanation": "Los circuitos de sustancias dejan abierta la pregunta por la renta que sostiene la guerra.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-sit-hanan-elevacion",
  "sourceId": "cosmograma-hanan",
  "targetId": "cpu-elevacion",
  "kind": "situates",
  "label": "lo elevado",
  "explanation": "Hanan Pacha es el plano de lo etéreo y lo onírico: la Elevación es su función en la CPU.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-sit-uku-conflicto",
  "sourceId": "cosmograma-uku",
  "targetId": "glitch-conflicto-armado",
  "kind": "situates",
  "label": "la memoria del conflicto armado",
  "explanation": "Conflicto armado queda en Uku Pacha por la memoria, el duelo y la búsqueda. Lo de abajo no es lo mismo que el daño: también es donde se recuerda.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f10-sit-uku-despecho",
  "sourceId": "cosmograma-uku",
  "targetId": "zd-despecho",
  "kind": "situates",
  "label": "la pérdida que se canta",
  "explanation": "Despecho tiene una entrada en Uku Pacha: la pérdida y la memoria que se cantan. Queda abierta a obras concretas, sin encerrar un género en un solo plano.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f11-psu-agua",
  "sourceId": "psu",
  "targetId": "elemento-agua",
  "kind": "sustains",
  "label": "la turbina",
  "explanation": "El agua entra primero: la cadena de Guadalupe mueve turbinas desde 1932. De los cinco elementos es el que más cerca está de encender un bombillo.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f11-psu-fuego",
  "sourceId": "psu",
  "targetId": "elemento-fuego",
  "kind": "sustains",
  "label": "la caldera",
  "explanation": "Lo que arde da impulso y deja ceniza. La fuente toma del fuego la fuerza de la caldera, y con ella carga también su resto.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f11-psu-tierra",
  "sourceId": "psu",
  "targetId": "elemento-tierra",
  "kind": "sustains",
  "label": "el polo a tierra",
  "explanation": "Toda corriente necesita un polo a tierra. Aquí ese polo es el valle: el suelo donde la ciudad se asienta y la pendiente por la que baja su agua.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f11-psu-aire",
  "sourceId": "psu",
  "targetId": "elemento-aire",
  "kind": "sustains",
  "label": "la onda",
  "explanation": "Por el aire llegan las ondas, la lluvia y los vuelos. La fuente lo reparte como lo que lleva una cosa de un lado a otro sin tocar el suelo.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f11-psu-eter",
  "sourceId": "psu",
  "targetId": "elemento-eter",
  "kind": "sustains",
  "label": "la expectativa",
  "explanation": "También se corre con expectativas. Del éter la fuente toma lo que no pesa y mueve igual: una fe, una imagen, una promesa.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f11-psu-pachaboard",
  "sourceId": "psu",
  "targetId": "kernel",
  "kind": "sustains",
  "label": "la energía llega a la placa",
  "explanation": "La PSU lo abastece todo: la energía de los cinco elementos llega a la placa madre, el Pachaboard.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f11-psu-gpu",
  "sourceId": "psu",
  "targetId": "runtime-meridiano",
  "kind": "sustains",
  "label": "alimenta la GPU",
  "explanation": "La GPU, el Meridiano psicotrópico, también corre con la energía elemental de la PSU.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f11-fork-metrallo-podrida",
  "sourceId": "b04",
  "targetId": "mod-ciudad-podrida",
  "kind": "fork",
  "label": "otra ciudad sale del asedio",
  "explanation": "Metrallo se bifurca en La Ciudad Podrida, un mod: otra versión de la ciudad salida del asedio.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f11-open-podrida-mierdallo",
  "sourceId": "mod-ciudad-podrida",
  "targetId": "b05",
  "kind": "opens-to",
  "label": "lo podrido encuentra tierra fértil",
  "explanation": "La Ciudad Podrida desemboca en Mierdallo, el crash donde lo podrido encuentra tierra fértil.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f11-react-podrida-concepto",
  "sourceId": "mod-ciudad-podrida",
  "targetId": "b05-ciudad-podrida",
  "kind": "represents",
  "label": "tierra fértil para todo lo podrido",
  "explanation": "El mod reúne en una versión propia lo que Mierdallo llama ciudad podrida.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f11-open-podrida-rizoma",
  "sourceId": "mod-ciudad-podrida",
  "targetId": "api-rizoma-punk",
  "kind": "opens-to",
  "label": "galladas, bandas, fanzines y casetes",
  "explanation": "Galladas, bandas, fanzines y casetes que se rompían y volvían a brotar. Por esa red de punk se entra a la ciudad que huele mal y que igual da fruto.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f11-react-rizoma-punk",
  "sourceId": "api-rizoma-punk",
  "targetId": "b05-rizoma-punk",
  "kind": "represents",
  "label": "el rizoma punk de Bravo",
  "explanation": "La API se apoya en la propagación que Bravo describe entre galladas, bandas, colectivos y fanzines de la zona noroccidental.",
  "status": "project-decision",
  "sourceIds": [
   "bravo-mala-hierba"
  ],
  "claimIds": [
   "claim-rizoma-punk"
  ]
 },
 {
  "id": "rel-f11-open-rizoma-calles",
  "sourceId": "api-rizoma-punk",
  "targetId": "territorio-calles-edificios",
  "kind": "opens-to",
  "label": "acceso a la ciudad por abajo",
  "explanation": "Por Rizoma Punk se llega a las calles y los edificios como lugar de encuentro: ahí se conectan las galladas, las bandas, los colectivos y los fanzines que describe Bravo.",
  "status": "interpretation",
  "sourceIds": [
   "bravo-mala-hierba"
  ],
  "claimIds": [
   "claim-rizoma-punk"
  ]
 },
 {
  "id": "rel-f11-ten-rizoma-limpieza",
  "sourceId": "api-rizoma-punk",
  "targetId": "k02",
  "kind": "tension",
  "label": "la mala hierba contra el jardinero",
  "explanation": "El crecimiento sin jerarquía que describe Bravo choca con la regla de Limpieza: la mala hierba contra el jardinero.",
  "status": "interpretation",
  "sourceIds": [
   "bravo-mala-hierba"
  ],
  "claimIds": []
 },
 {
  "id": "rel-f11-open-hiphop-ultra",
  "sourceId": "io-new-york",
  "targetId": "api-ultrarresistencia",
  "kind": "opens-to",
  "label": "nace de la MedaYork del hip-hop",
  "explanation": "Ultrarresistencia nace de lo que New York le deja a la calle de Medellín. Se lee por tres entradas: calle, lealtad y hip-hop.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f11-ten-ultra-medayork",
  "sourceId": "api-ultrarresistencia",
  "targetId": "mod-medayork",
  "kind": "opens-to",
  "label": "leer la Villa desde el barrio",
  "explanation": "Ultrarresistencia lee MedaYork desde el barrio: en febrero de 2012 Radiónica puso Medayork, de Crew Peligrosos, en el primer puesto de su Top 25, con un video rodado en Aranjuez, el Metro y casas de sus integrantes. El nombre se lee como apropiación barrial de Nueva York.",
  "status": "interpretation",
  "sourceIds": [
   "isc2-wiki-14501",
   "isc2-wiki-14502",
   "isc2-wiki-14503"
  ],
  "claimIds": [
   "isc2-a016",
   "isc2-a017",
   "isc2-a018"
  ]
 },
 {
  "id": "rel-f11-ten-ultra-medellificacion",
  "sourceId": "api-ultrarresistencia",
  "targetId": "api-medellificacion",
  "kind": "tension",
  "label": "lo que no cabe en la imagen de exportar",
  "explanation": "Ultrarresistencia le pregunta a la Medellificación qué vínculos no caben en la ciudad vuelta imagen para exportar.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f11-ten-ultra-valle",
  "sourceId": "api-ultrarresistencia",
  "targetId": "ext-silicon-valley",
  "kind": "tension",
  "label": "resistir el Valle del Software",
  "explanation": "Una promete futuro con vocabulario de empresa; la otra nació en 2002 para decir que la violencia no los vencía. Hablan de la misma ciudad y no se escuchan.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f11-io-metellinum",
  "sourceId": "io-metellinum",
  "targetId": "kext-medellin-extremadura",
  "kind": "interfaces",
  "label": "Brujería, Lo No-Español, Guasca y tango",
  "explanation": "Brujería, Lo No-Español y Guasca y tango son lo que entra y sale del Kernel Medellín (Extremadura): lo que la matriz colonial no logra contener y vuelve como práctica y como música.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f11-io-new-york",
  "sourceId": "io-new-york",
  "targetId": "kext-new-york",
  "kind": "interfaces",
  "label": "Calle, Lealtad, Hip-Hop",
  "explanation": "Calle, Lealtad e Hip-Hop son la entrada y salida del Kernel New York: lo que la ciudad de rascacielos y bolsa recibe de vuelta desde el barrio.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f11-io-detroit",
  "sourceId": "io-detroit",
  "targetId": "kext-detroit",
  "kind": "interfaces",
  "label": "Escape, Cuerpo, Techno",
  "explanation": "Escape, Cuerpo y Techno son la entrada y salida del Kernel Detroit: la fábrica y el ferrocarril vuelven como baile y como huida.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f11-io-silicon-valley",
  "sourceId": "io-silicon-valley",
  "targetId": "kext-silicon-valley",
  "kind": "interfaces",
  "label": "Memética, Virtualidad, Reggaetón",
  "explanation": "Memética, Virtualidad y Reggaetón son la entrada y salida del Kernel Silicon Valley: lo que la virtualización devuelve como imagen y como canción.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f11-io-miami",
  "sourceId": "io-miami",
  "targetId": "kext-miami",
  "kind": "interfaces",
  "label": "Silicona, Narcotráfico, Música Caliente",
  "explanation": "Silicona, Narcotráfico y Música Caliente son la entrada y salida del Kernel Miami: cuerpo intervenido, economía ilegal y fiesta tropical en el mismo puerto.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-miami-io-disqueras",
  "sourceId": "io-miami",
  "targetId": "b02-industria-discografica",
  "kind": "circulates",
  "label": "Música Caliente entra en diálogo con repertorios",
  "explanation": "Música Caliente, entrada del I/O Miami, circula hacia la industria discográfica local: Codiscos distribuía repertorios y, según la historia de la propia agrupación, avaló en 1975 el comienzo de El Combo de las Estrellas. Fiesta y armas conviven en ese lenguaje como tensión.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-015-f065",
   "isc2-wiki-14495"
  ],
  "claimIds": [
   "p24-industria-musical",
   "isc2-a005",
   "isc2-a006",
   "isc2-a019"
  ]
 },
 {
  "id": "rel-f11-man-guasca-arrieria",
  "sourceId": "io-metellinum",
  "targetId": "b01-arrieria-huasca",
  "kind": "manifests",
  "label": "la guasca arriera",
  "explanation": "La guasca se oye cerca del camino y de la arriería, y esa cercanía es una pregunta de escucha. Guingue-Valencia la nombra también música de carrilera.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-012-f14156"
  ],
  "claimIds": [
   "p24-guasca-carrilera"
  ]
 },
 {
  "id": "rel-f11-man-guasca-despecho",
  "sourceId": "io-metellinum",
  "targetId": "b04-despecho",
  "kind": "manifests",
  "label": "guasca y carrilera",
  "explanation": "Guasca y despecho se oyen cerca y no son lo mismo: Guingue-Valencia los distingue como conjuntos aparte.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-012-f14156"
  ],
  "claimIds": [
   "p24-guasca-carrilera"
  ]
 },
 {
  "id": "rel-f11-sit-uku-brujeria",
  "sourceId": "cosmograma-uku",
  "targetId": "io-metellinum",
  "kind": "situates",
  "label": "la brujería",
  "explanation": "Uku Pacha sitúa la entrada Brujería en lo secreto y lo de adentro. No se lee como mal.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f11-man-calle",
  "sourceId": "io-new-york",
  "targetId": "territorio-calles-edificios",
  "kind": "manifests",
  "label": "la calle",
  "explanation": "La calle que entra con New York se vuelve calle de Medellín. Es una posición desde donde oír; cada recorrido concreto tiene su obra o su fuente.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f11-man-techno",
  "sourceId": "io-detroit",
  "targetId": "b06-techno",
  "kind": "manifests",
  "label": "el techno",
  "explanation": "Detroit manda techno y Medellín le contesta con club y madrugada.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-021-f14242"
  ],
  "claimIds": [
   "p24-electronica-feria-2023"
  ]
 },
 {
  "id": "rel-f11-man-cuerpo",
  "sourceId": "io-detroit",
  "targetId": "b02-maquina-obrera",
  "kind": "manifests",
  "label": "el cuerpo obrero",
  "explanation": "El tiempo de la fábrica y el cuerpo que entra por Detroit se enfrentan: el reloj fabril contra el cuerpo obrero.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-014-f14185",
   "h3-f6-014-f14186"
  ],
  "claimIds": [
   "p24-huelga-bello-1920"
  ]
 },
 {
  "id": "rel-f11-man-pop",
  "sourceId": "io-silicon-valley",
  "targetId": "b06-pop",
  "kind": "manifests",
  "label": "el pop",
  "explanation": "Lo que entra con Silicon Valley sale como pop, en imagen y en sonido a la vez. La noticia del rodaje de Latin Flow da un caso, y uno solo.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-020-f14231"
  ],
  "claimIds": [
   "p24-latin-flow-rodaje"
  ]
 },
 {
  "id": "rel-f11-man-memetica",
  "sourceId": "io-silicon-valley",
  "targetId": "b06-fenix-fantasma",
  "kind": "manifests",
  "label": "la memética",
  "explanation": "Las imágenes de la ciudad se copian de pantalla en pantalla. Narcos es una de ellas.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-020-f14229"
  ],
  "claimIds": [
   "p24-narcos-sinopsis"
  ]
 },
 {
  "id": "rel-f11-el-tierra-podrida",
  "sourceId": "elemento-tierra",
  "targetId": "mod-ciudad-podrida",
  "kind": "imbues",
  "label": "la podredumbre",
  "explanation": "La afinidad Tierra lee en La Ciudad Podrida el suelo fértil para todo lo podrido.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f11-el-fuego-podrida",
  "sourceId": "elemento-fuego",
  "targetId": "mod-ciudad-podrida",
  "kind": "imbues",
  "label": "las cenizas",
  "explanation": "La afinidad Fuego lee en La Ciudad Podrida las cenizas que quedan después de la aceleración total.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f11-el-fuego-rizoma",
  "sourceId": "elemento-fuego",
  "targetId": "api-rizoma-punk",
  "kind": "imbues",
  "label": "la reacción",
  "explanation": "El punk se propagó como una quema: se apagaba en un grupo y prendía en el siguiente. El fuego aquí es lo que se contagia.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f11-el-aire-ultra",
  "sourceId": "elemento-aire",
  "targetId": "api-ultrarresistencia",
  "kind": "imbues",
  "label": "la voz",
  "explanation": "Un verso no necesita más que aire. En la 13 y en Aranjuez el rap fue la manera de ocupar la calle con la voz.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f11-el-tierra-io-metellinum",
  "sourceId": "elemento-tierra",
  "targetId": "io-metellinum",
  "kind": "imbues",
  "label": "lo de abajo",
  "explanation": "La afinidad Tierra reúne Brujería y Guasca como entradas del I/O Metellinum.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f11-el-aire-io-new-york",
  "sourceId": "elemento-aire",
  "targetId": "io-new-york",
  "kind": "imbues",
  "label": "la voz de la calle",
  "explanation": "Calle y Lealtad se dicen, se cantan y se responden de viva voz. El hip-hop es aire puesto a hablar.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f11-el-fuego-io-detroit",
  "sourceId": "elemento-fuego",
  "targetId": "io-detroit",
  "kind": "imbues",
  "label": "el cuerpo que arde",
  "explanation": "El cuerpo que salía cansado del turno entra a la pista. El calor de la fábrica cambia de lugar y se vuelve sudor de baile.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f11-el-eter-io-silicon-valley",
  "sourceId": "elemento-eter",
  "targetId": "io-silicon-valley",
  "kind": "imbues",
  "label": "meme, pantalla y reggaetón",
  "explanation": "Un meme, una pantalla y un reggaetón cruzan la entrada sin aduana. Son las tres cosas más livianas que la ciudad intercambia.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f11-seq-b06-b07",
  "sourceId": "b06",
  "targetId": "b07",
  "kind": "reading-sequence",
  "label": "de la Virtual Machine a la v3.0",
  "explanation": "Dentro de la ciudad hecha imagen se abre otra, que vende innovación: un Distrito, un centro de negocios y un video en lo alto de la torre Coltejer.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f11-fork-silicon-b07",
  "sourceId": "ext-silicon-valley",
  "targetId": "b07",
  "kind": "fork",
  "label": "framework El Valle del Software",
  "explanation": "Silicon Valley se bifurca hacia Medellinnovation con el Valle del Software; el plan municipal 2020–2023 le da el nombre.",
  "status": "project-decision",
  "sourceIds": [
   "h3-f6-018-f14219"
  ],
  "claimIds": [
   "p24-valle-plan"
  ]
 },
 {
  "id": "rel-f11-sit-kay-b07",
  "sourceId": "cosmograma-kay",
  "targetId": "b07",
  "kind": "situates",
  "label": "la versión que corre en la superficie",
  "explanation": "Es la versión que hoy corre a la vista: oficinas, ley, marca y centro de servicios. Está en el plano de aquí porque es la que se manifiesta.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-018-f14219",
   "r4-acto-legislativo-01-2021"
  ],
  "claimIds": [
   "p24-valle-plan",
   "r4-distrito-cti-2021"
  ]
 },
 {
  "id": "rel-r5-el-aire-miami-dependency",
  "sourceId": "elemento-aire",
  "targetId": "ext-miami-dependency",
  "kind": "imbues",
  "label": "la aeronáutica",
  "explanation": "A Miami se llega volando. De esa ciudad importada, la aviación es lo que la acerca tanto que parece un barrio más.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-r5-el-agua-miami-dependency",
  "sourceId": "elemento-agua",
  "targetId": "ext-miami-dependency",
  "kind": "imbues",
  "label": "el intercambio",
  "explanation": "La afinidad Agua lee en la dependencia Miami el Intercambio que abre Miamification.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-r5-el-fuego-io-miami",
  "sourceId": "elemento-fuego",
  "targetId": "io-miami",
  "kind": "imbues",
  "label": "lo caliente",
  "explanation": "La afinidad Fuego lee en el I/O Miami lo caliente: Música Caliente sostiene la tensión de lenguaje entre armas y fiesta sin atribuir delitos a músicas ni públicos.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-r5-el-tierra-guayaquil",
  "sourceId": "elemento-tierra",
  "targetId": "mod-guayaquil",
  "kind": "imbues",
  "label": "el mercado",
  "explanation": "La afinidad Tierra lee en Guayaquil el suelo del camellón y del mercado, la misma materia de la entrada Guasca y tango que lo abre.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-r5-el-fuego-poblado",
  "sourceId": "elemento-fuego",
  "targetId": "mod-el-poblado",
  "kind": "imbues",
  "label": "la noche",
  "explanation": "La afinidad Fuego lee en El Poblado la noche de fiesta y consumo que proyecta la imagen de Vice City; no describe a quienes viven o hacen música allí.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-r5-el-eter-ciudad-primavera",
  "sourceId": "elemento-eter",
  "targetId": "mod-ciudad-primavera",
  "kind": "imbues",
  "label": "la primavera memética",
  "explanation": "La afinidad Éter lee en Ciudad Primavera la primavera que circula como imagen, sin estación común.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-r5-florece-interfaz",
  "sourceId": "framework-b06",
  "targetId": "b03-interfaz",
  "kind": "reactivates",
  "label": "la marca de 2021 vuelve sobre la interfaz floral",
  "explanation": "En noviembre de 2021 la Alcaldía eligió «Medellín, aquí todo florece» como marca de ciudad. El marco de Medallo City vuelve a correr sobre la interfaz de La Eterna: la flor deja de nombrar un clima y se vuelve imagen que circula.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-019-f14216"
  ],
  "claimIds": [
   "p24-marca-florece-2021"
  ]
 },
 {
  "id": "rel-r5-valle-artificio",
  "sourceId": "b03-autodesestabilizacion",
  "targetId": "territorio-valle-aburra",
  "kind": "tension",
  "label": "la promesa estable frente al valle que cambia",
  "explanation": "El SIATA vigila el valle con sensores meteorológicos e hidrológicos y modelos de pronóstico para la gestión del riesgo. La primavera promete estabilidad; el valle observado cambia. La fragilidad del artificio floral se lee en esa fricción.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-013-f14161"
  ],
  "claimIds": [
   "p24-siata-monitoreo"
  ]
 },
 {
  "id": "rel-r5-miamification-b04",
  "sourceId": "ext-miami",
  "targetId": "b04-miami",
  "kind": "manifests",
  "label": "puerto, tráfico y aviones",
  "explanation": "Miamification toma forma en Metrallo como puerto, tráfico y aviación. El diagnóstico de la diáspora del sur de Florida que presentó Colombia Nos Une recuerda la otra relación entre los dos lugares, la de quienes migraron.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-023-f14277"
  ],
  "claimIds": [
   "p24-miami-diagnostico"
  ]
 },
 {
  "id": "rel-r5-medellificacion-b04",
  "sourceId": "api-medellificacion",
  "targetId": "b04-medellificacion",
  "kind": "manifests",
  "label": "el estigma que viaja con el nombre",
  "explanation": "Medellificación toma forma en Metrallo como estigma que viaja: Castañeda Naranjo y Henao Salazar distinguen los usos escritos de Medallo, Metrallo y Metrallín.",
  "status": "interpretation",
  "sourceIds": [
   "castaneda-henao-lectura-critica-2014"
  ],
  "claimIds": [
   "claim-metrallo-uso-documentado"
  ]
 },
 {
  "id": "rel-r5-futuro-roto-rizoma",
  "sourceId": "b05-futuro-roto",
  "targetId": "api-rizoma-punk",
  "kind": "opens-to",
  "label": "lo roto abre el rizoma",
  "explanation": "Cuando el futuro prometido se rompe, se abren bifurcaciones. El punk del noroccidente, que Bravo describe como un rizoma que se rompe y rebrota, es una de esas salidas.",
  "status": "interpretation",
  "sourceIds": [
   "bravo-mala-hierba"
  ],
  "claimIds": [
   "claim-rizoma-punk"
  ]
 },
 {
  "id": "rel-r4-b07-b06-vm",
  "sourceId": "b07",
  "targetId": "b06",
  "kind": "transforms",
  "label": "la v3.0 crea la Virtual Machine",
  "explanation": "La ciudad que se declara valle del software gana la capacidad de programarse y lleva el Visaje a la imagen que circula: Medallo City es creación de Medellinnovation, aunque se lea antes.",
  "status": "interpretation",
  "sourceIds": [
   "r4-elespectador-2010-hp",
   "r4-acto-legislativo-01-2021"
  ],
  "claimIds": [
   "r4-hp-ruta-n-2010",
   "r4-distrito-cti-2021"
  ]
 },
 {
  "id": "rel-r4-b06-b01-tacita",
  "sourceId": "b06",
  "targetId": "b01",
  "kind": "reactivates",
  "label": "refactoring: recuperar la Tacita de Plata",
  "explanation": "Medallo City reescribe un commit viejo sin cambiar lo que hace: en enero de 2024 la Alcaldía llamó a cuidar la ciudad «para que Medellín sea de nuevo una ‘Tacita de Plata’». El marco de la Villa vuelve a correr.",
  "status": "interpretation",
  "sourceIds": [
   "r4-alcaldia-2024-tacita"
  ],
  "claimIds": [
   "r4-tacita-2024"
  ]
 },
 {
  "id": "rel-r3-sit-kay-escucha",
  "sourceId": "cosmograma-kay",
  "targetId": "metodo-escucha",
  "kind": "situates",
  "label": "la escucha en el aquí-ahora",
  "explanation": "La Oída ch’ixi corre en Kay Pacha: escucha la calle, la pista y el trabajo. Rivera escribe que los mundos de arriba y de abajo sólo pueden vivirse desde el aquí-ahora de la historia.",
  "status": "interpretation",
  "sourceIds": [
   "isc2-rivera2015"
  ],
  "claimIds": [
   "r3-rivera2015-akapacha"
  ]
 },
 {
  "id": "rel-r3-sit-uku-escucha",
  "sourceId": "cosmograma-uku",
  "targetId": "metodo-escucha",
  "kind": "situates",
  "label": "la oída hacia adentro y hacia abajo",
  "explanation": "Rivera sitúa en el manqhapacha «lo auditivo y kinestésico». La Oída ch’ixi baja con esa frase: el oído atiende a lo que la vista no alcanza.",
  "status": "interpretation",
  "sourceIds": [
   "isc2-rivera2015"
  ],
  "claimIds": [
   "r3-rivera2015-302"
  ]
 },
 {
  "id": "rel-r3-sit-kay-ana",
  "sourceId": "cosmograma-kay",
  "targetId": "init-ana-metellinum",
  "kind": "situates",
  "label": "el suelo de la v0",
  "explanation": "Kay Pacha sitúa el Sitio de Aná en el aquí-ahora de su suelo. Álvarez distingue el sitio de libres de Aná del pueblo de indígenas de San Lorenzo.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-011-f012-a"
  ],
  "claimIds": [
   "p24-ana-san-lorenzo"
  ]
 },
 {
  "id": "rel-r3-sit-uku-ana",
  "sourceId": "cosmograma-uku",
  "targetId": "init-ana-metellinum",
  "kind": "situates",
  "label": "lo sembrado bajo la Villa",
  "explanation": "Debajo de la Villa queda el Sitio de Aná: el suelo cultivado y unas memorias que siguen ahí como pregunta.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-r3-sit-uku-rizoma",
  "sourceId": "cosmograma-uku",
  "targetId": "b05-rizoma-punk",
  "kind": "situates",
  "label": "lo que rebrota",
  "explanation": "Bravo describe un rizoma de galladas, bandas, colectivos y fanzines, con rupturas y nuevos brotes. Uku sitúa allí lo que crece desde abajo después del crash.",
  "status": "interpretation",
  "sourceIds": [
   "bravo-mala-hierba"
  ],
  "claimIds": [
   "claim-rizoma-punk"
  ]
 },
 {
  "id": "rel-r3-sit-uku-terruno",
  "sourceId": "cosmograma-uku",
  "targetId": "zd-terruno",
  "kind": "situates",
  "label": "mirar hacia adentro",
  "explanation": "Terruño mira hacia la tierrita. Uku lo sitúa en el adentro: el apego, la memoria y el lugar propio que también se cantan.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f11-el-eter-b07",
  "sourceId": "elemento-eter",
  "targetId": "b07",
  "kind": "imbues",
  "label": "una ciudad casi sin materia",
  "explanation": "La innovación promete una ciudad casi sin materia, hecha de código y servicios. Los cables, la energía y los aparatos que la sostienen quedan fuera de la foto.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f11-fork-villa-medayork",
  "sourceId": "b01",
  "targetId": "mod-medayork",
  "kind": "fork",
  "label": "la Villa se sueña Nueva York",
  "explanation": "El deseo de altura y de centro mercantil ya corría por la Villa. Un barrio lo toma, le cambia los edificios por esquinas y lo llama MedaYork.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-guayaquil-fork-tacita",
  "sourceId": "b01",
  "targetId": "mod-guayaquil",
  "kind": "fork",
  "label": "el mercado desborda la pulcritud",
  "explanation": "El mod se lee como reacción posterior al framework de pulcritud de la Villa. El camellón y el mercado tienen sus propias fechas.",
  "status": "project-decision",
  "sourceIds": [
   "guayaquil-gonzalez-2007"
  ],
  "claimIds": []
 },
 {
  "id": "rel-guayaquil-open-io",
  "sourceId": "io-metellinum",
  "targetId": "mod-guayaquil",
  "kind": "opens-to",
  "label": "guasca y tango",
  "explanation": "La tercera entrada del I/O reúne dos músicas para acceder al mod Guayaquil. La novela Aire de tango ancla uno de los referentes; la guasca tiene su propio recorrido y no se presenta como origen del tango.",
  "status": "project-decision",
  "sourceIds": [
   "guayaquil-udea-obras",
   "h3-f6-012-f14156"
  ],
  "claimIds": []
 },
 {
  "id": "rel-f11-open-io-medayork",
  "sourceId": "io-new-york",
  "targetId": "mod-medayork",
  "kind": "opens-to",
  "label": "calle, lealtad y hip-hop",
  "explanation": "De Nueva York entraron la Calle, la Lealtad y el Hip-Hop. Con esas tres cosas Aranjuez armó su propia versión y rodó el video en el Metro.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f11-react-medayork",
  "sourceId": "mod-medayork",
  "targetId": "b01-medallo-york",
  "kind": "represents",
  "label": "rascacielos tempranos y élite comercial",
  "explanation": "MedaYork reactiva el espejo de Nueva York que ya estaba en la Villa. Rascacielos y banca son motivos de investigación, no una cronología demostrada.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f11-fork-detroit-medetroit",
  "sourceId": "b02",
  "targetId": "mod-medetroit",
  "kind": "fork",
  "label": "La Pequeña Detroit se sueña Detroit",
  "explanation": "La ciudad de telares y fundiciones se copia a sí misma con otra pregunta: qué hace el cuerpo cuando suena la sirena y termina el turno.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f11-open-io-medetroit",
  "sourceId": "io-detroit",
  "targetId": "mod-medetroit",
  "kind": "opens-to",
  "label": "escape, cuerpo y techno",
  "explanation": "El mod Medetroit corre conectado al I/O Detroit: escape, cuerpo y techno.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f11-react-medetroit",
  "sourceId": "mod-medetroit",
  "targetId": "b02-pequena-detroit",
  "kind": "represents",
  "label": "metalmecánica y disciplina fabril",
  "explanation": "Del acero de Simesa y del reloj del turno sale la materia de este mod. Los toma como memoria y les pone encima el techno.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f11-react-medetroit-asedio",
  "sourceId": "mod-medetroit",
  "targetId": "b04-medetroit",
  "kind": "reactivates",
  "label": "colapso industrial y asedio",
  "explanation": "Medetroit vuelve en Metrallo: la transformación industrial cruzada con el asedio.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f12-fork-b06-made-in-medellin",
  "sourceId": "b06",
  "targetId": "mod-made-in-medellin",
  "kind": "opens-to",
  "label": "la Virtual Machine abre la marca",
  "explanation": "Medallo City abre Made in Medellín, la pasarela de la imagen exportable; la marca municipal de 2021 sostiene la pregunta.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-019-f14216"
  ],
  "claimIds": [
   "p24-marca-florece-2021"
  ]
 },
 {
  "id": "rel-f11-open-io-made-in-medellin",
  "sourceId": "io-silicon-valley",
  "targetId": "mod-made-in-medellin",
  "kind": "opens-to",
  "label": "el I/O abre la pasarela",
  "explanation": "El I/O Silicon Valley aporta memética, virtualidad y reggaetón a Made in Medellín como API Gateway. La pasarela se ubica entre las APIs internas y la externa.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-poblado-fork-b04",
  "sourceId": "b04",
  "targetId": "mod-el-poblado",
  "kind": "fork",
  "label": "el barrio como Medellín Vice City",
  "explanation": "De Metrallo sale El Poblado como mod. El barrio y la imagen de Medellín Vice City son una lectura, no un retrato uniforme de la comuna.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-poblado-io-miami",
  "sourceId": "io-miami",
  "targetId": "mod-el-poblado",
  "kind": "opens-to",
  "label": "silicona, narcotráfico y música caliente",
  "explanation": "Silicona, Narcotráfico y Música Caliente: lo que Miami deja entrar toma la forma de un barrio de fiesta, consumo y postal.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-poblado-virtual-machine",
  "sourceId": "mod-el-poblado",
  "targetId": "b06",
  "kind": "represents",
  "label": "la imagen de barrio representa una cara de la VM",
  "explanation": "El Poblado le da a Medallo City una de sus caras, la turística, sin que el barrio reemplace a la ciudad. El Poblado administrativo, la Provenza de la promoción y Medallo City son cosas distintas.",
  "status": "interpretation",
  "sourceIds": [
   "isc2-wiki-14500",
   "isc2-wiki-14499"
  ],
  "claimIds": [
   "isc2-a012",
   "isc2-a014"
  ]
 },
 {
  "id": "rel-poblado-ciudad-primavera",
  "sourceId": "mod-el-poblado",
  "targetId": "mod-ciudad-primavera",
  "kind": "represents",
  "label": "un encuadre vuelve fiesta la ciudad",
  "explanation": "Un encuadre promocional de Provenza puede volver festiva la imagen de toda la ciudad. El video de Provenza se rodó en Lanzarote, según su sello.",
  "status": "interpretation",
  "sourceIds": [
   "isc2-wiki-14500",
   "isc2-wiki-14498",
   "isc2-wiki-14499"
  ],
  "claimIds": [
   "isc2-a012",
   "isc2-a013",
   "isc2-a014"
  ]
 },
 {
  "id": "rel-ciudad-primavera-fork-b06",
  "sourceId": "b06",
  "targetId": "mod-ciudad-primavera",
  "kind": "fork",
  "label": "la primavera como imagen virtual",
  "explanation": "De Medallo City sale Ciudad Primavera, un mod memético: la primavera como imagen virtual, no como clima ni como nombre histórico de Medellín.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-ciudad-primavera-io",
  "sourceId": "io-silicon-valley",
  "targetId": "mod-ciudad-primavera",
  "kind": "opens-to",
  "label": "Memética · Virtualidad · Reggaetón",
  "explanation": "El I/O Silicon Valley abre el mod Ciudad Primavera con sus tres motivos de lectura.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-gateway-medellificacion",
  "sourceId": "api-medellificacion",
  "targetId": "mod-made-in-medellin",
  "kind": "circulates",
  "label": "la pasarela elige qué se vuelve marca",
  "explanation": "Medellificación entrega sus imágenes a Made in Medellín: la pasarela elige cuáles se vuelven marca y las devuelve cambiadas. Ir y volver son dos movimientos.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-gateway-miamification",
  "sourceId": "mod-made-in-medellin",
  "targetId": "ext-miami",
  "kind": "circulates",
  "label": "de la pasarela al puerto",
  "explanation": "La pasarela circula hacia Miamification, que conserva su dependencia y su kernel. El caso musical no se extiende a Silicona ni a Narcotráfico.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-gateway-ciudad-primavera",
  "sourceId": "mod-ciudad-primavera",
  "targetId": "mod-made-in-medellin",
  "kind": "opens-to",
  "label": "la ciudad virtual entra en la pasarela",
  "explanation": "La imagen de Ciudad Primavera llega a la pasarela Made in Medellín; el mod y la interfaz cumplen funciones distintas.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f11-el-tierra-medayork",
  "sourceId": "elemento-tierra",
  "targetId": "mod-medayork",
  "kind": "imbues",
  "label": "rascacielos",
  "explanation": "La afinidad Tierra lee en MedaYork la Nueva York soñada: edificación y banca.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f11-el-fuego-medetroit",
  "sourceId": "elemento-fuego",
  "targetId": "mod-medetroit",
  "kind": "imbues",
  "label": "la fundición",
  "explanation": "La afinidad Fuego lee en Medetroit la Detroit soñada: fundición y motor.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f11-el-eter-made-in-medellin",
  "sourceId": "elemento-eter",
  "targetId": "mod-made-in-medellin",
  "kind": "imbues",
  "label": "la marca inmaterial",
  "explanation": "El rótulo «marca inmaterial» nombra una abstracción simbólica. La afinidad Éter lee su circulación, sostenida por cuerpos, trabajo e infraestructuras.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f12-sus-gpu-gui",
  "sourceId": "runtime-meridiano",
  "targetId": "k03",
  "kind": "sustains",
  "label": "la GPU procesa lo que la GUI muestra",
  "explanation": "El Visaje queda sobre la GPU: las visiones del Meridiano psicotrópico se muestran como apariencia.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f12-react-made-in-medellin",
  "sourceId": "mod-made-in-medellin",
  "targetId": "b06-made-in-medellin",
  "kind": "represents",
  "label": "el sello de ciudad",
  "explanation": "La pasarela recoge la marca de exportación Made in Medellín de Medallo City.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f12-man-norte-made-in",
  "sourceId": "programa-norte",
  "targetId": "mod-made-in-medellin",
  "kind": "manifests",
  "label": "que afuera compren lo de acá",
  "explanation": "Querer que afuera compren lo de acá: el Norte se manifiesta en la API Gateway.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-f12-react-rizoma-mala-hierba",
  "sourceId": "api-rizoma-punk",
  "targetId": "b05-mala-hierba",
  "kind": "reactivates",
  "label": "mala hierba",
  "explanation": "La propagación que describe Bravo se junta con la maleza y las cenizas de Mierdallo.",
  "status": "interpretation",
  "sourceIds": [
   "bravo-mala-hierba"
  ],
  "claimIds": []
 },
 {
  "id": "rel-f12-ten-rizoma-capitalidad",
  "sourceId": "api-rizoma-punk",
  "targetId": "k01",
  "kind": "tension",
  "label": "el rizoma contra el árbol",
  "explanation": "La propagación horizontal y múltiple que describe Bravo roza con la raíz única de Capitalidad: el rizoma contra el árbol. Es una interpretación, no una prueba histórica.",
  "status": "interpretation",
  "sourceIds": [
   "bravo-mala-hierba"
  ],
  "claimIds": []
 },
 {
  "id": "rel-framework-b01-version",
  "sourceId": "framework-b01",
  "targetId": "b01",
  "kind": "configures",
  "label": "el orden pulcro",
  "explanation": "La Tacita de Plata configura la Villa: la imagen de pulcritud que Ortiz Mesa registra para 1846 se vuelve el marco con que se lee su orden.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-framework-b01-input-1",
  "sourceId": "ext-metellinum",
  "targetId": "framework-b01",
  "kind": "opens-to",
  "label": "una villa ordenada, limpia y jerarquizada",
  "explanation": "Metellinum abre La Tacita de Plata: la matriz colonial aporta la idea de una villa ordenada, limpia y jerarquizada.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-framework-b01-input-2",
  "sourceId": "elemento-tierra",
  "targetId": "framework-b01",
  "kind": "imbues",
  "label": "el suelo repartido en solares",
  "explanation": "La Tierra impregna La Tacita de Plata: el suelo repartido en solares sostiene la imagen de orden.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-framework-b02-version",
  "sourceId": "framework-b02",
  "targetId": "b02",
  "kind": "configures",
  "label": "el título industrial",
  "explanation": "«Medellín, Capital industrial de Colombia» configura La Pequeña Detroit: el título industrial organiza la lectura de textileras, energía y trabajo.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-framework-b02-input-1",
  "sourceId": "ext-detroit",
  "targetId": "framework-b02",
  "kind": "opens-to",
  "label": "la fábrica y el ensamblaje como espejo",
  "explanation": "Detroit abre el marco de la capital industrial: la ciudad de la fábrica y el ensamblaje como espejo.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-framework-b02-input-2",
  "sourceId": "elemento-fuego",
  "targetId": "framework-b02",
  "kind": "imbues",
  "label": "calderas, fundiciones y hollín",
  "explanation": "El Fuego impregna el marco de la capital industrial: calderas, fundiciones y hollín.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-framework-b03-version",
  "sourceId": "framework-b03",
  "targetId": "b03",
  "kind": "configures",
  "label": "el apelativo que ordena las flores",
  "explanation": "La Eterna Primavera configura La Eterna: el apelativo promocional que la Alcaldía usa todavía en 2023 ordena la versión floral de la ciudad.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-framework-b03-input-1",
  "sourceId": "elemento-agua",
  "targetId": "framework-b03",
  "kind": "imbues",
  "label": "bruma, lluvia y flor regada",
  "explanation": "El Agua impregna La Eterna Primavera: la bruma, la lluvia y la flor regada.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-framework-b03-input-2",
  "sourceId": "elemento-aire",
  "targetId": "framework-b03",
  "kind": "imbues",
  "label": "la neblina y la altura",
  "explanation": "El Aire impregna La Eterna Primavera: la neblina y la altura del clima templado.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-framework-b04-version",
  "sourceId": "framework-b04",
  "targetId": "b04",
  "kind": "configures",
  "label": "el soborno o la bala",
  "explanation": "Plata o plomo configura Metrallo: el soborno o la bala como marco para leer el asedio.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-framework-b04-input-1",
  "sourceId": "ext-miami",
  "targetId": "framework-b04",
  "kind": "opens-to",
  "label": "el dinero que circula",
  "explanation": "Miamification abre Plata o plomo: el puerto, el tráfico aéreo y el dinero que circula le dan cuerpo a la disyuntiva.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-framework-b04-input-2",
  "sourceId": "elemento-fuego",
  "targetId": "framework-b04",
  "kind": "imbues",
  "label": "una de las dos salidas dispara",
  "explanation": "La frase ofrece dos salidas, y una de ellas dispara. El fuego es la mitad de Plata o plomo que no se negocia.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-framework-b05-version",
  "sourceId": "framework-b05",
  "targetId": "b05",
  "kind": "configures",
  "label": "la falta de porvenir, cantada y filmada",
  "explanation": "No-Futuro configura Mierdallo: el crash se lee desde la falta de porvenir que la ciudad cantó y filmó.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-framework-b05-input-1",
  "sourceId": "mod-ciudad-podrida",
  "targetId": "framework-b05",
  "kind": "opens-to",
  "label": "pudrirse también abona",
  "explanation": "La Ciudad Podrida abre No-Futuro: lo que se pudre se vuelve tierra fértil para negar el porvenir prometido.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-framework-b05-input-2",
  "sourceId": "api-rizoma-punk",
  "targetId": "framework-b05",
  "kind": "opens-to",
  "label": "una consigna propia",
  "explanation": "El Rizoma Punk abre No-Futuro: galladas, bandas y fanzines hacen del no futuro una consigna propia.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-framework-b05-input-3",
  "sourceId": "elemento-fuego",
  "targetId": "framework-b05",
  "kind": "imbues",
  "label": "las cenizas de la aceleración",
  "explanation": "El Fuego impregna No-Futuro: las cenizas que quedan después de la aceleración.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-framework-b06-version",
  "sourceId": "framework-b06",
  "targetId": "b06",
  "kind": "configures",
  "label": "la flor como consigna",
  "explanation": "«Medellín, aquí todo florece», la marca de ciudad elegida en 2021, configura Medallo City: la flor se vuelve consigna de la ciudad proyectada.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-framework-b06-input-1",
  "sourceId": "api-medellificacion",
  "targetId": "framework-b06",
  "kind": "opens-to",
  "label": "la imagen exportada vuelve como marca",
  "explanation": "Medellificación abre «aquí todo florece»: la imagen exportada de la ciudad vuelve convertida en marca.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-framework-b06-input-2",
  "sourceId": "elemento-eter",
  "targetId": "framework-b06",
  "kind": "imbues",
  "label": "una flor hecha de imagen",
  "explanation": "El Éter impregna «aquí todo florece»: una flor que circula como imagen.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-framework-b07-version",
  "sourceId": "framework-b07",
  "targetId": "b07",
  "kind": "configures",
  "label": "la promesa tecnológica",
  "explanation": "El Valle del Software, línea del plan de desarrollo 2020–2023, configura Medellinnovation: la promesa tecnológica como marco.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-framework-b07-input-1",
  "sourceId": "ext-silicon-valley",
  "targetId": "framework-b07",
  "kind": "opens-to",
  "label": "la innovación californiana como espejo",
  "explanation": "Silicon Valley abre El Valle del Software: la innovación californiana como espejo de la ciudad.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-framework-b07-input-2",
  "sourceId": "elemento-eter",
  "targetId": "framework-b07",
  "kind": "imbues",
  "label": "el código, sostenido por aparatos y trabajo",
  "explanation": "El Éter lee en El Valle del Software la abstracción del código y la plataforma, sostenida por dispositivos, energía y trabajo.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-usuarios-kernel-perfilamiento",
  "sourceId": "kernel",
  "targetId": "perfilamiento",
  "kind": "configures",
  "label": "la placa pone las reglas para clasificar",
  "explanation": "El Pachaboard aporta al perfilamiento sus reglas: el Programa Medellín decide qué cuenta como mérito, limpieza o éxito al clasificar a alguien.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-usuarios-k03-perfilamiento",
  "sourceId": "k03",
  "targetId": "perfilamiento",
  "kind": "configures",
  "label": "ropa, acento, carro, pose",
  "explanation": "El Visaje hace legibles los signos que el perfilamiento lee: ropa, acento, carro, pose.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-usuarios-usuarios-k03",
  "sourceId": "usuarios",
  "targetId": "k03",
  "kind": "opens-to",
  "label": "mostrarse, esconderse, posar",
  "explanation": "Los usuarios actúan mediante el Visaje: se muestran, se esconden, posan.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-usuarios-perfilamiento-perfiles-usuario",
  "sourceId": "perfilamiento",
  "targetId": "perfiles-usuario",
  "kind": "configures",
  "label": "el perfilamiento organiza roles y etiquetas",
  "explanation": "El perfilamiento ordena roles y etiquetas: berraco, el putas, emprendedor y capo; guiso, guasca, mañé, nea y montañero.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-usuarios-perfiles-usuario-permisos-usuario",
  "sourceId": "perfiles-usuario",
  "targetId": "permisos-usuario",
  "kind": "configures",
  "label": "la valoración del perfil condiciona permisos",
  "explanation": "El valor de un perfil condiciona permisos: quién entra, a quién se le cree, quién puede hablar.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-usuarios-usuarios-perfilamiento",
  "sourceId": "usuarios",
  "targetId": "perfilamiento",
  "kind": "transforms",
  "label": "quien recibe un perfil también contesta",
  "explanation": "Quien recibe un perfil también contesta: lo discute, lo exagera, lo cambia de sentido. La clasificación sale distinta de como entró.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-usuarios-usuarios-perfiles-usuario",
  "sourceId": "usuarios",
  "targetId": "perfiles-usuario",
  "kind": "transforms",
  "label": "aceptar, rechazar o hacer propio",
  "explanation": "Un perfil se puede aceptar, rechazar o devolver convertido en otra cosa. Todo depende de quién lo dice, a quién y en qué momento.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-usuarios-usuarios-permisos-usuario",
  "sourceId": "usuarios",
  "targetId": "permisos-usuario",
  "kind": "transforms",
  "label": "disputar por dónde se entra",
  "explanation": "Quienes habitan la ciudad disputan sus condiciones de acceso y de reconocimiento.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-usuarios-k07-perfilamiento",
  "sourceId": "k07",
  "targetId": "perfilamiento",
  "kind": "configures",
  "label": "quién manda y quién queda de fondo",
  "explanation": "El Patriarcado aporta un criterio de perfilamiento: mandatos de género sobre quién manda, quién representa y quién queda de fondo.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-usuarios-k08-perfilamiento",
  "sourceId": "k08",
  "targetId": "perfilamiento",
  "kind": "configures",
  "label": "cuánto gana y qué intercambia",
  "explanation": "El Comercio aporta un criterio de perfilamiento: el valor de alguien medido por lo que intercambia, emprende y gana.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-usuarios-k02-perfilamiento",
  "sourceId": "k02",
  "targetId": "perfilamiento",
  "kind": "configures",
  "label": "lo pulcro contra lo sucio",
  "explanation": "La Limpieza aporta un criterio de perfilamiento: lo aceptable se delimita con un ideal de pulcritud que deja fuera lo sucio.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-usuarios-programa-exito-perfilamiento",
  "sourceId": "programa-exito",
  "targetId": "perfilamiento",
  "kind": "configures",
  "label": "el logro a la vista",
  "explanation": "El Éxito aporta un criterio de perfilamiento: el logro visible como prueba de quién vale.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-usuarios-cpu-blanqueamiento-perfilamiento",
  "sourceId": "cpu-blanqueamiento",
  "targetId": "perfilamiento",
  "kind": "configures",
  "label": "apariencia, color y pertenencia",
  "explanation": "El Blanqueamiento aporta un criterio de perfilamiento: jerarquías de apariencia, color y pertenencia.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-usuarios-programa-norte-perfilamiento",
  "sourceId": "programa-norte",
  "targetId": "perfilamiento",
  "kind": "configures",
  "label": "qué tan cerca se está de los modelos de afuera",
  "explanation": "El Norte aporta un criterio de perfilamiento: el prestigio medido por la cercanía a modelos de afuera.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-usuarios-perfiles-usuario-perfil-berraco",
  "sourceId": "perfiles-usuario",
  "targetId": "perfil-berraco",
  "kind": "configures",
  "label": "el papel del aguante",
  "explanation": "El berraco o la berraca: rol del trabajo, el aguante y la resolución, que la ciudad celebra.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-usuarios-perfiles-usuario-perfil-el-putas",
  "sourceId": "perfiles-usuario",
  "targetId": "perfil-el-putas",
  "kind": "configures",
  "label": "el papel de la audacia",
  "explanation": "El putas: rol de la excepcionalidad y la audacia, elogio de quien se atreve.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-usuarios-perfiles-usuario-perfil-emprendedor",
  "sourceId": "perfiles-usuario",
  "targetId": "perfil-emprendedor",
  "kind": "configures",
  "label": "el papel de la vida como empresa",
  "explanation": "El emprendedor: rol de la vida como empresa, que la ciudad de la innovación promueve.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-usuarios-perfiles-usuario-perfil-capo",
  "sourceId": "perfiles-usuario",
  "targetId": "perfil-capo",
  "kind": "configures",
  "label": "el papel del mando",
  "explanation": "El capo: rol del mando, las redes y las lealtades, con la sombra del narcotráfico.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-usuarios-perfiles-usuario-etiqueta-guiso",
  "sourceId": "perfiles-usuario",
  "targetId": "etiqueta-guiso",
  "kind": "configures",
  "label": "la etiqueta de lo vulgar",
  "explanation": "Guiso o guisa: etiqueta de gusto y distinción que separa lo que se considera vulgar.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-usuarios-perfiles-usuario-etiqueta-guasca",
  "sourceId": "perfiles-usuario",
  "targetId": "etiqueta-guasca",
  "kind": "configures",
  "label": "una etiqueta que también es una música",
  "explanation": "Guasca: etiqueta que clasifica socialmente y que también nombra una música; los dos usos se distinguen.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-usuarios-perfiles-usuario-etiqueta-mane",
  "sourceId": "perfiles-usuario",
  "targetId": "etiqueta-mane",
  "kind": "configures",
  "label": "la etiqueta del mal gusto",
  "explanation": "Entre las palabras que un perfil lleva pegadas, esta juzga el gusto: dice que alguien se viste, habla o decora como no debería.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-usuarios-perfiles-usuario-etiqueta-nea",
  "sourceId": "perfiles-usuario",
  "targetId": "etiqueta-nea",
  "kind": "configures",
  "label": "una etiqueta en disputa",
  "explanation": "Nea: etiqueta de pertenencia en disputa, que el diccionario del parlache registra también como forma de dirigirse a un amigo.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-usuarios-perfiles-usuario-etiqueta-montanero",
  "sourceId": "perfiles-usuario",
  "targetId": "etiqueta-montanero",
  "kind": "configures",
  "label": "la etiqueta de venir del campo",
  "explanation": "Montañero o montañera: etiqueta que marca la procedencia rural frente a la ciudad.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-usuarios-programa-exito-perfil-berraco",
  "sourceId": "programa-exito",
  "targetId": "perfil-berraco",
  "kind": "analogy",
  "label": "salir adelante a pulso",
  "explanation": "El berraco encarna el Éxito: salir adelante a pulso como mandato.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-usuarios-k08-perfil-berraco",
  "sourceId": "k08",
  "targetId": "perfil-berraco",
  "kind": "analogy",
  "label": "el rebusque como prueba de carácter",
  "explanation": "El berraco trabaja en el Comercio: el rebusque y el negocio como prueba de carácter.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-usuarios-programa-exito-perfil-el-putas",
  "sourceId": "programa-exito",
  "targetId": "perfil-el-putas",
  "kind": "analogy",
  "label": "el logro como hazaña",
  "explanation": "El putas lleva el Éxito al extremo: el logro como hazaña personal.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-usuarios-zd-picardia-perfil-el-putas",
  "sourceId": "zd-picardia",
  "targetId": "perfil-el-putas",
  "kind": "analogy",
  "label": "la audacia que se burla de la norma",
  "explanation": "El putas tiene algo de Picardía: la audacia que se burla de la norma.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-usuarios-k07-perfil-el-putas",
  "sourceId": "k07",
  "targetId": "perfil-el-putas",
  "kind": "analogy",
  "label": "la hazaña, celebrada en masculino",
  "explanation": "El putas es una figura del Patriarcado: la excepcionalidad celebrada en masculino.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-usuarios-k08-perfil-emprendedor",
  "sourceId": "k08",
  "targetId": "perfil-emprendedor",
  "kind": "analogy",
  "label": "la propia vida como mercancía",
  "explanation": "Comprar barato, vender bien, dar la palabra: lo que hacía el comerciante ahora lo hace una persona consigo misma. Su vida es la mercancía.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-usuarios-b07-perfil-emprendedor",
  "sourceId": "b07",
  "targetId": "perfil-emprendedor",
  "kind": "analogy",
  "label": "su usuario ideal",
  "explanation": "Medellinnovation hace del emprendedor su usuario ideal: la empresa emergente como forma de vida.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-usuarios-b04-perfil-capo",
  "sourceId": "b04",
  "targetId": "perfil-capo",
  "kind": "analogy",
  "label": "lealtades y miedo",
  "explanation": "En una ciudad sitiada alguien administra las lealtades y el miedo. Este papel sirve para leer esa forma de mandar, no a los vecinos que la sufrieron.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-usuarios-ext-miami-dependency-perfil-capo",
  "sourceId": "ext-miami-dependency",
  "targetId": "perfil-capo",
  "kind": "analogy",
  "label": "el puerto, la mansión y la ruta",
  "explanation": "El capo mira a Miami: el puerto, la mansión y la ruta como horizonte.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-usuarios-zd-terruno-etiqueta-montanero",
  "sourceId": "zd-terruno",
  "targetId": "etiqueta-montanero",
  "kind": "analogy",
  "label": "el apego a la tierra, en burla o en orgullo",
  "explanation": "Montañero se lee desde el Terruño: el apego a la tierra que la ciudad convierte en burla o en orgullo.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-isc3-metro-1",
  "sourceId": "infra-metro-medellin",
  "targetId": "b02-ferrocarril",
  "kind": "analogy",
  "label": "sistemas y cronologías propios",
  "explanation": "El Metro, de 1995, y el Ferrocarril de Antioquia, contratado en 1874, se comparan como sistemas de transporte con cronologías propias: la ciudad vuelve a pensarse sobre rieles.",
  "status": "interpretation",
  "sourceIds": [
   "isc2-wiki-14493",
   "isc2-wiki-14501"
  ],
  "claimIds": [
   "isc2-metro-1995",
   "isc2-a001",
   "isc2-a002"
  ]
 },
 {
  "id": "rel-isc3-metro-2",
  "sourceId": "infra-metro-medellin",
  "targetId": "b06-reordenamientos",
  "kind": "opens-to",
  "label": "transporte y acceso por infraestructura",
  "explanation": "El Metro abre el urbanismo social: las líneas K, de 2004, y J, de 2008, llevan cables a las laderas, y el tranvía de Ayacucho llega en 2016 al centro oriental.",
  "status": "interpretation",
  "sourceIds": [
   "isc2-wiki-14493",
   "isc2-wiki-14501"
  ],
  "claimIds": [
   "isc2-metro-1995",
   "isc2-a001",
   "isc2-a002"
  ]
 },
 {
  "id": "rel-isc3-metro-3",
  "sourceId": "infra-metro-medellin",
  "targetId": "mod-medayork",
  "kind": "manifests",
  "label": "lugar descrito del video Medayork",
  "explanation": "Según la descripción de Radiónica, el video de Medayork recorre el Metro junto a Aranjuez y a las casas de sus integrantes: el transporte entra en la imagen del barrio.",
  "status": "interpretation",
  "sourceIds": [
   "isc2-wiki-14493",
   "isc2-wiki-14501"
  ],
  "claimIds": [
   "isc2-metro-1995",
   "isc2-a001",
   "isc2-a002"
  ]
 },
 {
  "id": "rel-isc3-metro-4",
  "sourceId": "infra-metro-medellin",
  "targetId": "territorio-calles-edificios",
  "kind": "opens-to",
  "label": "trayectos, identificación y acceso",
  "explanation": "El Metro abre calles y edificios como trayectos: estaciones, accesos y direcciones que organizan cómo se llega y desde dónde se es.",
  "status": "interpretation",
  "sourceIds": [
   "isc2-wiki-14493",
   "isc2-wiki-14501"
  ],
  "claimIds": [
   "isc2-metro-1995",
   "isc2-a001",
   "isc2-a002"
  ]
 },
 {
  "id": "rel-isc3-medayork-calles",
  "sourceId": "mod-medayork",
  "targetId": "territorio-calles-edificios",
  "kind": "manifests",
  "label": "la imagen barrial representa lugares",
  "explanation": "Lugares barriales y Metro representados según Radiónica permiten leer circulación y autoinscripción urbana. Es una imagen descrita, no vista; los lugares no son propiedad del colectivo.",
  "status": "interpretation",
  "sourceIds": [
   "isc2-wiki-14501"
  ],
  "claimIds": [
   "isc2-a016"
  ]
 },
 {
  "id": "rel-isc3-chasis-placa",
  "sourceId": "territorio",
  "targetId": "kernel",
  "kind": "sustains",
  "label": "soporte material / placa analítica",
  "explanation": "El Chasis territorial sostiene el Pachaboard: suelo, agua, aire y calles son el soporte material de la placa.",
  "status": "interpretation",
  "sourceIds": [
   "isc2-stack"
  ],
  "claimIds": [
   "isc2-capas",
   "isc2-material-nube"
  ]
 },
 {
  "id": "rel-isc3-hidro-psu",
  "sourceId": "b02-hidroelectricidad",
  "targetId": "psu",
  "kind": "sustains",
  "label": "generación regional / alimentación de la lectura",
  "explanation": "La hidroelectricidad regional da el lado material de la alimentación; la PSU suma además afinidades simbólicas.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-014-f14180"
  ],
  "claimIds": [
   "isc2-a003",
   "isc2-a004"
  ]
 },
 {
  "id": "rel-isc3-ferro-guayaquil",
  "sourceId": "b02-ferrocarril",
  "targetId": "mod-guayaquil",
  "kind": "analogy",
  "label": "transporte y acceso comercial en comparación",
  "explanation": "El Ferrocarril de Antioquia, contratado en 1874 y con túnel en La Quiebra desde 1929, y Guayaquil, con su camellón de 1856 a 1858 y su consolidación hacia 1905, se comparan como infraestructuras de circulación y acceso comercial.",
  "status": "interpretation",
  "sourceIds": [
   "isc2-wiki-006",
   "guayaquil-gonzalez-2007"
  ],
  "claimIds": [
   "isc2-a007",
   "isc2-guayaquil-camellon",
   "isc2-guayaquil-1905"
  ]
 },
 {
  "id": "rel-isc3-discos-guayaquil",
  "sourceId": "b02-industria-discografica",
  "targetId": "mod-guayaquil",
  "kind": "analogy",
  "label": "repertorios distribuidos / sociabilidad",
  "explanation": "El tango que distribuía Codiscos y la sociabilidad de Guayaquil se juntan en una pregunta por la circulación, no por la grabación local. No se identifican ediciones ni lugares concretos de escucha del tango y la guasca.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-015-f065",
   "guayaquil-gonzalez-2007"
  ],
  "claimIds": [
   "isc2-a006",
   "isc2-a019",
   "isc2-guayaquil-1905"
  ]
 },
 {
  "id": "rel-isc3-primaveras",
  "sourceId": "mod-ciudad-primavera",
  "targetId": "b03",
  "kind": "tension",
  "label": "primavera floral / primavera audiovisual",
  "explanation": "Dos primaveras en fricción: la de La Eterna, cívica y floral, y la de Ciudad Primavera, audiovisual, la de Provenza, cuya edición digital es de 2022 y cuyo video se rodó en Lanzarote. Comparten nombre, no historia.",
  "status": "interpretation",
  "sourceIds": [
   "isc2-wiki-14498",
   "isc2-wiki-14499"
  ],
  "claimIds": [
   "isc2-a013",
   "isc2-a014"
  ]
 },
 {
  "id": "rel-isc3-nadaismo-visaje",
  "sourceId": "b05-nadaismo",
  "targetId": "k03",
  "kind": "tension",
  "label": "desacreditar / mostrar",
  "explanation": "El nadaísmo desacreditaba verdades simuladas; el Visaje las selecciona y las expone. La tensión enfrenta la crítica de la apariencia con la apariencia como programa.",
  "status": "interpretation",
  "sourceIds": [
   "isc2-wiki-14496"
  ],
  "claimIds": [
   "isc2-a009"
  ]
 },
 {
  "id": "rel-isc3-nadaismo-api-punk",
  "sourceId": "b05-nadaismo",
  "targetId": "api-rizoma-punk",
  "kind": "analogy",
  "label": "desacatos comparados sin genealogía",
  "explanation": "El desacato nadaísta y el Rizoma Punk se comparan como negaciones del orden: un manifiesto de 1958 frente a redes barriales de autogestión. Que uno sea anterior no lo vuelve origen del otro.",
  "status": "interpretation",
  "sourceIds": [
   "isc2-wiki-14496"
  ],
  "claimIds": [
   "isc2-a009"
  ]
 },
 {
  "id": "rel-isc3-patriarcado-nadaismo",
  "sourceId": "k07",
  "targetId": "b05-nadaismo",
  "kind": "tension",
  "label": "ruptura / reproducción patriarcal",
  "explanation": "El nadaísmo proclama una ruptura y en el mismo texto repite formulaciones patriarcales. Las dos cosas siguen ahí, sin arreglarse.",
  "status": "interpretation",
  "sourceIds": [
   "isc2-wiki-14496"
  ],
  "claimIds": [
   "isc2-a009"
  ]
 },
 {
  "id": "rel-isc3-glitch-vm",
  "sourceId": "glitches",
  "targetId": "b06",
  "kind": "tension",
  "label": "recursividad sin emancipación garantizada",
  "explanation": "La recursividad de captura y reproducción puede coexistir con interrupción y fuga. La entrevista acredita una declaración de rechazo comercial, no el éxito social de toda fuga.",
  "status": "interpretation",
  "sourceIds": [
   "isc2-rivera2015",
   "isc2-wiki-14497"
  ],
  "claimIds": [
   "isc2-taypi",
   "isc2-a010"
  ]
 },
 {
  "id": "rel-isc3-premio-medellinnovation",
  "sourceId": "b06-innovacion",
  "targetId": "b07",
  "kind": "represents",
  "label": "reconocimiento institucional y proyección",
  "explanation": "City of the Year, que Citi anunció el 1 de marzo de 2013 tras una evaluación y una votación, representa a Medellinnovation: un reconocimiento institucional vuelto eslogan de innovación.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-021-f14254"
  ],
  "claimIds": [
   "isc2-premio-fecha",
   "isc2-a015"
  ]
 },
 {
  "id": "rel-isc3-visaje-gateway",
  "sourceId": "k03",
  "targetId": "mod-made-in-medellin",
  "kind": "configures",
  "label": "selección en la pasarela",
  "explanation": "Visaje puede describir condiciones de reconocimiento y selección en la pasarela. No hay una API técnica pública inferida por la analogía. Arquitectura autorizada.",
  "status": "project-decision",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-isc3-perfilamiento-nea",
  "sourceId": "perfilamiento",
  "targetId": "etiqueta-nea",
  "kind": "configures",
  "label": "atribución situada de nea",
  "explanation": "El perfilamiento usa nea, que el diccionario del parlache registra como forma de dirigirse a un amigo o compañero. La etiqueta cambia de valor según quién la dice, a quién y en qué escena.",
  "status": "interpretation",
  "sourceIds": [
   "isc2-wiki-088"
  ],
  "claimIds": [
   "isc2-a011"
  ]
 },
 {
  "id": "rel-isc3-perfilamiento-putas",
  "sourceId": "perfilamiento",
  "targetId": "perfil-el-putas",
  "kind": "configures",
  "label": "atribución situada de el putas",
  "explanation": "El perfilamiento usa el putas, que el diccionario del parlache registra como elogio de alguien resuelto o acometedor. El rol premia la audacia; quien lo recibe puede llevarlo, rechazarlo o devolverlo.",
  "status": "interpretation",
  "sourceIds": [
   "isc2-wiki-088"
  ],
  "claimIds": [
   "isc2-a011"
  ]
 },
 {
  "id": "rel-x9-ana-chibcariwak",
  "sourceId": "init-ana-metellinum",
  "targetId": "mod-chibcariwak",
  "kind": "reactivates",
  "label": "la presencia indígena vuelve a plantearse en la ciudad",
  "explanation": "Aná deja abierta la presencia indígena en el valle, y el cabildo urbano fundado en 1979 la plantea otra vez desde la ciudad. Entre los dos no se afirma continuidad genealógica ni de población.",
  "status": "interpretation",
  "sourceIds": [
   "x9-wiki-14606",
   "x9-wiki-14608"
  ],
  "claimIds": [
   "x9-01"
  ]
 },
 {
  "id": "rel-x9-chibcariwak-colonialismo",
  "sourceId": "mod-chibcariwak",
  "targetId": "glitch-colonialismo-interno",
  "kind": "tension",
  "label": "un cabildo multiétnico sin reconocimiento jurídico",
  "explanation": "Zapata Cortés y Agudelo Cano anotan que las leyes colombianas no reconocen a los cabildos multiétnicos. Lo que piensan el cabildo y las instituciones no cabe en esta frase.",
  "status": "interpretation",
  "sourceIds": [
   "x9-wiki-14608",
   "x9-wiki-14606"
  ],
  "claimIds": [
   "x9-02"
  ]
 },
 {
  "id": "rel-x9-chibcariwak-valle",
  "sourceId": "mod-chibcariwak",
  "targetId": "territorio-valle-aburra",
  "kind": "tension",
  "label": "territorio sin tierra",
  "explanation": "El cabildo dice tener territorio sin poseer tierras, en un informe de 2000 citado en 2002. Esa distinción se lee frente a la cuenca, que es el suelo de la ciudad.",
  "status": "interpretation",
  "sourceIds": [
   "x9-wiki-14607"
  ],
  "claimIds": [
   "x9-03"
  ]
 },
 {
  "id": "rel-x9-karmata-colonialismo",
  "sourceId": "mod-karmata-rua",
  "targetId": "glitch-colonialismo-interno",
  "kind": "tension",
  "label": "el nombre ancestral bajo el nombre impuesto",
  "explanation": "El plan de vida distingue el nombre ancestral, Karmata Rúa, del de Cristianía, que dio un presbítero en 1917.",
  "status": "interpretation",
  "sourceIds": [
   "x9-wiki-14609"
  ],
  "claimIds": [
   "x9-04"
  ]
 },
 {
  "id": "rel-x9-karmata-valle",
  "sourceId": "mod-karmata-rua",
  "targetId": "territorio-valle-aburra",
  "kind": "circulates",
  "label": "el trabajo que baja a la ciudad",
  "explanation": "El plan de vida registra, con datos de 2004 y 2013, el empleo doméstico de mujeres de la comunidad y la venta de artesanías en Medellín. Eso no hace del resguardo una parte del valle ni mide la escala de esa circulación.",
  "status": "interpretation",
  "sourceIds": [
   "x9-wiki-14609"
  ],
  "claimIds": [
   "x9-06"
  ]
 },
 {
  "id": "rel-x9-karmata-escucha",
  "sourceId": "mod-karmata-rua",
  "targetId": "metodo-escucha",
  "kind": "opens-to",
  "label": "los Cantos Ebera-Chamí",
  "explanation": "Los Cantos Ebera-Chamí de Cristianía están en un disco de 1998, según la ficha de una fonoteca. Quien describe el disco es la fonoteca, no la comunidad.",
  "status": "interpretation",
  "sourceIds": [
   "e0e8r-wiki-14573"
  ],
  "claimIds": [
   "e0e8r-03"
  ]
 },
 {
  "id": "rel-x9-san-andres-blanqueamiento",
  "sourceId": "mod-san-andres-girardota",
  "targetId": "cpu-blanqueamiento",
  "kind": "tension",
  "label": "la herencia africana frente al blanqueamiento",
  "explanation": "La herencia africana de San Andrés queda frente al Blanqueamiento: Giraldo Hoyos apoya su reconocimiento en la danza, la música y el sainete.",
  "status": "interpretation",
  "sourceIds": [
   "x9-wiki-14630"
  ],
  "claimIds": [
   "x9-08"
  ]
 },
 {
  "id": "rel-x9-san-andres-valle",
  "sourceId": "mod-san-andres-girardota",
  "targetId": "territorio-valle-aburra",
  "kind": "tension",
  "label": "un consejo comunitario en el valle, sin título colectivo",
  "explanation": "Larraín González y Madrid Garcés lo describían en 2017 como el primer y único consejo comunitario del Valle de Aburrá; Giraldo Hoyos escribe que no tiene titulación colectiva de tierras.",
  "status": "interpretation",
  "sourceIds": [
   "x9-wiki-14640",
   "x9-wiki-14630"
  ],
  "claimIds": [
   "x9-07",
   "x9-08"
  ]
 },
 {
  "id": "rel-x9-san-andres-escucha",
  "sourceId": "mod-san-andres-girardota",
  "targetId": "metodo-escucha",
  "kind": "opens-to",
  "label": "el sainete",
  "explanation": "El sainete está entre las prácticas en que se apoya el reconocimiento de San Andrés. Entra a la oída por su nombre, sin una grabación que suene aquí.",
  "status": "interpretation",
  "sourceIds": [
   "x9-wiki-14630"
  ],
  "claimIds": [
   "x9-08"
  ]
 },
 {
  "id": "rel-nn6-io-metellinum-relacion",
  "sourceId": "io-metellinum",
  "targetId": "ana-relacion-1541",
  "kind": "manifests",
  "label": "la entrada queda escrita",
  "explanation": "La dependencia colonial entra al valle con un escribano: Sardela da fe de la entrada de 1541 y deja el primer registro escrito de Aburrá.",
  "status": "interpretation",
  "sourceIds": [
   "ab-sardela-1864"
  ],
  "claimIds": [
   "nn6-sardela-da-fe",
   "ab-avurra-san-bartolome"
  ]
 },
 {
  "id": "rel-nn6-relacion-otra-banda",
  "sourceId": "ana-relacion-1541",
  "targetId": "ana-nutabes-tahamies",
  "kind": "opens-to",
  "label": "de la otra banda del río",
  "explanation": "La relación de 1541 sale del valle con una noticia: un pueblo Tahamí al otro lado del río y las provincias de Nutave y Urezo.",
  "status": "interpretation",
  "sourceIds": [
   "ab-sardela-1864"
  ],
  "claimIds": [
   "ab-tahami-nutave"
  ]
 },
 {
  "id": "rel-nn6-valle-sal",
  "sourceId": "territorio-valle-aburra",
  "targetId": "ana-sal-caminos",
  "kind": "sustains",
  "label": "el valle como paso",
  "explanation": "El valle sostiene la red: por él pasaba hacia el oriente la sal de Mungia y Cenufara, y en él halló la hueste caminos de peña tajada y acequias hechas a mano.",
  "status": "interpretation",
  "sourceIds": [
   "ab-cieza-2005",
   "ab-sardela-1864"
  ],
  "claimIds": [
   "ab-sal-oriente",
   "ab-caminos-cuzco",
   "ab-casas-acequias"
  ]
 },
 {
  "id": "rel-nn6-sal-comercio",
  "sourceId": "ana-sal-caminos",
  "targetId": "b01-comercio",
  "kind": "analogy",
  "label": "dos redes de intercambio",
  "explanation": "La sal que cruzaba el valle hacia el oriente y la red mercantil de los arrieros se comparan como circuitos de intercambio, cada uno con su cronología. Entre uno y otro no hay continuidad documentada.",
  "status": "interpretation",
  "sourceIds": [
   "ab-cieza-2005",
   "ab-castillo-1996"
  ],
  "claimIds": [
   "ab-sal-oriente",
   "nn6-oro-sal-intercambio"
  ]
 },
 {
  "id": "rel-nn6-yanaconas-cuzco",
  "sourceId": "ana-yanaconas",
  "targetId": "ana-sal-caminos",
  "kind": "circulates",
  "label": "el Cuzco como medida",
  "explanation": "La comparación de los caminos del valle con los del Cuzco la hace una hueste que venía de los Andes, con gente andina de servicio. Lo andino llega como medida y como compañía de la conquista.",
  "status": "interpretation",
  "sourceIds": [
   "ab-sardela-1864",
   "ab-dle-yanacona",
   "h3-f6-011-f012-j"
  ],
  "claimIds": [
   "ab-caminos-cuzco",
   "ab-anaconas",
   "ab-peruleros"
  ]
 },
 {
  "id": "rel-nn6-colonialismo-nutabes",
  "sourceId": "glitch-colonialismo-interno",
  "targetId": "ana-nutabes-tahamies",
  "kind": "manifests",
  "label": "el borde que no cedió",
  "explanation": "El colonialismo interno se lee aquí por su límite: la margen derecha del Cauca, ocupada por tahamíes y nutabes, seguía sin explorar, y los nutabes derrotaron a la tropa del gobernador Valdivia.",
  "status": "interpretation",
  "sourceIds": [
   "ab-cordoba-2002"
  ],
  "claimIds": [
   "nn6-margen-derecha",
   "nn6-nutabes-valdivia"
  ]
 },
 {
  "id": "rel-nn6-nutabes-hidroelectricidad",
  "sourceId": "ana-nutabes-tahamies",
  "targetId": "b02-hidroelectricidad",
  "kind": "reactivates",
  "label": "el nombre nutabe vuelve en el cañón del Cauca",
  "explanation": "El nombre que en 1541 llegó a la hueste por un cacique tahamí vuelve en 2018, cuando la Comunidad Indígena Nutabe de Orobajo denuncia desde el cañón del Cauca el desastre de Hidroituango. La continuidad entre los dos momentos no se da por probada.",
  "status": "interpretation",
  "sourceIds": [
   "ab-sardela-1864",
   "u12-orobajo-2018"
  ],
  "claimIds": [
   "ab-tahami-nutave",
   "u12g-orobajo-hidroituango"
  ]
 },
 {
  "id": "rel-nn6-extraccion-yanaconas",
  "sourceId": "k04",
  "targetId": "ana-yanaconas",
  "kind": "manifests",
  "label": "gente llevada como servicio",
  "explanation": "Extracción se muestra antes que el oro: la hueste llega con indios de servicio sacados de los Andes, a los que Sardela llama anaconas.",
  "status": "interpretation",
  "sourceIds": [
   "ab-sardela-1864",
   "ab-dle-yanacona",
   "ab-matallana-2013"
  ],
  "claimIds": [
   "ab-anaconas",
   "nn6-cinco-mil-animas"
  ]
 },
 {
  "id": "rel-nn6-colonialismo-caribe",
  "sourceId": "glitch-colonialismo-interno",
  "targetId": "ana-caribe",
  "kind": "manifests",
  "label": "la acusación que autoriza",
  "explanation": "El colonialismo interno empieza por una palabra: llamar caribes o comedores de carne humana a los pueblos independientes sirvió para justificar la guerra contra ellos.",
  "status": "interpretation",
  "sourceIds": [
   "ab-cordoba-2002",
   "h3-f6-011-f012-j"
  ],
  "claimIds": [
   "ab-caribe-guerra",
   "nn6-acusados-carne"
  ]
 },
 {
  "id": "rel-nn6-exito-ruta-n",
  "sourceId": "programa-exito",
  "targetId": "b07-ruta-n",
  "kind": "manifests",
  "label": "el ranking",
  "explanation": "Éxito pide mostrar que se triunfó, y Ruta N anuncia un ranking oficial de la innovación: cada organización sabrá su puesto.",
  "status": "project-decision",
  "sourceIds": [
   "nn6-rutan-pulso-2026",
   "nn6-forbes-pulso-2026"
  ],
  "claimIds": [
   "nn6-pulso-ranking",
   "nn6-pulso-datos"
  ]
 },
 {
  "id": "rel-nn6-io-silicon-ruta-n",
  "sourceId": "io-silicon-valley",
  "targetId": "b07-ruta-n",
  "kind": "manifests",
  "label": "un centro de innovación y negocios",
  "explanation": "La librería Silicon Valley entra por una puerta con dirección: un centro de innovación y negocios en el barrio Sevilla, que empezó el año en que HP anunció su centro de servicios.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-021-f14255",
   "r4-elespectador-2010-hp"
  ],
  "claimIds": [
   "p24-ruta-n-presentacion",
   "r4-hp-ruta-n-2010"
  ]
 },
 {
  "id": "rel-nn6-ruta-n-distrito",
  "sourceId": "b07-ruta-n",
  "targetId": "b07-distrito-cti",
  "kind": "manifests",
  "label": "del estatuto a la convocatoria",
  "explanation": "Ruta N convoca, con la Secretaría de Innovación Digital, a transformar a Medellín en un distrito inteligente: el estatuto se vuelve programa.",
  "status": "interpretation",
  "sourceIds": [
   "nn6-rutan-distrito-inteligente"
  ],
  "claimIds": [
   "nn6-distrito-inteligente"
  ]
 },
 {
  "id": "rel-nn6-capitalidad-distrito",
  "sourceId": "k01",
  "targetId": "b07-distrito-cti",
  "kind": "manifests",
  "label": "la centralidad por norma",
  "explanation": "Capitalidad se vuelve norma: un acto legislativo organiza a Medellín como Distrito Especial de Ciencia, Tecnología e Innovación, y una ley le da régimen.",
  "status": "project-decision",
  "sourceIds": [
   "r4-acto-legislativo-01-2021",
   "s4-ley-2286-2023"
  ],
  "claimIds": [
   "r4-distrito-cti-2021",
   "s4-distrito-ley-2023"
  ]
 },
 {
  "id": "rel-nn6-aire-siata",
  "sourceId": "territorio-aire",
  "targetId": "b07-siata",
  "kind": "sustains",
  "label": "la atmósfera medida",
  "explanation": "La atmósfera del valle sostiene la red: lluvia, niveles de quebrada, aire y ruido son lo que el SIATA mide con sensores y convierte en aviso.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-013-f14161",
   "nn5-siata-aire-2024"
  ],
  "claimIds": [
   "p24-siata-monitoreo",
   "nn5a-siata-red-ruido-2024"
  ]
 },
 {
  "id": "rel-nn6-crisis-siata",
  "sourceId": "glitch-crisis-climatica",
  "targetId": "b07-siata",
  "kind": "manifests",
  "label": "alerta temprana",
  "explanation": "La crisis climática se muestra como gestión del riesgo: alarmas y sensores de nivel sobre las quebradas, y un panel que discute cómo medir el aire.",
  "status": "interpretation",
  "sourceIds": [
   "nn6-dagrd-alerta-2023",
   "nn5-siata-panel-2022"
  ],
  "claimIds": [
   "nn6-alarmas-quebradas-2023",
   "nn6-siata-panel-2022"
  ]
 },
 {
  "id": "rel-nn6-picardia-parlache",
  "sourceId": "zd-picardia",
  "targetId": "b04-parlache",
  "kind": "manifests",
  "label": "el argot de los barrios",
  "explanation": "Picardía se oye en el parlache: un habla argótica que crearon los jóvenes de los barrios populares y que pasó a otros estratos.",
  "status": "project-decision",
  "sourceIds": [
   "isc2-wiki-088"
  ],
  "claimIds": [
   "nn5e-parlache-argotico",
   "nn6-parlache-academia-2001"
  ]
 },
 {
  "id": "rel-nn6-parlache-nea",
  "sourceId": "b04-parlache",
  "targetId": "etiqueta-nea",
  "kind": "manifests",
  "label": "una entrada del diccionario",
  "explanation": "El parlache se muestra en una palabra: nea, que su diccionario recoge como manera de dirigirse a un amigo o compañero.",
  "status": "interpretation",
  "sourceIds": [
   "isc2-wiki-088"
  ],
  "claimIds": [
   "isc2-a011",
   "nn5e-parlache-argotico"
  ]
 },
 {
  "id": "rel-nn6-tango-parlache",
  "sourceId": "b02-industria-discografica",
  "targetId": "b04-parlache",
  "kind": "circulates",
  "label": "el tango trae palabras",
  "explanation": "El repertorio tanguero que distribuyó la industria discográfica local trajo léxico del lunfardo, que el parlache retomó.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-015-f065",
   "nn6-castaneda-henao-lunfardo-2017"
  ],
  "claimIds": [
   "isc2-a006",
   "nn6-parlache-lunfardo-tango"
  ]
 },
 {
  "id": "rel-nn6-limpieza-moravia",
  "sourceId": "k02",
  "targetId": "b05-moravia",
  "kind": "manifests",
  "label": "la basura, al norte",
  "explanation": "Limpieza tiene una dirección: en 1977 la administración municipal decidió depositar las basuras en un terreno del norte, y allí creció una montaña de 30 metros.",
  "status": "project-decision",
  "sourceIds": [
   "nn6-sanin-moravia-2009"
  ],
  "claimIds": [
   "nn6-moravia-basurero"
  ]
 },
 {
  "id": "rel-nn6-ciudad-podrida-moravia",
  "sourceId": "b05-ciudad-podrida",
  "targetId": "b05-moravia",
  "kind": "manifests",
  "label": "vivir de la basura y sobre ella",
  "explanation": "Ciudad Podrida deja de ser figura en Moravia: quienes recuperaban materiales de la basura hicieron sobre ella ranchos que se volvieron viviendas.",
  "status": "interpretation",
  "sourceIds": [
   "nn6-sanin-moravia-2009"
  ],
  "claimIds": [
   "nn6-moravia-ranchos"
  ]
 },
 {
  "id": "rel-nn6-reordenamientos-moravia",
  "sourceId": "b06-reordenamientos",
  "targetId": "b05-moravia",
  "kind": "transforms",
  "label": "macroproyecto y centro cultural",
  "explanation": "La ciudad que se reordena llega al morro: en 2005 empieza el macroproyecto de intervención integral y el reasentamiento, y entre 2006 y 2008 se levanta el Centro de Desarrollo Cultural.",
  "status": "interpretation",
  "sourceIds": [
   "nn6-sanin-moravia-2009",
   "nn5-dap-medellin-1960-2010"
  ],
  "claimIds": [
   "nn6-moravia-reasentamiento",
   "nn6-moravia-centro-cultural"
  ]
 },
 {
  "id": "rel-nn6-comercio-esclavizacion",
  "sourceId": "k08",
  "targetId": "b01-esclavizacion-libertad",
  "kind": "manifests",
  "label": "personas en las escrituras de venta",
  "explanation": "Comercio también vendió personas: entre 1680 y 1750 los escribanos de Medellín registraron 372 compraventas, con 548 esclavizados.",
  "status": "project-decision",
  "sourceIds": [
   "nn6-perez-cassiani-2025"
  ],
  "claimIds": [
   "nn6-compraventas-1680-1750"
  ]
 },
 {
  "id": "rel-nn6-uku-esclavizacion",
  "sourceId": "cosmograma-uku",
  "targetId": "b01-esclavizacion-libertad",
  "kind": "situates",
  "label": "lo que la villa guarda debajo",
  "explanation": "Uku Pacha sitúa la pieza en lo que la villa guarda debajo de su imagen de pulcritud: el mercado de personas y los pleitos por la libertad.",
  "status": "interpretation",
  "sourceIds": [],
  "claimIds": []
 },
 {
  "id": "rel-nn6-picardia-libertad",
  "sourceId": "zd-picardia",
  "targetId": "b01-esclavizacion-libertad",
  "kind": "manifests",
  "label": "rumor y pleito",
  "explanation": "El rumor y el pleito son dos vías de la misma búsqueda: las voces sobre una cédula de libertad en 1781 y el juicio que terminó en 1811 con dos cartas de libertad.",
  "status": "project-decision",
  "sourceIds": [
   "u12-jimenez-ospina-2023",
   "nn6-ochoa-vestigios-2024"
  ],
  "claimIds": [
   "u12b-rumores-1781",
   "nn6-cartas-libertad-1811"
  ]
 },
 {
  "id": "rel-nn6-convite-acueductos",
  "sourceId": "zd-convite",
  "targetId": "b02-acueductos-comunitarios",
  "kind": "manifests",
  "label": "el agua hecha entre vecinos",
  "explanation": "Convite se vuelve infraestructura: acueductos levantados y mantenidos por sus usuarios, con acuerdos escritos en un cuaderno.",
  "status": "project-decision",
  "sourceIds": [
   "rc4-rios-agua-2021"
  ],
  "claimIds": [
   "rc4-convite-construccion",
   "nn6-aldea-cuaderno"
  ]
 },
 {
  "id": "rel-nn6-quebradas-acueductos",
  "sourceId": "territorio-quebrada-santa-elena",
  "targetId": "b02-acueductos-comunitarios",
  "kind": "sustains",
  "label": "agua de la propia cuenca",
  "explanation": "Las quebradas del valle sostienen estos acueductos: el agua propia de la cuenca, que la empresa de servicios casi no distribuye.",
  "status": "interpretation",
  "sourceIds": [
   "nn6-cadavid-acueductos-2009"
  ],
  "claimIds": [
   "nn6-acueductos-longevos",
   "nn6-epm-cuencas-externas"
  ]
 },
 {
  "id": "rel-nn6-acueductos-epm",
  "sourceId": "b02-acueductos-comunitarios",
  "targetId": "b02-epm",
  "kind": "tension",
  "label": "agua propia / agua de empresa",
  "explanation": "Los acueductos comunitarios toman agua de la propia cuenca y los administran sus usuarios; la empresa de servicios trae de cuencas externas casi toda la que distribuye. Las dos redes conviven sin fundirse.",
  "status": "interpretation",
  "sourceIds": [
   "nn6-cadavid-acueductos-2009"
  ],
  "claimIds": [
   "nn6-acueductos-longevos",
   "nn6-epm-cuencas-externas",
   "nn6-acueductos-delegados"
  ]
 },
 {
  "id": "rel-av5-viviendas-cerros",
  "sourceId": "ana-viviendas-de-los-muertos",
  "targetId": "territorio-filos-cerros",
  "kind": "manifests",
  "label": "las tumbas están en los cerros",
  "explanation": "Las tumbas de pozo con cámara lateral se cavaron en la cima de El Volador y en La Colinita: dos cerros del valle fueron también cementerios.",
  "status": "interpretation",
  "sourceIds": [
   "u12-castillo-1995",
   "av5-aristizabal-2015"
  ],
  "claimIds": [
   "u12a-volador-tumbas",
   "av5-colinita-cementerio"
  ]
 },
 {
  "id": "rel-av5-tumba-casa",
  "sourceId": "ana-viviendas-de-los-muertos",
  "targetId": "ana-casas-piedras-blancas",
  "kind": "analogy",
  "label": "la tumba imita la casa",
  "explanation": "Las cámaras de El Volador y la bóveda de La Colinita imitan con grabados las alfardas y los postes de una vivienda; en Piedras Blancas, la casa excavada deja huellas de postes alineadas.",
  "status": "interpretation",
  "sourceIds": [
   "u12-pma-volador-2001",
   "av5-aristizabal-2015",
   "e0e8c-wiki-2507"
  ],
  "claimIds": [
   "av5-volador-bohio",
   "av5-colinita-boveda",
   "av5-piedras-postes"
  ]
 },
 {
  "id": "rel-av5-casa-sal",
  "sourceId": "ana-casas-piedras-blancas",
  "targetId": "ana-sal-caminos",
  "kind": "sustains",
  "label": "la casa hace sal",
  "explanation": "En una de las casas de Piedras Blancas, Obregón halla producción de sal, con la técnica abierta: la sal que cruzaba el valle se hacía también en una casa.",
  "status": "interpretation",
  "sourceIds": [
   "e0e8c-wiki-2507"
  ],
  "claimIds": [
   "e0e8c-09",
   "av4-obregon-sal-hollin"
  ]
 },
 {
  "id": "rel-av5-cuenco-casa",
  "sourceId": "ana-estilo-no-pueblo",
  "targetId": "ana-casas-piedras-blancas",
  "kind": "tension",
  "label": "un cuenco no fecha un pueblo",
  "explanation": "En Piedras Blancas, cuencos biselados que se asociaban al Marrón Inciso aparecen en contextos tardíos fechados por termoluminiscencia: la clasificación y la fecha no coinciden.",
  "status": "interpretation",
  "sourceIds": [
   "e0e8c-wiki-2507",
   "e0e8c-wiki-14568"
  ],
  "claimIds": [
   "av5-obregon-cuencos",
   "e0e8c-11"
  ]
 },
 {
  "id": "rel-av5-estilo-lengua",
  "sourceId": "ana-estilo-no-pueblo",
  "targetId": "ana-lengua",
  "kind": "analogy",
  "label": "ni un estilo ni una lengua",
  "explanation": "Una cerámica no nombra a un pueblo, y una familia de lenguas documentada en otra parte tampoco: Langebaek separa estilo y etnia, y Constenla clasifica lenguas que el valle no dejó escritas.",
  "status": "interpretation",
  "sourceIds": [
   "av5-langebaek-2002",
   "av5-constenla-2008"
  ],
  "claimIds": [
   "av5-langebaek-estilo-etnia",
   "av5-constenla-muisca"
  ]
 },
 {
  "id": "rel-av5-lengua-relacion",
  "sourceId": "ana-lengua",
  "targetId": "ana-relacion-1541",
  "kind": "manifests",
  "label": "lo que el escribano oyó",
  "explanation": "Lo único que suena de los aburraes en la relación de 1541 son tambores y bocinas oídos como amenaza; los cincuenta pueblos que dieron de memoria no se anotaron.",
  "status": "interpretation",
  "sourceIds": [
   "ab-sardela-1864"
  ],
  "claimIds": [
   "ab-tambores-bocinas",
   "ab-memoria-pueblos"
  ]
 },
 {
  "id": "rel-av5-lengua-caribe",
  "sourceId": "ana-lengua",
  "targetId": "ana-caribe",
  "kind": "tension",
  "label": "acusación y familia de lenguas",
  "explanation": "Caribe es en las crónicas una acusación que autoriza la guerra y en la lingüística una familia de lenguas; ninguno de los dos usos dice qué lengua se hablaba en el valle.",
  "status": "interpretation",
  "sourceIds": [
   "ab-cordoba-2002",
   "h3-f6-011-f012-j",
   "av4-oquendo-2020"
  ],
  "claimIds": [
   "ab-caribe-guerra",
   "av4-oquendo-caribe"
  ]
 },
 {
  "id": "rel-av5-lengua-nutabes",
  "sourceId": "ana-lengua",
  "targetId": "ana-nutabes-tahamies",
  "kind": "manifests",
  "label": "la única noticia de una lengua",
  "explanation": "Del habla de la otra banda del río solo queda lo que escribió fray Pedro Simón: que la de nutabes y tahamíes «toda era una».",
  "status": "interpretation",
  "sourceIds": [
   "av4-simon-1892-t5"
  ],
  "claimIds": [
   "av4-simon-lengua"
  ]
 },
 {
  "id": "rel-av5-san-lorenzo-villa",
  "sourceId": "ana-san-lorenzo-1616",
  "targetId": "b01",
  "kind": "opens-to",
  "label": "el resguardo antes de la villa",
  "explanation": "San Lorenzo se formó en 1616 en un lugar distinto del sitio de libres de Aná, donde se erigiría la villa: el pueblo de indios precede a la villa y no es su origen.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-011-f012-a"
  ],
  "claimIds": [
   "rc4-san-lorenzo-1616",
   "p24-ana-san-lorenzo"
  ]
 },
 {
  "id": "rel-av5-san-lorenzo-solares",
  "sourceId": "ana-san-lorenzo-1616",
  "targetId": "b01-territorio",
  "kind": "tension",
  "label": "fuera de la plaza",
  "explanation": "En 1676 el cabildo ordenó retirar a indígenas, mulatos y mestizos de los solares inmediatos a la plaza: la villa nueva se ordenó apartando a quienes ya vivían en el valle.",
  "status": "interpretation",
  "sourceIds": [
   "h3-f6-011-f012-a"
  ],
  "claimIds": [
   "p24-plaza-segregacion"
  ]
 },
 {
  "id": "rel-av5-nombres-relacion",
  "sourceId": "b02-nombres-prestados",
  "targetId": "ana-relacion-1541",
  "kind": "tension",
  "label": "Los Alcázares o San Bartolomé",
  "explanation": "En 1929 perdió por dos votos el «cerro de Los Alcázares», que la prensa explica como el nombre que los conquistadores dieron al valle; la relación de 1541 solo escribe «valle de San Bartolomé».",
  "status": "interpretation",
  "sourceIds": [
   "av5-elcolombiano-nutibara-2025",
   "ab-sardela-1864"
  ],
  "claimIds": [
   "av5-votacion-1929",
   "ab-avurra-san-bartolome"
  ]
 },
 {
  "id": "rel-av5-nombres-bloque",
  "sourceId": "b02-nombres-prestados",
  "targetId": "glitch-conflicto-armado",
  "kind": "reactivates",
  "label": "el nombre vuelve",
  "explanation": "El nombre del cacique que la ciudad eligió en 1929 lo llevó después un bloque paramilitar, que el CNMH describe como una red. Aquí se anota el nombre, y no se unen las obras con el bloque.",
  "status": "interpretation",
  "sourceIds": [
   "av5-elcolombiano-nutibara-2025",
   "h3-f6-008-f073"
  ],
  "claimIds": [
   "av5-nutibara-1929",
   "nn5f-bcn-red"
  ]
 },
 {
  "id": "rel-av5-nutabes-embalse",
  "sourceId": "ana-nutabes-tahamies",
  "targetId": "b02-hidroelectricidad",
  "kind": "tension",
  "label": "un nombre ante un embalse",
  "explanation": "Ante Hidroituango, el Estado certificó primero que no había comunidades étnicas en el área del embalse; en 2014 la comunidad de Orobajo se reconoció nutabe. El nombre de la crónica vuelve en una consulta previa.",
  "status": "interpretation",
  "sourceIds": [
   "av5-mongabay-2019",
   "av5-alcaldia-nutabe-2022"
  ],
  "claimIds": [
   "av5-orobajo-certificacion",
   "av5-orobajo-reconocimiento"
  ]
 }
];
