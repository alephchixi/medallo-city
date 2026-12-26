// Registros repetidos que se unieron a otro. No se publican: su dirección lleva al que queda.
export const RETIRED_SOURCES: { id: string; into: string; title: string; author?: string; year?: number | string }[] = [
 {
  "id": "isc2-rivera2010",
  "into": "ensayos-chixi-cusicanqui",
  "title": "Rivera Cusicanqui, S. (2010). Ch’ixinakax utxiwa: Una reflexión sobre prácticas y discursos descolonizadores. Tinta Limón.",
  "author": "Silvia Rivera Cusicanqui",
  "year": 2010
 },
 {
  "id": "e5-rivera-kipu",
  "into": "rivera-cusicanqui-mundo-chixi",
  "title": "Un mundo ch’ixi es posible: Ensayos desde un presente en crisis",
  "author": "Silvia Rivera Cusicanqui",
  "year": 2018
 },
 {
  "id": "isc2-rivera2018",
  "into": "rivera-cusicanqui-mundo-chixi",
  "title": "Rivera Cusicanqui, S. (2018). Un mundo ch’ixi es posible: Ensayos desde un presente en crisis. Tinta Limón.",
  "author": "Silvia Rivera Cusicanqui",
  "year": 2018
 },
 {
  "id": "h3-f6-011-f006",
  "into": "h3-f6-013-f006",
  "title": "De caminos y autopistas: Historia de la infraestructura vial en Antioquia",
  "author": "Grupo de Historia Empresarial de la Universidad EAFIT",
  "year": 2014
 },
 {
  "id": "isc2-wiki-14176",
  "into": "h3-f6-014-f14176",
  "title": "Acuerdo 38 de 1990",
  "author": "Concejo de Medellín",
  "year": 1990
 },
 {
  "id": "isc2-wiki-14494",
  "into": "h3-f6-014-f14180",
  "title": "Guadalupe I, origen de la cadena Guatron",
  "author": "Empresas Públicas de Medellín",
  "year": 2022
 },
 {
  "id": "isc2-wiki-065",
  "into": "h3-f6-015-f065",
  "title": "La industria musical en Medellín 1940-1960",
  "author": "Juan David Arias Calle",
  "year": 2011
 },
 {
  "id": "u12-alcaldia-electronica-2023",
  "into": "h3-f6-021-f14242",
  "title": "La música electrónica debutó en la Feria de las Flores de Medellín",
  "author": "Jorge Hernán Echeverri",
  "year": 2023
 },
 {
  "id": "isc2-wiki-14254",
  "into": "h3-f6-021-f14254",
  "title": "Announcing This Year’s City of the Year Winner",
  "author": "Citi",
  "year": 2013
 },
 {
  "id": "isc2-gonzalez",
  "into": "guayaquil-gonzalez-2007",
  "title": "González Escobar, L. F. (2007). Medellín, los orígenes y la transición a la modernidad: Crecimiento y modelos urbanos 1775–1932. Universidad Nacional de Colombia.",
  "author": "Luis Fernando González Escobar",
  "year": 2007
 }
];
export const RETIRED_EVENTS: { id: string; into: string; title: string; time: { kind: string; from?: unknown; [key: string]: unknown } }[] = [
 {
  "id": "event-nn5-lira-antioquena-1910",
  "into": "event-u12-lira-ny-1910",
  "title": "La Lira Antioqueña graba en Nueva York",
  "time": {
   "kind": "calendar",
   "from": {
    "value": "1910",
    "precision": "year",
    "qualifier": "exact"
   },
   "to": {
    "value": "1910",
    "precision": "year",
    "qualifier": "exact"
   },
   "endState": "bounded",
   "certainty": "documented",
   "alternatives": []
  }
 },
 {
  "id": "event-nn5-provenza-2022",
  "into": "event-isc2-provenza-edicion",
  "title": "Provenza, de Karol G: edición digital",
  "time": {
   "kind": "calendar",
   "from": {
    "value": "2022-04-22",
    "precision": "day",
    "qualifier": "exact"
   },
   "to": {
    "value": "2022-04-22",
    "precision": "day",
    "qualifier": "exact"
   },
   "endState": "bounded",
   "certainty": "documented",
   "alternatives": []
  }
 }
];
