namespace Trolley {
  export type Track = 'A' | 'B';
  export type Phase = 'lobby' | 'good' | 'bad' | 'choice' | 'result' | 'gameover';

  export interface Player {
    id: number;
    name: string;
    points: number;
  }

  export interface TrackState {
    good: Card[];
    bad: Card | null;
  }

  export interface Game {
    players: Player[];
    /** Position in the players array — rotates in join order. */
    conductorPos: number;
    round: number;
    goal: number;
    phase: Phase;
    teams: { A: number[]; B: number[] };
    goodOptions: Record<number, Card[]>;
    goodPicks: Record<number, string>;
    badPools: { A: Card[]; B: Card[] };
    /** Team A's bad card is laid on track B, and vice versa. */
    badPicks: { A: string | null; B: string | null };
    tracks: { A: TrackState; B: TrackState };
    winnerTrack: Track | null;
    autoTrack: boolean;
    autoPickedIds: number[];
    roundWinners: number[];
    decks: { good: Card[]; bad: Card[] };
    discards: { good: Card[]; bad: Card[] };
  }

  export const GOAL = 6;

  export function shuffle<T>(items: T[]): T[] {
    const copy = [...items];

    for (let index = copy.length - 1; index > 0; index -= 1) {
      const swapWith = Math.floor(Math.random() * (index + 1));
      const current = copy[index];
      copy[index] = copy[swapWith];
      copy[swapWith] = current;
    }

    return copy;
  }

  function cloneCard(card: Card): Card {
    return { ...card };
  }

  function drawCard(game: Game, kind: CardKind): Card {
    const deck = kind === 'good' ? game.decks.good : game.decks.bad;
    const discard = kind === 'good' ? game.discards.good : game.discards.bad;

    if (deck.length === 0) {
      deck.push(...shuffle(discard));
      discard.length = 0;
    }

    if (deck.length === 0) {
      // Absolute fallback so a very long game can never stall.
      const fullCatalog = cardsFor(ALL_EXPANSION_IDS);
      const source = kind === 'good' ? fullCatalog.good : fullCatalog.bad;
      deck.push(...shuffle(source).map(cloneCard));
    }

    return deck.pop() as Card;
  }

  function drawCards(game: Game, kind: CardKind, count: number): Card[] {
    const out: Card[] = [];

    for (let index = 0; index < count; index += 1) {
      out.push(drawCard(game, kind));
    }

    return out;
  }

  export function createGame(names: string[], goal = GOAL, expansionIds: string[] = ALL_EXPANSION_IDS): Game {
    if (names.length < 3) {
      throw new Error('Trolley Problem needs at least three players.');
    }

    if (names.length > 10) {
      throw new Error('Trolley Problem supports up to ten players.');
    }

    const catalog = cardsFor(expansionIds.filter((id) => ALL_EXPANSION_IDS.includes(id)));

    if (catalog.good.length === 0 || catalog.bad.length === 0) {
      throw new Error('Trolley Problem needs at least one expansion pack switched on.');
    }

    const game: Game = {
      players: names.map((name, id) => ({ id, name, points: 0 })),
      conductorPos: Math.floor(Math.random() * names.length),
      round: 0,
      goal,
      phase: 'lobby',
      teams: { A: [], B: [] },
      goodOptions: {},
      goodPicks: {},
      badPools: { A: [], B: [] },
      badPicks: { A: null, B: null },
      tracks: { A: { good: [], bad: null }, B: { good: [], bad: null } },
      winnerTrack: null,
      autoTrack: false,
      autoPickedIds: [],
      roundWinners: [],
      decks: {
        good: shuffle(catalog.good.map(cloneCard)),
        bad: shuffle(catalog.bad.map(cloneCard))
      },
      discards: { good: [], bad: [] }
    };

    startRound(game);
    return game;
  }

  function startRound(game: Game): void {
    game.round += 1;
    const conductor = game.players[game.conductorPos];
    const others = shuffle(
      game.players.filter((player) => player.id !== conductor.id).map((player) => player.id)
    );
    const half = Math.ceil(others.length / 2);
    let teamA = others.slice(0, half);
    let teamB = others.slice(half);

    // The extra player (odd count) lands on a random team.
    if (Math.random() < 0.5) {
      const swap = teamA;
      teamA = teamB;
      teamB = swap;
    }

    game.teams = { A: teamA, B: teamB };
    game.goodOptions = {};
    game.goodPicks = {};
    game.badPools = { A: [], B: [] };
    game.badPicks = { A: null, B: null };
    game.tracks = { A: { good: [], bad: null }, B: { good: [], bad: null } };
    game.winnerTrack = null;
    game.autoTrack = false;
    game.autoPickedIds = [];
    game.roundWinners = [];

    for (const playerId of teamA.concat(teamB)) {
      game.goodOptions[playerId] = drawCards(game, 'good', 3);
    }

    game.phase = 'good';
  }

  export function conductorId(game: Game): number {
    return game.players[game.conductorPos].id;
  }

  export function teamOf(game: Game, playerId: number): Track | null {
    if (game.teams.A.includes(playerId)) {
      return 'A';
    }

    if (game.teams.B.includes(playerId)) {
      return 'B';
    }

    return null;
  }

  function teamMembers(game: Game): number[] {
    return game.teams.A.concat(game.teams.B);
  }

  /** Each non-Conductor secretly picks one Good Card from their three options. */
  export function pickGood(game: Game, playerId: number, cardId: unknown): boolean {
    if (game.phase !== 'good' || typeof cardId !== 'string') {
      return false;
    }

    if (conductorId(game) === playerId || game.goodPicks[playerId]) {
      return false;
    }

    const options = game.goodOptions[playerId];
    const card = options ? options.find((candidate) => candidate.id === cardId) : undefined;

    if (!card) {
      return false;
    }

    game.goodPicks[playerId] = cardId;

    if (teamMembers(game).every((member) => game.goodPicks[member])) {
      resolveGood(game);
    }

    return true;
  }

  /** Good cards are revealed on their own team's track; bad pools are dealt. */
  function resolveGood(game: Game): void {

    for (const track of ['A', 'B'] as Track[]) {
      game.tracks[track].good = game.teams[track]
        .map((playerId) => {
          const pickedId = game.goodPicks[playerId];
          const options = game.goodOptions[playerId] || [];
          const card = pickedId
            ? options.find((candidate) => candidate.id === pickedId)
            : options[0];
          return card ? cloneCard(card) : null;
        })
        .filter((card): card is Card => Boolean(card));
    }

    game.badPools = { A: drawCards(game, 'bad', 5), B: drawCards(game, 'bad', 5) };
    game.phase = 'bad';
  }

  /** Team phase: everyone sees the same 5 bad cards; the first tap locks it in. */
  export function pickBad(game: Game, playerId: number, cardId: unknown): boolean {
    if (game.phase !== 'bad' || typeof cardId !== 'string') {
      return false;
    }

    const team = teamOf(game, playerId);

    if (!team || game.badPicks[team] !== null) {
      return false;
    }

    const card = game.badPools[team].find((candidate) => candidate.id === cardId);

    if (!card) {
      return false;
    }

    game.badPicks[team] = cardId;

    if (game.badPicks.A !== null && game.badPicks.B !== null) {
      resolveBad(game);
    }

    return true;
  }

  /** Each team's bad card is laid on the OPPOSING team's track. */
  function resolveBad(game: Game): void {

    for (const team of ['A', 'B'] as Track[]) {
      const enemy: Track = team === 'A' ? 'B' : 'A';
      const pickedId = game.badPicks[team];
      const card = pickedId
        ? game.badPools[team].find((candidate) => candidate.id === pickedId)
        : game.badPools[team][0];

      game.tracks[enemy].bad = card ? cloneCard(card) : null;
    }

    game.phase = 'choice';
  }

  /** The Conductor — and only the Conductor — picks the track. */
  export function chooseTrack(game: Game, playerId: number, track: unknown): boolean {
    if (game.phase !== 'choice') {
      return false;
    }

    if (conductorId(game) !== playerId || (track !== 'A' && track !== 'B')) {
      return false;
    }

    resolveChoice(game, track, false);
    return true;
  }

  function resolveChoice(game: Game, track: Track, auto: boolean): void {
    game.winnerTrack = track;
    game.autoTrack = auto;

    const winners = game.teams[track];

    for (const playerId of winners) {
      const player = game.players.find((candidate) => candidate.id === playerId);

      if (player) {
        player.points += 1;
      }
    }

    game.roundWinners = winners;

    // Recycle every card used this round.
    for (const team of ['A', 'B'] as Track[]) {
      game.discards.good.push(...game.tracks[team].good);

      if (game.tracks[team].bad) {
        game.discards.bad.push(game.tracks[team].bad as Card);
      }

      game.discards.bad.push(...game.badPools[team]);

      for (const playerId of game.teams[team]) {
        const options = game.goodOptions[playerId] || [];
        game.discards.good.push(...options.filter((card) => game.goodPicks[playerId] !== card.id));
      }
    }

    game.phase = game.players.some((player) => player.points >= game.goal)
      ? 'gameover'
      : 'result';
  }

  /** Conductor passes to the next player in join order. */
  export function nextRound(game: Game): boolean {
    if (game.phase !== 'result') {
      return false;
    }

    game.conductorPos = (game.conductorPos + 1) % game.players.length;
    startRound(game);
    return true;
  }

  /** Fresh scores, fresh decks, random first Conductor — same crew. */
  export function playAgain(game: Game): boolean {
    if (game.phase !== 'gameover') {
      return false;
    }


    for (const player of game.players) {
      player.points = 0;
    }

    const freshCatalog = cardsFor(ALL_EXPANSION_IDS);
    game.decks = {
      good: shuffle(freshCatalog.good.map(cloneCard)),
      bad: shuffle(freshCatalog.bad.map(cloneCard))
    };
    game.discards = { good: [], bad: [] };
    game.round = 0;
    game.conductorPos = Math.floor(Math.random() * game.players.length);
    startRound(game);
    return true;
  }

  /* Player views ------------------------------------------------------------ */

  export interface ViewPlayer {
    id: number;
    name: string;
    points: number;
    online: boolean;
  }

  export interface ViewTrack {
    good: Card[];
    bad: Card | null;
    badRevealed: boolean;
  }

  export interface PlayerView {
    revision: number;
    phase: Phase;
    round: number;
    goal: number;
    players: ViewPlayer[];
    you: { id: number; name: string };
    conductorId: number;
    teams: { A: Array<{ id: number; name: string }>; B: Array<{ id: number; name: string }> };
    role: 'conductor' | Track;
    options: Card[];
    pickedGoodId: string | null;
    autoPicked: boolean;
    badPool: Card[];
    teamBadPickId: string | null;
    otherTeamLocked: boolean;
    tracks: { A: ViewTrack; B: ViewTrack };
    winnerTrack: Track | null;
    autoTrack: boolean;
    autoPickedIds: number[];
    roundWinners: number[];
    gameWinners: number[];
    gameOver: boolean;
  }

  export function buildPlayerView(
    game: Game,
    playerId: number,
    revision: number,
    isOnline: (id: number) => boolean
  ): PlayerView {
    const you = game.players.find((player) => player.id === playerId);

    if (!you) {
      throw new Error('Unknown player.');
    }

    const role: 'conductor' | Track =
      conductorId(game) === playerId ? 'conductor' : (teamOf(game, playerId) as Track);
    const revealGood = game.phase !== 'good';
    const revealBad = game.phase === 'choice' || game.phase === 'result' || game.phase === 'gameover';
    const myTeam = role === 'conductor' ? null : (role as Track);

    const teamView = (track: Track) =>
      game.teams[track].map((id) => {
        const player = game.players.find((candidate) => candidate.id === id);
        return { id, name: player ? player.name : '?' };
      });

    const trackView = (track: Track) => ({
      good: revealGood ? game.tracks[track].good.map(cloneCard) : [],
      bad: revealBad && game.tracks[track].bad ? cloneCard(game.tracks[track].bad as Card) : null,
      badRevealed: revealBad
    });

    return {
      revision,
      phase: game.phase,
      round: game.round,
      goal: game.goal,
      players: game.players.map((player) => ({
        id: player.id,
        name: player.name,
        points: player.points,
        online: isOnline(player.id)
      })),
      you: { id: you.id, name: you.name },
      conductorId: conductorId(game),
      teams: { A: teamView('A'), B: teamView('B') },
      role,
      options:
        game.phase === 'good' && role !== 'conductor' && !game.goodPicks[playerId]
          ? (game.goodOptions[playerId] || []).map(cloneCard)
          : [],
      pickedGoodId: game.goodPicks[playerId] || null,
      autoPicked: game.autoPickedIds.includes(playerId),
      badPool:
        game.phase === 'bad' && myTeam ? game.badPools[myTeam].map(cloneCard) : [],
      teamBadPickId: myTeam ? game.badPicks[myTeam] : null,
      otherTeamLocked: myTeam
        ? game.badPicks[myTeam === 'A' ? 'B' : 'A'] !== null
        : false,
      tracks: { A: trackView('A'), B: trackView('B') },
      winnerTrack: game.winnerTrack,
      autoTrack: game.autoTrack,
      autoPickedIds: [...game.autoPickedIds],
      roundWinners: [...game.roundWinners],
      gameWinners: game.players.filter((player) => player.points >= game.goal).map((player) => player.id),
      gameOver: game.phase === 'gameover'
    };
  }
}
