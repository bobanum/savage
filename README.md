![SaVaGe Logo](img/savage_logo.svg)

Online SVG Path Simplifier

## Introduction

## Development

This project now uses Vite as bundler.

- Install dependencies: `npm install`
- Start dev server: `npm run dev`
- Build for production: `npm run build`
- Preview production build: `npm run preview`

## Principles
![SaVaGe Logo](img/cycle.svg)

## Actions
- Merge close vertices with given tolerance
- Merge consecutive `H`, `h`, `V` or `v` segments
- Merge consecutive rectilinear `L` or `l` segments with given tolerance
- Merge consecutive curved segments
- ...

- Redresser une ligne presque horizontale ou verticale
- Redresser une jonction presque tanjente.
- 