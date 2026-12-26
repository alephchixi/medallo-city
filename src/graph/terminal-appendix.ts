/* El estatuto, los créditos del sonido y el glosario vuelven a leerse. */
import type { ContentRepository } from './repository';
import type { TerminalEntry, TerminalLine, TerminalSection } from './terminal';
import { SEED_GLOSSARY } from '../data/seed/glossary';
import { cleanTags } from '../domain/public-meta';
import { glossaryFamilies, glossaryText } from '../domain/glossary';
import { METHOD_NODES } from '../domain/method-tranches';
import { sourceShortCitation } from '../domain/editorial';
import { audioCreditIntro, localCuts } from '../domain/listening-credits';
import { providerNames } from '../domain/embed-presentation';
import { EMBED_SOURCES } from '../domain/listening';

/** Las licencias de los loops, por su dirección. */
export const LICENSE_LABEL: Record<string, string> = {
  'https://creativecommons.org/publicdomain/mark/1.0/': 'dominio público',
  'http://creativecommons.org/licenses/by-nc-sa/2.5/co/': 'CC BY-NC-SA 2.5 Colombia',
  'http://creativecommons.org/licenses/by-nc-sa/3.0/': 'CC BY-NC-SA 3.0'
};
/* Las tres voces que suenan en el Reproductor después de las pistas. */
export const VOICE_CREDITS = [
  { title: 'Voz de Débora Arango', text: 'entrevista de Darío Arizmendi en «Cara a Cara», en el canal del Museo de Arte Moderno de Medellín. Tramo 15:43–16:05', page: 'https://www.youtube.com/watch?v=HkA4HjTWGmc', where: 'YouTube' },
  { title: 'Voz de Gonzalo Arango', text: '«Mi vida», grabación de la HJCK publicada por Blu Radio. Tramo 0:00–0:20', page: 'https://www.youtube.com/watch?v=HMj7VAzPhcU', where: 'YouTube' },
  { title: 'Info Music, FM Okey', text: '«Maluma recibirá el Premio Billboard Espíritu de la Esperanza». Tramo 0:12–0:32', page: 'https://archive.org/details/MALUMABILLBOARD', where: 'archive.org' }
] as const;

const clock = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const fold = (text: string) => text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const p = (text: string): TerminalLine => ({ text });

export function appendixEntries(repo: ContentRepository, sourceHref: (id: string) => string | undefined, nodeRef: (id: string) => TerminalLine | null, claimLines: (ids: readonly string[]) => TerminalLine[]): TerminalEntry[] {
  const nodes = repo.getAllNodes(), relations = repo.getAllRelations(), claims = repo.getAllClaims(), sources = repo.getAllSources();
  const supported = claims.filter((c) => c.status === 'supported'), open = claims.filter((c) => c.status === 'pending').length, disputed = claims.filter((c) => c.status === 'disputed').length;
  const facts = supported.filter((c) => c.kind === 'historical').length, documented = nodes.filter((n) => n.status === 'documented').map((n) => nodeRef(n.id)?.text ?? n.title);
  const events = repo.getISCExtension()?.events.length ?? 0;
  const cite = (id: string, label: string): TerminalLine => { const s = repo.getSource(id); return { mark: 'fuente', text: `${sourceShortCitation(s)}: ${label}`, href: sourceHref(id) }; };
  const entry = (anchor: string, name: string, title: string, body: string, sections: TerminalSection[]): TerminalEntry => ({
    anchor, href: `/terminal/metodo/#${anchor}`, name, group: 'metodo', kind: 'estatuto de la consola', title, meta: [{ mark: 'archivo', text: name }],
    subtitle: body.length > 160 ? `${body.slice(0, 160).replace(/\s+\S*$/, '')}…` : body, body, sections: sections.filter((s) => s.lines.length), links: [],
    search: fold(`${name} ${title}`), decode: { open: true, any: METHOD_NODES }
  });

  const estatuto = entry('estatuto', 'estatuto', 'Estatuto, fuentes y créditos',
    `Medallo City es una ciudad que corre como un programa, hecha con lo que Medellín ha sonado y escrito. Medallo City Navigator es la consola con que se oye, se lee y se mira; Visaje Decoder es lo que hace: mostrar qué corre debajo de lo que la ciudad aparenta. El artículo del Método llama Medallo City Stack a todo junto. La ciudad llega en cifra y se abre escuchando: cada señal del Decodificador suelta un texto, y las tres de una versión abren su marco, sus circulaciones y sus piezas. La Terminal y las tres vistas del Visor, Circuito, Historial y Maquinaria, leen lo mismo: ${nodes.length} piezas y ${relations.length} conexiones. La computadora es ficción; las grabaciones, las fechas y las fuentes son de la ciudad.`,
    [
      { title: 'Qué respalda lo que se lee', lines: [
        p('Cada afirmación cita el original que la sostiene, con su página, su minuto o su captura, y llega hasta donde llega ese pasaje. Dice también si es un hecho o una lectura. Un hecho puede servirle de apoyo a una lectura sin volverla un hecho.'),
        p('Las piezas y las conexiones son de dos clases. Una lectura dice lo que se oye al juntar varias cosas. La arquitectura ordena la consola, como el lugar de una pieza o el paso de una versión a otra, y no afirma nada de la ciudad.'),
        p('Los acontecimientos ponen fecha a lo que pasó, no a la versión que los lee. Una operación, como Limpieza o Extracción, no tiene fecha propia.'),
        p('El catálogo de un sello prueba que un disco salió. Lo que esa música movió en la ciudad necesita sus propios testimonios.')
      ] },
      { title: 'El modelo en números', lines: [
        { mark: 'piezas', text: String(nodes.length) }, { mark: 'conexiones', text: String(relations.length) }, { mark: 'afirmaciones', text: String(claims.length) },
        { mark: 'fuentes', text: String(sources.length) }, { mark: 'acontecimientos', text: String(events) },
        p(`De las ${claims.length} afirmaciones, ${facts} son hechos y ${supported.length - facts} son lecturas, cada una con el original que la apoya. Otras ${open} son preguntas que las fuentes reunidas no responden, y ${disputed} ${disputed === 1 ? 'está' : 'están'} en disputa, porque sus fuentes no coinciden. El apoyo está en las afirmaciones: las piezas y las conexiones son lecturas o arquitectura${documented.length === 1 ? `, y la única pieza documentada entera es ${documented[0]}` : ''}.`),
        p(`Las ${sources.length} fuentes, con sus localizadores y las piezas que las citan, están en el directorio fuentes/ de la Terminal.`)
      ] },
      { title: 'El kipu como esquema', lines: [
        p('El kipu sirve aquí como esquema de una computadora sónica: cuerdas y nudos permiten preguntar qué se cuenta, qué se recuerda y qué se deja fuera. Parte de la obra electrotextil de Constanza Piña y de la lectura de Rivera Cusicanqui. Los kipus vienen de los Andes y no se atribuyen a los pueblos del valle de Aburrá.'),
        cite('e5-pina-khipu', '2017, descripción del circuito y créditos'), cite('rivera-cusicanqui-mundo-chixi', '2018, p. 60')
      ] },
      { title: 'Resumen del método: oída ch’ixi', lines: [
        p('La oída ch’ixi trabaja entre mundos. Entra en la guasca y la carrilera, se acerca a la fabricación del disco tropical y sigue hacia las ficciones del metal y el punk. El rap y el reggaetón abren otras formas de nombrar y poner a circular la ciudad. La guaracha y el techno amplían ese recorrido, junto con las obras sonoras enlazadas desde la consola. El sonido permite preguntar por las relaciones que sostienen una obra y por lo que cambia cuando circula.'),
        p('El método declara desde dónde se escucha y distingue lo oído de lo que una fuente permite afirmar. Rivera Cusicanqui propone trabajar con la fricción del taypi (2018, p. 83) y extrapolar un método a la realidad propia (p. 153). En Medellín, la oída ch’ixi conserva la procedencia del método y sitúa la escucha en los conflictos del valle. Una escucha asistida por máquina conserva el registro de su mediación.'),
        p('La oída toma cuatro funciones de escucha: Chion aporta vocabulario para describir lo oído; Oliveros, prácticas de atención; Voegelin, una pregunta por el conocimiento desde la escucha; Ochoa Gautier, la historia de las políticas de lo audible. Su cruce con lo ch’ixi reconoce la ruta de Mora Flores, Gutiérrez, Aceves Sepúlveda, Balboa y Polti. Son herramientas con procedencias distintas.'),
        cite('e5-chion-auditum', '2016, p. 193'), cite('e5-oliveros-atencion', '2019, p. 37'), cite('e5-voegelin-epistemologias', '2024, p. 1'), cite('e5-ochoa-aurality', '2014, p. 4'), cite('e5-mora-afinidades', '2025, pp. 17, 20')
      ] },
      { title: 'El Git urbano', lines: [
        { text: 'La ciudad se lee aquí como un repositorio Git, el programa con que se guarda la historia de un código. El Historial pone cada pieza como un commit y dice de qué versión salió, qué importó, con qué se juntó y cuándo el sistema se cayó y volvió a arrancar. Las versiones corren todas a la vez, como un palimpsesto: cada una deja ver debajo las que vinieron antes.', href: '/?mode=git' }
      ] },
      { title: 'De dónde sale la consola', lines: [
        p('Medallo City Pwned es el libro del que sale esta consola, y sigue por su cuenta. El Log de reversa v0.39 cuenta cómo se oyó la ciudad-computadora y cómo esa escucha tomó forma aquí.'),
        { text: 'Cómo se hizo reúne en una página lo que lee, con qué está armada y cómo se comprueba, con el grafo y el código para descargar.', href: '/lectura/como-se-hizo/' }
      ] },
      { title: 'Las capas del Stack en Medellín', lines: [
        p('Bratton (2016, p. 66) apila seis capas en la computación planetaria: Tierra, Nube, Ciudad, Dirección, Interfaz y Usuario. Aquí se usan como facetas de lectura: una misma pieza puede estar en varias.'),
        { mark: 'Ciudad', text: 'Bratton abre esa capa contra la «pobreza» de las estrategias de smart city de catálogo, sin negar lo importante que es componer con inteligencia los sistemas computacionales a escala urbana (2016, p. 147; traducción propia). Medellinnovation se lee en esa tensión: el Distrito de Ciencia, Tecnología e Innovación de 2021 y una marca de ciudad que se licencia.' },
        { mark: 'Dirección', text: 'Para Bratton, algo «necesita una dirección para tener identidad», y la enumeración oficial de direcciones ha sido una fuente de legitimidad para gobernar las ciudades (2016, p. 193; traducción propia). En Medellín, el Acuerdo 38 de 1990 fija la referencia de la nomenclatura en el cruce de Colombia con Palacé y codifica cada barrio con cuatro cifras: las dos de la comuna y las dos del barrio. El Metro, desde 1995, y la Línea K, desde 2004, ordenan el valle en estaciones nombradas. Bratton cuenta también los accidentes de la dirección: jerarquías sociales, exposición explotable, entidades tomadas por lo que no son (p. 197). Los estudios sobre Belén y Altavista y el informe del Centro Nacional de Memoria Histórica describen restricciones de tránsito por fronteras impuestas en disputas armadas. Allí, de dónde es alguien decide por dónde puede pasar.' },
        { mark: 'Usuario', text: 'Bratton escribe que el usuario «no es un tipo de criatura sino una categoría de agentes»: una posición en un sistema (2016, p. 251; traducción propia). Esa posición no recibe a nadie ya formado; le da forma y le deja tácticas para desplazar el sistema, y el Stack compara e intercambia a sus usuarios mediante calificaciones de conducta (p. 252). Usuarios y Perfilamiento leen esa operación en Medellín: perfiles, roles y etiquetas que se pueden llevar, rechazar o devolver.' }
      ] }
    ]);

  const creditos = entry('creditos', 'creditos', 'Créditos del sonido',
    audioCreditIntro,
    [
      { title: `Cortes del sitio (${localCuts.length})`, lines: [
        p('Cuando archive.org tarda, suena primero un tramo de esa misma grabación, guardado en el sitio.'),
        ...localCuts.map((l) => ({
          mark: l.version, text: `«${l.title}», ${l.artist}. ${l.release}, ${l.year}. Tramo ${clock(l.cut.start)}–${clock(l.cut.start + l.cut.seconds)}`,
          after: l.license ? `licencia: ${LICENSE_LABEL[l.license] ?? l.license}` : 'sin licencia declarada', href: l.page
        }))
      ] },
      { title: `Recortes de la entrada histórica (${VOICE_CREDITS.length})`, lines: [
        p('Después de las señales, el Decodificador abre las grabaciones de Débora Arango, Gonzalo Arango y una nota radial sobre Maluma en sus ediciones de procedencia.'),
        ...VOICE_CREDITS.map((v) => ({ mark: v.title, text: v.text, after: `sin licencia declarada · ${v.where}`, href: v.page }))
      ] },
      { title: 'Escuchar y decodificar', lines: [
        { text: 'Cada señal suelta su texto cuando suena el tiempo que pide, con la consola en primer plano. La consola cuenta segundos: no sabe si alguien estaba oyendo. La lectura completa lo muestra todo sin escuchar, y no lo guarda.', href: '/?decodificado=todo' },
        p('Solo cuenta lo que suena dentro de la consola. Lo que se oye en la página original queda por fuera.'),
        ...EMBED_SOURCES.filter((e, i, all) => all.findIndex((x) => x.ref === e.ref) === i).map((e) => ({ mark: e.provider === 'local' ? 'Audio' : providerNames[e.provider], after: e.provider === 'media' && e.rights ? e.rights : undefined, text: `${e.title}, ${e.artist}. ${e.release}${e.year !== '—' ? `, ${e.year}` : ''}`, href: e.page }))
      ] }
    ]);

  // Por familias, con la definición y su uso seguidos; el alcance, solo donde protege; y el pasaje de la fuente
  const glosario = entry('glosario', 'glosario', `Glosario (${SEED_GLOSSARY.length})`,
    'Las palabras de esta consola, por familias. Primero, qué es cada cosa; después, qué es aquí. «Explicar» las dice donde se leen, y man, en la Terminal.',
    glossaryFamilies.flatMap(({ title, entries }) => entries.map((g): TerminalSection => {
      const reception = g.situatedReception ? cleanTags(g.situatedReception) : '';
      return { title: g.term, group: title, lines: [
        p(glossaryText(g)),
        ...(g.limits ? [p(cleanTags(g.limits))] : []),
        ...(g.aliases.length ? [{ mark: 'también', text: g.aliases.join(' · ') }] : []),
        ...(reception ? [{ mark: 'en la fuente', text: reception }] : []),
        ...g.exampleNodeIds.flatMap((id) => { const r = nodeRef(id); return r ? [{ mark: 'pieza', ...r }] : []; }),
        ...claimLines(g.definitionClaimIds ?? [])
      ] };
    })));
  return [estatuto, creditos, glosario];
}
