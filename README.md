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

### Bad Dates card game

A standalone card game in `public/projects/bad-dates/`, linked from the Games
menu in the navbar. Its source lives in
`games/bad-dates/src/` and is compiled into
`public/projects/bad-dates/game.js`:

```bash
npm run build:game
```

`npm start` and `npm run build` run that compile step automatically. The game is
a dating card game for 3–8 players. The first player to 7 points wins by
default; the setup screen accepts an optional custom goal.

There are three ways to play: **host a room** (the big screen shows a room code
and QR — everyone joins from their phone via peer-to-peer WebRTC and plays their
hand there, while the TV shows the table), **join with a code**, or classic
**pass & play** on a single device. The room mode needs no server: the host's
browser acts as the hub using PeerJS's free signaling service.

The setup screen has a switch for every pack: Base Deck, Mixed Bag, Geek Pack,
Geekier Pack, Convention Pack, Storybook Pack, Holiday Pack, Steamy Pack, Dark
Secrets, Darker Secrets, and the Crowdfunded Pack. The deck is built from
whichever switches are on, and the selection is remembered in `localStorage`.

### Train of Consequences — The Party Game

A second standalone game (the trolley problem) in `public/projects/trolley-problem/`, built on the
same structure (source in `games/trolley/src/`, compiled to
`public/projects/trolley-problem/game.js` by `npm run build:game`).

One shared screen shows the trolley and two tracks; 3–10 players join from their
phones with a 4-letter room code or QR. Each round a rotating Conductor faces
two randomly drawn teams: everyone secretly plays a Good Card on their own
track, each team agrees on one Bad Card for the opposing track (first tap wins),
and the Conductor picks which track the trolley takes — everyone on that team
scores a point. Phase timers auto-pick for anyone AFK, and the first player to
6 points wins (shared victory for ties).
