# Teodor Hristoforov — Portfolio

A personal portfolio built with React. It presents my experience, featured projects
and the technologies I work with.

## Development

```bash
npm install
npm start
```

The app runs at [http://localhost:3000](http://localhost:3000).

## Build & deploy

```bash
npm run build
```

The production build is written to `build/`. The published site lives in `docs/`
and is served from GitHub Pages.

## Adding a project

Projects live in `src/data/projects.json`:

```json
{
  "title": "Project name",
  "desc": "Short summary shown on the card.",
  "longDesc": "Longer explanation revealed by the details toggle.",
  "tech": ["Angular", "Azure Functions"],
  "image": "/my_project.png",
  "badge": "Latest",
  "link": "https://example.com"
}
```

Place the image in `public/` and reference it with a leading slash. The `badge`
and `link` fields are optional; when `link` is present the card shows an
"Open project" action. Cards expect a 16:9 image for the best result.

### Playable projects

Self-contained HTML/JS projects can live in their own folder under `public/`,
for example `public/projects/my-game/` with an `index.html`, `js/` and `img/`.
Use relative paths inside that folder (e.g. `./js/main.js`) so it works under
the `/profile/` base path. Then point the card at it:

```json
{
  "title": "My Game",
  "image": "/my_game.png",
  "link": "/projects/my-game/",
  "playable": true
}
```

With `playable: true`, clicking the card opens the project in an in-page dialog.
Because Create React App copies `public/` verbatim, the game stays outside the
React bundle and is only downloaded when someone plays it.
