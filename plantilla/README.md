# Plantilla

Una ciudad como un grafo que se abre escuchando. Arranca con Puerto Ninguno, que no existe, para que se vea cómo se arma antes de poner la tuya.

## Arrancar

Hace falta [Node](https://nodejs.org/) 20 o posterior. No hay nada más que instalar.

```sh
npm start
```

Abre http://127.0.0.1:4400/. Toca **Escuchar** en una señal: a los seis segundos abre sus piezas. **Leer todo** las muestra sin oír.

## Poner tu ciudad

1. Abre `ciudad.json` en un editor de texto. Trae ocho listas: versiones, señales, piezas, conexiones, afirmaciones, fuentes, acontecimientos y glosario.
2. Cambia `titulo`, `lugar` y `autoria`. Borra la línea `ejemplo` cuando ya no quede nada inventado.
3. Cambia una señal, después la pieza que abre, y recarga. Es más fácil de a poco que todo de una vez.
4. Comprueba:

```sh
npm run validar
```

Si falta algo, dice qué y dónde: una conexión que lleva a una pieza que no está, un hecho sin su pasaje, una señal que no hay cómo oír.

### Una señal

Suena de una de tres maneras:

- `"archivo": "mercado.mp3"`: un sonido tuyo, dentro de `sonido/`. Lleva `autoria`.
- `"tono": [{ "hz": 220, "s": 0.5 }]`: un sonido que hace la página, con la altura en hercios y la duración en segundos.
- `"pagina": "https://…"`: un enlace a donde se oye. Quien escucha dice «Ya la escuché».

`segundos` es cuánto tiene que sonar.

### Una pieza

```json
{
  "id": "p-mercado",
  "titulo": "El mercado",
  "versiones": ["v-muelle"],
  "resumen": "Qué se oye ahí y qué hace en la ciudad.",
  "estatuto": "lectura",
  "abre_con": [{ "senales": ["s-sirena", "s-grua"], "cuantas": 1 }],
  "afirmaciones": [],
  "fuentes": []
}
```

`abre_con` son reglas y basta que se cumpla una. Esta pide una de las dos señales. Una pieza sin reglas está abierta desde el principio.

`estatuto` dice qué clase de cosa es:

| Estatuto | Qué quiere decir |
|---|---|
| `lectura` | Lo que se oye al juntar varias cosas. No es un hecho |
| `documentada` | Una fuente con su pasaje la sostiene entera |
| `arquitectura` | Ordena el modelo y no afirma nada de la ciudad |
| `pregunta` | Las fuentes reunidas no la responden |
| `en-disputa` | Las fuentes no coinciden |

### Una afirmación

Un hecho necesita su pasaje, con la página o el minuto. Sin eso, `validar` no lo deja pasar.

```json
{
  "id": "a-turnos",
  "texto": "El cuaderno anota tres turnos por noche.",
  "clase": "hecho",
  "estatuto": "apoyada",
  "apoyos": [{ "fuente": "f-cuaderno", "localizador": "p. 4", "sentido": "sostiene" }]
}
```

Cada versión necesita también una pieza con su mismo `id`. Los demás campos están en [el diccionario](../grafo/diccionario.csv).

## Publicar

```sh
npm run construir
```

Deja en `salida/` un sitio de archivos, para subirlo a cualquier alojamiento. Trae `lectura.html`, con la ciudad entera en texto, para quien no pueda oír o no use JavaScript.

## Cambiar cómo se ve

`web/estilo.css` tiene los colores arriba. `web/app.js` son las cuatro vistas y `web/grafo.js`, las reglas. `npm test` avisa si algo se rompió.

La plantilla abre cualquier archivo en el formato `grafo-de-ciudad/1`:

```sh
npm start -- ../grafo/medallo-city.json
```
