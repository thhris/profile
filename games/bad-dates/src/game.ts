namespace BadDates {
  export type Phase = 'build' | 'sabotage' | 'judge' | 'result';

  export interface Player {
    id: number;
    name: string;
    points: number;
    hand: {
      charms: Card[];
      disasters: Card[];
    };
  }

  export interface DateEntry {
    playerId: number;
    charms: PlayedCard[];
    disaster: PlayedCard | null;
  }

  export interface RoundResult {
    winnerId: number;
    disaster: PlayedCard | null;
  }

  export interface Game {
    players: Player[];
    judge: number;
    round: number;
    goal: number;
    phase: Phase;
    dates: Record<number, DateEntry>;
    buildOrder: number[];
    sabotageOrder: number[];
    cursor: number;
    /** Online rooms let every player pick simultaneously; pass-and-play advances in turn order. */
    simultaneous: boolean;
    handoff: boolean;
    result: RoundResult | null;
    gameOver: boolean;
    decks: {
      charms: Card[];
      disasters: Card[];
    };
    discards: {
      charms: Card[];
      disasters: Card[];
    };
    catalog: {
      charms: Card[];
      disasters: Card[];
    };
    drawSerial: number;
  }

  function cloneCards(cards: Card[]): Card[] {
    return cards.map((card) => ({ ...card }));
  }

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

  export function countBlanks(text: string): number {
    return (text.match(/_{3,}/g) || []).length;
  }

  export function nonJudgeOrder(game: Game): number[] {
    const order: number[] = [];

    for (let offset = 1; offset < game.players.length; offset += 1) {
      order.push((game.judge + offset) % game.players.length);
    }

    return order;
  }

  export function leftNeighbour(game: Game, playerId: number): number {
    const order = game.sabotageOrder;
    const position = order.indexOf(playerId);

    if (position === -1) {
      return order[0];
    }

    return order[(position + 1) % order.length];
  }

  function drawCard(game: Game, kind: DeckKind): Card {
    const deck = kind === 'charm' ? game.decks.charms : game.decks.disasters;
    const discard = kind === 'charm' ? game.discards.charms : game.discards.disasters;

    if (deck.length === 0) {
      deck.push(...shuffle(discard));
      discard.length = 0;

      if (deck.length === 0) {
        const catalog = kind === 'charm' ? game.catalog.charms : game.catalog.disasters;

        // Small expansions can run dry while cards are still in players' hands.
        // Give recycled copies unique ids so selections never collide.
        deck.push(
          ...shuffle(cloneCards(catalog)).map((card) => {
            game.drawSerial += 1;
            return { ...card, id: `${card.id}~${game.drawSerial}` };
          })
        );
      }
    }

    return deck.pop() as Card;
  }

  function drawToFull(game: Game, playerId: number): void {
    const player = game.players[playerId];

    while (player.hand.charms.length < 5) {
      player.hand.charms.push(drawCard(game, 'charm'));
    }

    while (player.hand.disasters.length < 3) {
      player.hand.disasters.push(drawCard(game, 'disaster'));
    }
  }

  function prepareRound(game: Game): void {
    game.phase = 'build';
    game.dates = {};
    game.buildOrder = nonJudgeOrder(game);
    game.sabotageOrder = [...game.buildOrder];
    game.cursor = 0;
    game.handoff = true;
    game.result = null;

    game.buildOrder.forEach((playerId) => drawToFull(game, playerId));
  }

  export function createGame(
    names: string[],
    goal = 7,
    expansionIds: string[] = ALL_EXPANSION_IDS,
    simultaneous = false
  ): Game {
    if (names.length < 3) {
      throw new Error('Bad Dates needs at least three players.');
    }

    if (names.length > 8) {
      throw new Error('Bad Dates supports up to eight players.');
    }

    const selection = cardsFor(
      expansionIds.filter((id) => ALL_EXPANSION_IDS.includes(id))
    );

    if (selection.charms.length === 0 || selection.disasters.length === 0) {
      throw new Error('Bad Dates needs at least one Charms expansion and one Red Flags expansion.');
    }

    const game: Game = {
      players: names.map((name, id) => ({
        id,
        name,
        points: 0,
        hand: { charms: [], disasters: [] }
      })),
      judge: Math.floor(Math.random() * names.length),
      round: 1,
      goal,
      phase: 'build',
      dates: {},
      buildOrder: [],
      sabotageOrder: [],
      cursor: 0,
      simultaneous,
      handoff: true,
      result: null,
      gameOver: false,
      decks: {
        charms: shuffle(cloneCards(selection.charms)),
        disasters: shuffle(cloneCards(selection.disasters))
      },
      discards: {
        charms: [],
        disasters: []
      },
      catalog: {
        charms: cloneCards(selection.charms),
        disasters: cloneCards(selection.disasters)
      },
      drawSerial: 0
    };

    prepareRound(game);
    return game;
  }

  export function currentActor(game: Game): number {
    if (game.phase === 'judge') {
      return game.judge;
    }

    if (game.phase === 'result' && game.result) {
      return game.result.winnerId;
    }

    return game.phase === 'sabotage'
      ? game.sabotageOrder[game.cursor]
      : game.buildOrder[game.cursor];
  }

  /** Whether this player still has an action to take in the current phase. */
  export function canAct(game: Game, playerId: number): boolean {
    if (game.phase === 'build') {
      return game.buildOrder.includes(playerId) && !game.dates[playerId];
    }

    if (game.phase === 'sabotage') {
      if (!game.sabotageOrder.includes(playerId)) {
        return false;
      }

      const targetDate = game.dates[leftNeighbour(game, playerId)];
      return Boolean(targetDate && !targetDate.disaster);
    }

    if (game.phase === 'judge') {
      return playerId === game.judge;
    }

    return false;
  }

  export function revealHand(game: Game): void {
    game.handoff = false;
  }

  function removeCards(hand: Card[], cards: PlayedCard[]): void {
    const ids = new Set(cards.map((played) => played.card.id));
    const remaining = hand.filter((card) => !ids.has(card.id));

    hand.splice(0, hand.length, ...remaining);
  }

  function allBuildsLocked(game: Game): boolean {
    return game.buildOrder.every((playerId) => Boolean(game.dates[playerId]));
  }

  function allFlagsDelivered(game: Game): boolean {
    return game.sabotageOrder.every((playerId) => {
      const targetDate = game.dates[leftNeighbour(game, playerId)];
      return Boolean(targetDate && targetDate.disaster);
    });
  }

  export function submitBuild(game: Game, playerId: number, cards: PlayedCard[]): void {
    if (game.phase !== 'build' || cards.length !== 2) {
      return;
    }

    if (!game.buildOrder.includes(playerId) || game.dates[playerId]) {
      return;
    }

    if (!game.simultaneous && currentActor(game) !== playerId) {
      return;
    }

    const player = game.players[playerId];
    removeCards(player.hand.charms, cards);

    game.dates[playerId] = {
      playerId,
      charms: cards.map((played) => ({
        card: { ...played.card },
        fills: [...played.fills]
      })),
      disaster: null
    };

    if (game.simultaneous) {
      // Online: wait until everyone has locked in their date, then move on.
      if (allBuildsLocked(game)) {
        game.phase = 'sabotage';
        game.cursor = 0;
        game.handoff = true;
      }
      return;
    }

    if (game.cursor + 1 < game.buildOrder.length) {
      game.cursor += 1;
      game.handoff = true;
      return;
    }

    game.phase = 'sabotage';
    game.cursor = 0;
    game.handoff = true;
  }

  export function submitSabotage(game: Game, playerId: number, card: PlayedCard): void {
    if (game.phase !== 'sabotage' || !game.sabotageOrder.includes(playerId)) {
      return;
    }

    if (!game.simultaneous && currentActor(game) !== playerId) {
      return;
    }

    const targetId = leftNeighbour(game, playerId);
    const targetDate = game.dates[targetId];

    if (!targetDate || targetDate.disaster) {
      return;
    }

    removeCards(game.players[playerId].hand.disasters, [card]);
    targetDate.disaster = {
      card: { ...card.card },
      fills: [...card.fills]
    };

    if (game.simultaneous) {
      // Online: every player sends one flag at their own pace.
      if (allFlagsDelivered(game)) {
        game.phase = 'judge';
        game.cursor = 0;
        game.handoff = true;
      }
      return;
    }

    if (game.cursor + 1 < game.sabotageOrder.length) {
      game.cursor += 1;
      game.handoff = true;
      return;
    }

    game.phase = 'judge';
    game.cursor = 0;
    game.handoff = true;
  }

  export function pickWinner(game: Game, playerId: number): void {
    if (game.phase !== 'judge') {
      return;
    }

    const date = game.dates[playerId];

    if (!date) {
      return;
    }

    game.players[playerId].points += 1;
    game.result = {
      winnerId: playerId,
      disaster: date.disaster
        ? { card: { ...date.disaster.card }, fills: [...date.disaster.fills] }
        : null
    };
    game.gameOver = game.players.some((player) => player.points >= game.goal);
    game.phase = 'result';
  }

  function discardDates(game: Game): void {
    Object.keys(game.dates).forEach((key) => {
      const date = game.dates[Number(key)];

      date.charms.forEach((played) => game.discards.charms.push(played.card));

      if (date.disaster) {
        game.discards.disasters.push(date.disaster.card);
      }
    });
  }

  export function startNextRound(game: Game): void {
    if (game.phase !== 'result' || game.gameOver) {
      return;
    }

    discardDates(game);
    game.judge = (game.judge + 1) % game.players.length;
    game.round += 1;
    prepareRound(game);
  }
}
