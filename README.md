![SaVaGe Logo](img/savage_logo.svg)

Online SVG Path Simplifier

## Introduction

## Development

This project now uses Vite as bundler.

- Install dependencies: `npm install`
- Start dev server: `npm run dev`
- Build for production: `npm run build`
- Preview production build: `npm run preview`

## SVG deconstruction

The project now includes:

- `svgson` to parse SVG markup into an AST
- `svg-pathdata` to deconstruct `path d` commands

Example:

```js
const svg = `<svg><path d="M10 10 Q 20 30 40 10"/></svg>`;
const result = await App.deconstructSvg(svg);

console.log(result.ast); // SVG AST
console.log(result.paths); // Array of paths with parsed commands
```

## Principles
![SaVaGe Logo](img/cycle.svg)

## Actions

- Merge close vertices with given tolerance
- Merge consecutive `H`, `h`, `V` or `v` segments
- Merge consecutive rectilinear `L` or `l` segments with given tolerance
- Merge consecutive curved segments
- ...

- Redresser une ligne presque horizontale ou verticale
- Redresser une jonction presque tangente.
- Convertir en coin quand les poignees de touchent presque
- Détacher les formes imbriquées.
- Détecter les formes primitives : ronds ellipses rectangles...
- Suppression d'une poignée trop courte pour être significative
- Transformation d'une courbe très plate en droite.
- Transformation d'une série de lignes très courtes en courbes.

### Compound
- Décomposer des formes compound en formes distinctes et détecter les formes incluses totalement dans une autre.

### Groupes
- Détecter les formes presque identiques à d'autres formes.

Emoji for "Tolerance" : 


## À faire

- Interface
  - Upload ou collage de code
  - Options
  - Tolérance
  - 