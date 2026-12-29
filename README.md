# Medallo City Navigator

Una ciudad leída como una computadora, que se abre escuchando. Está en línea en [medallo.city](https://medallo.city/).

Medallo City es Medellín: siete versiones de la ciudad que corren a la vez, con sus piezas, sus conexiones y las fuentes de cada cosa que se afirma. La computadora es ficción. Las grabaciones, las fechas y las fuentes son de la ciudad.

Este repositorio es para descargarlo, bifurcarlo y cambiarlo.

| Carpeta | Qué trae |
|---|---|
| [`plantilla/`](plantilla/README.md) | Una versión mínima, sin nada que instalar aparte de Node, con una ciudad inventada. **Para hacer la de otra ciudad, empieza por aquí.** |
| [`GUIA.md`](GUIA.md) | De lo que suena en un lugar a sus piezas, sus afirmaciones y sus fuentes |
| [`grafo/`](grafo/LEEME.txt) | Los datos de Medallo City en JSON, GraphML y CSV, con su diccionario |
| `src/` | La consola completa |

## Empezar con la plantilla

Hace falta [Node](https://nodejs.org/) 20 o posterior.

```sh
cd plantilla
npm start
```

Abre http://127.0.0.1:4400/. La ciudad está en `plantilla/ciudad.json`: cámbialo, guarda y recarga.

Para abrir Medallo City en la plantilla:

```sh
npm start -- ../grafo/medallo-city.json
```

## Correr la consola completa

Hace falta Node 26.

```sh
npm ci
npm run build
npm run serve
```

Abre http://127.0.0.1:4173/. `npm test` comprueba los datos y las páginas; corre después de `npm run build`. El sitio queda en `dist/` y se puede subir a cualquier alojamiento de archivos.

Hay señales que aquí no suenan. Las que se oyen en YouTube o archive.org funcionan (Bandcamp aparece solo como enlace a la edición, no como reproductor); las que el sitio sirve por su cuenta no vienen, porque son de otras personas o tienen sus propios permisos. En [`DERECHOS.md`](DERECHOS.md) está qué falta y dónde poner lo tuyo.

## Por dónde se entra al código

- `src/data/seed/`: los datos. Piezas, conexiones, afirmaciones, fuentes, acontecimientos y palabras.
- `src/data/lector/`: el relato que abre cada señal.
- `src/domain/`: las reglas. Qué abre qué, qué necesita una afirmación y cómo se nombra cada cosa.
- `src/graph/`: lo que se arma con los datos. El Circuito, el Historial, la Terminal, la Maquinaria y los archivos del grafo.
- `src/client/`: la consola en el navegador, en JavaScript sin otras bibliotecas.
- `src/pages/`: las páginas y los archivos que se publican.

La consola está hecha a la medida de Medellín: la Maquinaria, las siete versiones y muchos nombres viven en el código. Para otra ciudad la plantilla llega antes.

## Licencias

El código va con [AGPL-3.0 o posterior](LICENSE). Los textos y el grafo, con [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.es). Lo que es de otras personas está en [`DERECHOS.md`](DERECHOS.md). Para citar, [`CITATION.cff`](CITATION.cff).

El código se escribió con asistentes de programación basados en modelos de lenguaje. Es un proyecto de [aleph::ch’ixi](https://alephchixi.xyz/).
