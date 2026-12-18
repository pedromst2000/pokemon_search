# Pokémon Search App

A web application that consumes a public Pokémon API to fetch and display data dynamically: search any Pokémon by name or ID and see its types, weight, height, sprite and base stats.

Built to explore client-side data handling, asynchronous requests and responsive UI development.

## Tech stack

- [React 19](https://react.dev) + [TypeScript](https://www.typescriptlang.org)
- [Vite 7](https://vite.dev) (development server and production build)
- [Vitest](https://vitest.dev) + [Testing Library](https://testing-library.com) (UI tests)
- ESLint, Prettier, Stylelint, html-validate, markdownlint and yaml-lint
- GitHub Actions (CI) and [Render](https://render.com) (static hosting, `render.yaml`)

## API

Data comes from [PokéAPI v2](https://pokeapi.co/v2) (no key, no rate limit):

```text
GET https://pokeapi.co/api/v2/pokemon/{name-or-id}
GET https://pokeapi.co/api/v2/pokemon-species/{name-or-id}
```

- `/pokemon` answers `200` with the Pokémon as JSON (`id`, `name`, `height` in decimetres, `weight` in hectograms, `sprites`, `stats`, `types`), or `404` when nothing matches
- Pokémon with several forms have no `/pokemon/{species}` entry (`giratina` is a 404, only `giratina-altered` exists): the app then reads `/pokemon-species/{name}` and loads the form marked `is_default`
- The picture is the official artwork (`sprites.other["official-artwork"]`), or the game sprite when there is none

How the app uses it:

- Searches are trimmed and lowercased (`Mr. Mime` → `mr-mime`, `#25` → `25`). Only `a-z`, `0-9` and `-` are sent: PokéAPI blocks other characters (`'`, `.`, `%`, …) with a `403`
- Following PokéAPI's fair-use policy ("Locally cache resources whenever you request them"), each Pokémon is fetched once and kept in memory, by name and ID. Only the fields the app shows are kept: a full answer is 200–450 KB, mostly the move list
- A new search cancels the one still running

## Getting started

Requires Node.js (version in `.nvmrc`).

```bash
npm install
npm run dev       # http://localhost:5173
```

## Scripts

| Script                   | What it does                                  |
| ------------------------ | --------------------------------------------- |
| `npm run dev`            | Development server with hot reload            |
| `npm run build`          | Type-check (`tsc -b`) and production build    |
| `npm run preview`        | Serve the production build locally            |
| `npm test`               | Run the UI tests once                         |
| `npm run test:watch`     | Run the UI tests on every change              |
| `npm run test:coverage`  | UI tests with a coverage report               |
| `npm run lint:all`       | ESLint, HTML, Markdown, CSS and YAML checks   |
| `npm run lint:fix:all`   | Auto-fix lint issues and format with Prettier |
| `npm run prettier-check` | Check formatting                              |

## Project structure

```text
src/
├── api/pokemon.ts            # API calls and query normalisation
├── components/               # SearchForm, PokemonDisplay, StatsTable, TypeBadge
├── data/typeColors.ts        # Badge colour of each type
├── hooks/usePokemonSearch.ts # Search state (idle, loading, success, error)
├── styles/global.css
├── test/                     # Vitest + Testing Library tests and API fixtures
├── types/pokemon.ts
├── utils/format.ts           # Units and stat lookup
├── App.tsx
└── main.tsx
```
