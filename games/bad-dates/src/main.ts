namespace BadDates {
  type Mode = 'home' | 'local' | 'host' | 'join';

  interface RosterEntry {
    connId: string;
    name: string;
    playerId: number;
    online: boolean;
  }

  interface PublicPlayer {
    id: number;
    name: string;
    points: number;
    online: boolean;
  }

  interface DateSummary {
    playerId: number;
    name: string;
    charms: PlayedCard[];
    disaster: PlayedCard | null;
  }

  interface StepStatus {
    playerId: number;
    name: string;
    done: boolean;
    targetName: string | null;
  }

  /** Everything one phone needs to render its slice of the game. */
  interface PlayerView {
    revision: number;
    phase: Phase | 'lobby';
    round: number;
    goal: number;
    players: PublicPlayer[];
    judgeId: number;
    you: { id: number; name: string; isJudge: boolean };
    yourTurn: boolean;
    hand: { charms: Card[]; disasters: Card[] };
    status: StepStatus[];
    dates: DateSummary[];
    target: { id: number; name: string; charms: PlayedCard[] } | null;
    winner: { playerId: number; name: string; disaster: PlayedCard | null } | null;
    gameOver: boolean;
  }

  interface AppState {
    mode: Mode;
    game: Game | null;
    setupCount: number;
    names: string[];
    goalInput: string;
    expansions: string[];
    selection: string[];
    fills: Record<string, string[]>;
    notice: string;
    // Host (TV)
    host: HostNet | null;
    hostCode: string;
    hostReady: boolean;
    roster: RosterEntry[];
    revision: number;
    // Player (phone)
    client: ClientNet | null;
    joinCode: string;
    joinName: string;
    connecting: boolean;
    myId: number | null;
    view: PlayerView | null;
    viewKey: string;
    netError: string;
  }

  const DEFAULT_NAMES = [
    'Player 1',
    'Player 2',
    'Player 3',
    'Player 4',
    'Player 5',
    'Player 6',
    'Player 7',
    'Player 8'
  ];
  const DEFAULT_GOAL = 7;
  const EXPANSION_STORAGE_KEY = 'bad-dates-expansions';

  function readSavedExpansions(): string[] {
    try {
      const saved = window.localStorage.getItem(EXPANSION_STORAGE_KEY);

      if (saved) {
        const parsed: unknown = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          const enabled = new Set(
            parsed.filter((id): id is string => typeof id === 'string')
          );
          const valid = ALL_EXPANSION_IDS.filter((id) => enabled.has(id));

          if (valid.length > 0 || parsed.length === 0) {
            return valid;
          }
        }
      }
    } catch {
      // Private browsing and file:// pages can block storage.
    }

    return [...ALL_EXPANSION_IDS];
  }

  function saveExpansions(ids: string[]): void {
    try {
      window.localStorage.setItem(EXPANSION_STORAGE_KEY, JSON.stringify(ids));
    } catch {
      // Preferences are a convenience; the game still works without them.
    }
  }

  const state: AppState = {
    mode: 'home',
    game: null,
    setupCount: 4,
    names: DEFAULT_NAMES.map(() => ''),
    goalInput: '',
    expansions: readSavedExpansions(),
    selection: [],
    fills: {},
    notice: '',
    host: null,
    hostCode: '',
    hostReady: false,
    roster: [],
    revision: 0,
    client: null,
    joinCode: '',
    joinName: '',
    connecting: false,
    myId: null,
    view: null,
    viewKey: '',
    netError: ''
  };

  // A "join" query parameter (e.g. from a scanned QR code) jumps straight in.
  // Session storage lets a refreshed tab pick up where it was: phones auto-rejoin
  // their room, and the TV reopens the room with the game exactly as it was.
  const HOST_SESSION_KEY = 'bad-dates-host';
  const PHONE_SESSION_KEY = 'bad-dates-phone';
  const initialJoin = new URLSearchParams(window.location.search).get('join');
  let autoRejoin = false;
  let resumeHost: {
    code: string;
    revision: number;
    roster: Array<{ name: string; playerId: number }>;
    game: unknown;
  } | null = null;

  function readSession<T>(key: string): T | null {
    try {
      const raw = window.sessionStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  }

  function writeSession(key: string, value: unknown): void {
    try {
      window.sessionStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage can be unavailable; the game still works without persistence.
    }
  }

  function clearSessions(): void {
    try {
      window.sessionStorage.removeItem(HOST_SESSION_KEY);
      window.sessionStorage.removeItem(PHONE_SESSION_KEY);
    } catch {
      // Ignore.
    }
  }

  const savedHostSession = readSession<{
    code: string;
    revision: number;
    roster: Array<{ name: string; playerId: number }>;
    game: unknown;
  }>(HOST_SESSION_KEY);
  const savedPhoneSession = readSession<{ code: string; name: string }>(PHONE_SESSION_KEY);

  if (savedHostSession && typeof savedHostSession.code === 'string') {
    resumeHost = savedHostSession;
  } else if (initialJoin) {
    state.mode = 'join';
    state.joinCode = sanitizeCode(initialJoin);
  } else if (
    savedPhoneSession &&
    typeof savedPhoneSession.code === 'string' &&
    typeof savedPhoneSession.name === 'string'
  ) {
    state.mode = 'join';
    state.joinCode = sanitizeCode(savedPhoneSession.code);
    state.joinName = savedPhoneSession.name;
    autoRejoin = true;
  }

  const screen = document.getElementById('screen');

  function sanitizeCode(value: string): string {
    return value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
  }

  function targetGoal(): number {
    const value = Number(state.goalInput);

    if (!Number.isFinite(value) || value < 1) {
      return DEFAULT_GOAL;
    }

    return Math.min(Math.floor(value), 99);
  }

  function escapeHtml(value: string): string {
    return value.replace(/[&<>"']/g, (character) => {
      switch (character) {
        case '&':
          return '&amp;';
        case '<':
          return '&lt;';
        case '>':
          return '&gt;';
        case '"':
          return '&quot;';
        default:
          return '&#39;';
      }
    });
  }

  function formatCardText(card: Card, fills: string[]): string {
    let index = 0;
    const escaped = escapeHtml(card.text);

    return escaped.replace(/_{3,}/g, () => {
      const fill = (fills[index] || '').trim();
      index += 1;
      return fill
        ? `<span class="inline-fill">${escapeHtml(fill)}</span>`
        : '<span class="blank">______</span>';
    });
  }

  function fillsFor(card: Card): string[] {
    return state.fills[card.id] || [];
  }

  function clearTurnState(): void {
    state.selection = [];
    state.fills = {};
    state.notice = '';
  }

  function focusHeading(): void {
    const heading = document.querySelector<HTMLElement>('.phase-heading');

    if (heading) {
      heading.focus();
    }
  }

  function focusCard(cardId: string): void {
    const buttons = Array.from(document.querySelectorAll<HTMLElement>('[data-action="select-card"]'));
    const button = buttons.find((candidate) => candidate.dataset.cardId === cardId);

    if (button) {
      button.focus();
    }
  }

  function focusExpansion(expansionId: string): void {
    const button = document.querySelector<HTMLElement>(
      `[data-action="toggle-expansion"][data-expansion="${expansionId}"]`
    );

    if (button) {
      button.focus();
    }
  }

  /** Keeps the join button's disabled state in sync without re-rendering (which
   * would steal focus while typing). Called from both join input handlers. */
  function refreshJoinButton(): void {
    const button = screen?.querySelector<HTMLButtonElement>('[data-action="join-connect"]');

    if (button) {
      button.disabled = !(state.joinCode && state.joinName.trim());
    }
  }

  function cloneHand(hand: { charms: Card[]; disasters: Card[] }): { charms: Card[]; disasters: Card[] } {
    return {
      charms: hand.charms.map((card) => ({ ...card })),
      disasters: hand.disasters.map((card) => ({ ...card }))
    };
  }

  function joinUrl(): string {
    return `${window.location.origin}${window.location.pathname}`;
  }

  function shortUrl(url: string): string {
    return url.replace(/^https?:\/\//, '');
  }

  function qrSvg(text: string): string {
    try {
      const factory = (window as any).qrcode;

      if (typeof factory !== 'function') {
        return '';
      }

      const qr = factory(0, 'M');
      qr.addData(text);
      qr.make();
      return qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
    } catch {
      return '';
    }
  }

  /* Shared screen pieces ---------------------------------------------------- */

  function renderFillFields(
    card: Card,
    fillsAt: (target: Card) => string[] = fillsFor
  ): string {
    const blankCount = countBlanks(card.text);

    if (blankCount === 0) {
      return '';
    }

    const values = fillsAt(card);
    const fields = Array.from({ length: blankCount }, (_, index) => {
      const value = values[index] || '';
      const label = blankCount > 1 ? `Blank ${index + 1}` : 'Fill in the blank';

      return `
        <label class="fill-field">
          <span>${label} <em>optional</em></span>
          <input
            type="text"
            value="${escapeHtml(value)}"
            maxlength="90"
            placeholder="Say it out loud or type it"
            data-fill-card="${card.id}"
            data-fill-index="${index}"
          />
        </label>
      `;
    });

    return `<div class="fill-fields">${fields.join('')}</div>`;
  }

  function renderHandCard(
    card: Card,
    selected: boolean,
    atLimit: boolean,
    fillsAt: (target: Card) => string[] = fillsFor
  ): string {
    const label = card.kind === 'charm' ? 'Charm' : 'Red Flag';
    const tension = atLimit ? ' Cannot pick another card.' : '';

    return `
      <article class="hand-card hand-card--${card.kind}${selected ? ' is-selected' : ''}">
        <button
          type="button"
          class="hand-card__select"
          data-action="select-card"
          data-card-id="${card.id}"
          aria-pressed="${selected}"
          aria-label="${label}: ${escapeHtml(card.text.replace(/_{3,}/g, 'blank'))}.${tension}"
        >
          <span class="hand-card__top">
            <span class="card-kind">${label}</span>
            <span class="card-check" aria-hidden="true">${selected ? '✓' : '+'}</span>
          </span>
          <span class="hand-card__text">${formatCardText(card, fillsAt(card))}</span>
        </button>
        ${renderFillFields(card, fillsAt)}
      </article>
    `;
  }

  function renderPlayedCard(played: PlayedCard, compact = false): string {
    const label = played.card.kind === 'charm' ? 'Charm' : 'Red Flag';

    return `
      <div class="played played--${played.card.kind}${compact ? ' played--compact' : ''}">
        <span class="played__label">${label}</span>
        <p>${formatCardText(played.card, played.fills)}</p>
      </div>
    `;
  }

  function renderHero(): string {
    return `
      <header class="hero">
        <p class="hero__eyebrow"><span class="pulse-dot"></span> A party card game</p>
        <h1 class="hero__title" id="setup-title"><span>Bad</span> Dates</h1>
        <p class="hero__subtitle">A party game of terrible dates</p>
        <p class="hero__blurb">Pitch a perfect date, sabotage the competition, and let the Judge decide who survives the night.</p>
      </header>
    `;
  }

  function renderExpansionToggles(): string {
    const enabled = new Set(state.expansions);

    return EXPANSIONS.map((expansion) => {
      const isOn = enabled.has(expansion.id);
      const parts: string[] = [];

      if (expansion.charms.length > 0) {
        parts.push(`${expansion.charms.length} charms`);
      }

      if (expansion.disasters.length > 0) {
        parts.push(`${expansion.disasters.length} red flags`);
      }

      return `
        <button
          type="button"
          class="expansion-toggle${isOn ? ' is-on' : ''}"
          data-action="toggle-expansion"
          data-expansion="${escapeHtml(expansion.id)}"
          role="switch"
          aria-checked="${isOn}"
        >
          <span class="expansion-toggle__copy">
            <span class="expansion-toggle__name">${escapeHtml(expansion.name)}</span>
            <span class="expansion-toggle__meta">${parts.join(' · ')}</span>
          </span>
          <span class="switch" aria-hidden="true"><span class="switch__thumb"></span></span>
        </button>
      `;
    }).join('');
  }

  function renderExpansionsPanel(canStart: boolean): string {
    const selection = cardsFor(state.expansions);
    const charmCount = selection.charms.length;
    const disasterCount = selection.disasters.length;

    return `
      <section class="panel expansions-panel" aria-labelledby="expansions-title">
        <div class="expansions-panel__head">
          <div>
            <p class="eyebrow">Deck builder</p>
            <h2 id="expansions-title">Pick your expansions</h2>
            <p class="expansions-panel__summary" aria-live="polite">
              ${state.expansions.length} of ${EXPANSIONS.length} expansions on ·
              <strong>${charmCount}</strong> charms ·
              <strong>${disasterCount}</strong> red flags
            </p>
          </div>
          <div class="expansions-panel__actions">
            <button type="button" class="text-btn" data-action="select-all-expansions">All on</button>
            <button type="button" class="text-btn" data-action="core-only">Core only</button>
          </div>
        </div>

        <div class="expansion-grid">${renderExpansionToggles()}</div>

        <p class="expansions-panel__hint${canStart ? '' : ' is-warning'}">
          ${
            canStart
              ? 'Mix and match. Every switched-on expansion is shuffled into the deck.'
              : 'Switch on at least one expansion with Charms and one with Red Flags.'
          }
        </p>
      </section>
    `;
  }

  function renderRules(note: string): string {
    return `
      <aside class="panel rules-panel">
        <p class="eyebrow">How to play</p>
        <h2>Make a match. Ruin it.</h2>
        <ol class="rules-list">
          <li>
            <span>1</span>
            <p><strong>Build your date.</strong> Choose 2 Charm cards for the Judge. Fill in any blanks and pitch it out loud.</p>
          </li>
          <li>
            <span>2</span>
            <p><strong>Sabotage someone.</strong> Pick 1 Red Flag card and attach it to the date of the player to your left.</p>
          </li>
          <li>
            <span>3</span>
            <p><strong>Plead your case.</strong> Explain why your date is still the least terrible option.</p>
          </li>
          <li>
            <span>4</span>
            <p><strong>The Judge decides.</strong> The winning date's creator takes the Red Flag as 1 point.</p>
          </li>
          <li>
            <span>5</span>
            <p><strong>Keep going.</strong> Draw back up, pass the Judge role to the left, and play until someone reaches the goal — 7 points by default.</p>
          </li>
        </ol>
        <p class="rules-note">${escapeHtml(note)}</p>
      </aside>
    `;
  }

  function renderGoalField(): string {
    return `
      <label class="goal-field">
        <span>Points to win <em>optional</em></span>
        <input
          type="number"
          inputmode="numeric"
          min="1"
          max="99"
          step="1"
          value="${escapeHtml(state.goalInput)}"
          placeholder="${DEFAULT_GOAL}"
          aria-label="Points needed to win (optional)"
          data-goal
        />
        <small>Leave blank to play to ${DEFAULT_GOAL} points.</small>
      </label>
    `;
  }

  /* Home -------------------------------------------------------------------- */

  function renderHome(): string {
    return `
      <div class="setup">
        ${renderHero()}

        <section class="panel home-panel" aria-labelledby="home-title">
          <p class="eyebrow">Pick how to play</p>
          <h2 id="home-title">One screen on the couch, phones in every hand</h2>

          <div class="mode-grid">
            <button type="button" class="mode-card" data-action="host-open">
              <span class="mode-card__copy">
                <strong>Host a room</strong>
                <span>Open a room on this screen — a TV or laptop works great. Everyone else joins from their phone with a code.</span>
              </span>
              <span class="mode-card__arrow" aria-hidden="true">→</span>
            </button>
            <button type="button" class="mode-card" data-action="join-open">
              <span class="mode-card__copy">
                <strong>Join with a code</strong>
                <span>Enter the room code from the big screen to get your hand on your phone.</span>
              </span>
              <span class="mode-card__arrow" aria-hidden="true">→</span>
            </button>
            <button type="button" class="mode-card mode-card--ghost" data-action="local-open">
              <span class="mode-card__copy">
                <strong>Pass &amp; play on one device</strong>
                <span>No phones needed — pass this device around like the classic version.</span>
              </span>
              <span class="mode-card__arrow" aria-hidden="true">→</span>
            </button>
          </div>

          ${state.netError ? `<p class="notice" role="status">${escapeHtml(state.netError)}</p>` : ''}
        </section>
      </div>
    `;
  }

  /* Host (TV) --------------------------------------------------------------- */

  function renderHost(): string {
    const game = state.game;

    if (!game) {
      return renderHostSetup();
    }

    if (game.phase === 'build') {
      return renderHostFrame(game, renderHostBuild(game));
    }

    if (game.phase === 'sabotage') {
      return renderHostFrame(game, renderHostSabotage(game));
    }

    if (game.phase === 'judge') {
      return renderHostFrame(game, renderHostJudge(game));
    }

    return renderHostFrame(game, renderResult(game, 'host'), game.result ? game.result.winnerId : undefined);
  }

  function renderHostSetup(): string {
    const selection = cardsFor(state.expansions);
    const canStart =
      state.roster.length >= 3 &&
      selection.charms.length > 0 &&
      selection.disasters.length > 0;
    const url = joinUrl();
    const qr = state.hostReady
      ? qrSvg(`${url}${url.includes('?') ? '&' : '?'}join=${state.hostCode}`)
      : '';

    return `
      <div class="setup">
        <header class="game-bar">
          <button type="button" class="wordmark" data-action="go-home" title="Back to all modes">
            <span>Bad</span> Dates
          </button>
          <div class="game-bar__meta">
            <span class="net-pill${state.hostReady ? ' is-on' : ''}">${
              state.hostReady ? 'Room open' : 'Opening room…'
            }</span>
          </div>
        </header>

        ${state.netError ? `<p class="notice" role="status">${escapeHtml(state.netError)}</p>` : ''}

        <section class="panel room-panel" aria-labelledby="room-title">
          <div class="room-panel__code">
            <p class="eyebrow" id="room-title">Room code</p>
            <p class="room-code" aria-live="polite">${state.hostReady ? state.hostCode : '····'}</p>
            <p class="join-url">On a phone, visit<br /><strong>${escapeHtml(shortUrl(url))}</strong></p>
            ${qr ? `<div class="qr-box" aria-hidden="true">${qr}</div>` : ''}
            <p class="muted">…or scan this from the couch.</p>
          </div>

          <div class="room-panel__lobby">
            <p class="eyebrow">Players <span aria-live="polite">(${state.roster.length})</span></p>
            ${
              state.roster.length > 0
                ? `<div class="lobby-chips">${state.roster
                    .map(
                      (entry) => `
                        <span class="player-chip${entry.online ? '' : ' is-offline'}">${escapeHtml(entry.name)}</span>
                      `
                    )
                    .join('')}</div>`
                : '<p class="muted">No one yet — phones join here the moment they enter the code.</p>'
            }
            <p class="expansions-panel__hint">Need at least 3 players to start, up to 8. Anyone who leaves can rejoin with the same name.</p>
          </div>
        </section>

        ${renderExpansionsPanel(selection.charms.length > 0 && selection.disasters.length > 0)}

        <div class="setup__grid">
          <section class="panel setup-panel">
            <div class="setup-panel__head">
              <div>
                <p class="eyebrow">Table settings</p>
                <h2>Win condition</h2>
              </div>
              <span class="player-count-label">${state.roster.length} players</span>
            </div>

            ${renderGoalField()}

            <button
              type="button"
              class="btn btn--primary btn--wide"
              data-action="host-start"
              ${canStart ? '' : 'disabled'}
            >
              Deal the cards
              <span aria-hidden="true">→</span>
            </button>
            <p class="setup-panel__hint">
              ${
                canStart
                  ? 'The first Judge is chosen at random. Phones get their hands the moment you start.'
                  : 'Waiting for players and at least one Charms + one Red Flags expansion.'
              }
            </p>
          </section>

          ${renderRules('Everyone plays from their phone — this screen is the table. Judge picks from their phone too.')}
        </div>
      </div>
    `;
  }

  function renderHostFrame(game: Game, content: string, winnerId?: number): string {
    return `
      <header class="game-bar">
        <button type="button" class="wordmark" data-action="host-quit" title="End the game">
          <span>Bad</span> Dates
        </button>
        <div class="game-bar__meta">
          <span class="meta-pill">Room <strong>${escapeHtml(state.hostCode)}</strong></span>
          <span class="meta-pill">Round <strong>${game.round}</strong></span>
          <span class="meta-pill">Judge <strong>${escapeHtml(game.players[game.judge].name)}</strong></span>
          <span class="meta-pill">Goal <strong>${game.goal} pts</strong></span>
        </div>
      </header>
      ${renderScoreStrip(game, winnerId)}
      ${renderSteps(game)}
      <div class="game-main">${content}</div>
      <p class="game-foot">Everyone plays from their phone — this screen is the table.</p>
    `;
  }

  function renderHostBuild(game: Game): string {
    const total = game.buildOrder.length;
    const doneCount = game.buildOrder.filter((playerId) => Boolean(game.dates[playerId])).length;

    return `
      <section class="phase">
        <div class="phase-head">
          <div>
            <p class="eyebrow">Round ${game.round} · Build your date</p>
            <h2 class="phase-heading" tabindex="-1">Everyone is wooing ${escapeHtml(game.players[game.judge].name)}</h2>
            <p class="lead">Phones are picking 2 Charms each. Locked dates appear the moment they land.</p>
          </div>
          <div class="selection-count" aria-live="polite">
            <strong>${doneCount}</strong><span>/${total}</span>
            <small>Dates locked</small>
          </div>
        </div>

        ${state.netError ? `<p class="notice" role="status">${escapeHtml(state.netError)}</p>` : ''}

        <div class="host-grid" data-count="${total}">
          ${game.buildOrder
            .map((playerId) => {
              const date = game.dates[playerId];
              const offline = !rosterOnline(playerId);

              return `
                <article class="host-tile${date ? ' is-done' : ''}${offline ? ' is-offline' : ''}">
                  <header class="host-tile__head">
                    <h3>${escapeHtml(game.players[playerId].name)}</h3>
                    <span class="host-tile__status">${
                      offline ? 'Reconnect needed' : date ? 'Locked in' : 'Building…'
                    }</span>
                  </header>
                  <div class="host-tile__body">
                    ${
                      date
                        ? date.charms.map((played) => renderPlayedCard(played, true)).join('')
                        : '<p class="muted">Their picks show up here the moment they lock in.</p>'
                    }
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
      </section>
    `;
  }

  function renderHostSabotage(game: Game): string {
    const doneCount = game.sabotageOrder.filter((playerId) => {
      const targetDate = game.dates[leftNeighbour(game, playerId)];
      return Boolean(targetDate && targetDate.disaster);
    }).length;

    return `
      <section class="phase">
        <div class="phase-head">
          <div>
            <p class="eyebrow">Round ${game.round} · Sabotage</p>
            <h2 class="phase-heading" tabindex="-1">Ruining dates, one red flag each</h2>
            <p class="lead">Each player attaches 1 Red Flag to the date on their left. Flags stay secret until the pick.</p>
          </div>
          <div class="selection-count" aria-live="polite">
            <strong>${doneCount}</strong><span>/${game.sabotageOrder.length}</span>
            <small>Flags delivered</small>
          </div>
        </div>

        ${state.netError ? `<p class="notice" role="status">${escapeHtml(state.netError)}</p>` : ''}

        <div class="host-grid" data-count="${game.sabotageOrder.length}">
          ${game.sabotageOrder
            .map((playerId) => {
              const targetId = leftNeighbour(game, playerId);
              const targetDate = game.dates[targetId];
              const done = Boolean(targetDate && targetDate.disaster);
              const offline = !rosterOnline(playerId);

              return `
                <article class="host-tile${done ? ' is-done' : ''}${offline ? ' is-offline' : ''}">
                  <header class="host-tile__head">
                    <h3>${escapeHtml(game.players[playerId].name)}</h3>
                    <span class="host-tile__status">${offline ? 'Reconnect needed' : done ? 'Delivered' : 'Plotting…'}</span>
                  </header>
                  <div class="host-tile__body">
                    <p class="muted">Target: <strong>${escapeHtml(game.players[targetId].name)}</strong></p>
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
      </section>
    `;
  }

  function renderHostJudge(game: Game): string {
    const judge = game.players[game.judge];

    return `
      <section class="phase">
        <div class="phase-head">
          <div>
            <p class="eyebrow">Round ${game.round} · The pick</p>
            <h2 class="phase-heading" tabindex="-1">${escapeHtml(judge.name)} is choosing on their phone</h2>
            <p class="lead">Read every date and red flag out loud — the winner is picked from the Judge's phone.</p>
          </div>
          <div class="judge-badge" aria-hidden="true"><span>★</span><small>The Judge</small></div>
        </div>

        <div class="date-grid" data-count="${game.buildOrder.length}">
          ${game.buildOrder.map((playerId, index) => renderDateCard(game, playerId, index, false)).join('')}
        </div>
      </section>
    `;
  }

  /* Local pass-and-play ----------------------------------------------------- */

  function renderScoreStrip(game: Game, winnerId?: number, cardPick = false): string {
    const activeId = winnerId === undefined ? currentActor(game) : winnerId;
    const everyonePicking =
      winnerId === undefined &&
      game.simultaneous &&
      (game.phase === 'build' || game.phase === 'sabotage');

    return `
      <div class="score-strip${cardPick ? ' score-strip--card-pick' : ''}" aria-label="Scores">
        ${game.players
          .map(
            (player) => `
              <div class="score${player.id === game.judge ? ' score--judge' : ''}${
                everyonePicking
                  ? canAct(game, player.id)
                    ? ' score--active'
                    : ''
                  : player.id === activeId
                    ? ' score--active'
                    : ''
              }${player.points >= game.goal ? ' score--winner' : ''}">
                <span class="score__name">${escapeHtml(player.name)}</span>
                <span class="score__points">${player.points}</span>
                ${player.id === game.judge ? '<span class="score__tag">Judge</span>' : ''}
              </div>
            `
          )
          .join('')}
      </div>
    `;
  }

  function renderSteps(game: Game, cardPick = false): string {
    const phases: Array<{ id: Phase; label: string }> = [
      { id: 'build', label: 'Build' },
      { id: 'sabotage', label: 'Sabotage' },
      { id: 'judge', label: 'The pick' }
    ];
    const currentIndex = game.phase === 'result' ? phases.length : phases.findIndex((phase) => phase.id === game.phase);

    return `
      <ol class="steps${cardPick ? ' steps--card-pick' : ''}" aria-label="Round progress">
        ${phases
          .map(
            (phase, index) => `
              <li class="step${index < currentIndex ? ' is-done' : ''}${
                index === currentIndex ? ' is-active' : ''
              }">
                <span class="step__number">${index < currentIndex ? '✓' : index + 1}</span>
                <span>${phase.label}</span>
              </li>
            `
          )
          .join('')}
      </ol>
    `;
  }

  function renderFrame(game: Game, content: string, winnerId?: number): string {
    const isCardPick = !game.handoff && (game.phase === 'build' || game.phase === 'sabotage');

    return `
      <header class="game-bar${isCardPick ? ' game-bar--card-pick' : ''}">
        <button type="button" class="wordmark" data-action="quit" title="Return to setup">
          <span>Bad</span> Dates
        </button>
        <div class="game-bar__meta">
          <span class="meta-pill">Round <strong>${game.round}</strong></span>
          <span class="meta-pill">Judge <strong>${escapeHtml(game.players[game.judge].name)}</strong></span>
          <span class="meta-pill">Goal <strong>${game.goal} pts</strong></span>
        </div>
      </header>
      ${renderScoreStrip(game, winnerId, isCardPick)}
      ${renderSteps(game, isCardPick)}
      <div class="game-main${isCardPick ? ' game-main--card-pick' : ''}">${content}</div>
      <p class="game-foot${isCardPick ? ' game-foot--card-pick' : ''}">Pass the device after every turn. No peeking at the next player's hand.</p>
    `;
  }

  function renderSetup(): string {
    const count = state.setupCount;
    const selection = cardsFor(state.expansions);
    const canStart = selection.charms.length > 0 && selection.disasters.length > 0;
    const nameFields = state.names
      .slice(0, count)
      .map(
        (name, index) => `
          <label class="name-field">
            <span>Player ${index + 1}</span>
            <input
              type="text"
              value="${escapeHtml(name)}"
              placeholder="${DEFAULT_NAMES[index]}"
              maxlength="24"
              autocomplete="off"
              autocapitalize="words"
              aria-label="Player ${index + 1} name"
              data-name-index="${index}"
            />
          </label>
        `
      )
      .join('');

    return `
      <div class="setup">
        ${renderHero()}

        ${renderExpansionsPanel(canStart)}

        <div class="setup__grid">
          <section class="panel setup-panel" aria-labelledby="setup-title">
            <div class="setup-panel__head">
              <div>
                <p class="eyebrow">Set the table</p>
                <h2>Who is dating tonight?</h2>
              </div>
              <span class="player-count-label">${count} players</span>
            </div>

            <fieldset class="count-fieldset">
              <legend>Number of players</legend>
              <div class="segmented">
                ${[3, 4, 5, 6, 7, 8]
                  .map(
                    (option) => `
                      <button
                        type="button"
                        class="${option === count ? 'is-active' : ''}"
                        data-action="set-count"
                        data-count="${option}"
                        aria-pressed="${option === count}"
                      >${option}</button>
                    `
                  )
                  .join('')}
              </div>
            </fieldset>

            <div class="name-grid">${nameFields}</div>

            ${renderGoalField()}

            <button
              type="button"
              class="btn btn--primary btn--wide"
              data-action="start-game"
              ${canStart ? '' : 'disabled'}
            >
              Deal the cards
              <span aria-hidden="true">→</span>
            </button>
            <p class="setup-panel__hint">
              ${
                canStart
                  ? 'The first Judge is chosen at random. Play to 7 points by default, or set your own goal.'
                  : 'Pick at least one Charms expansion and one Red Flags expansion above.'
              }
            </p>
            <p class="setup-panel__hint">
              <button type="button" class="text-btn" data-action="go-home">← All play modes</button>
            </p>
          </section>

          ${renderRules('Best with 3–8 players around one screen. Cards and points are tracked automatically.')}
        </div>
      </div>
    `;
  }

  function renderHandoff(game: Game): string {
    const actor = game.players[currentActor(game)];
    const phaseCopy: Record<Phase, { label: string; title: string; body: string }> = {
      build: {
        label: 'Build your date',
        title: 'build a dream date',
        body: `Choose 2 Charm cards for ${escapeHtml(
          game.players[game.judge].name
        )}. Make it sound irresistible — then pass the device on.`
      },
      sabotage: {
        label: 'Sabotage a date',
        title: 'ruin someone’s date',
        body: `Choose 1 Red Flag card for ${escapeHtml(
          game.players[leftNeighbour(game, actor.id)].name
        )}'s date. Be creative, be cruel, be quick.`
      },
      judge: {
        label: 'The Judge decides',
        title: 'pick the least terrible date',
        body: 'Every date and every red flag is now on the table. Read them out loud, then choose the one you would actually go on.'
      },
      result: {
        label: 'The verdict',
        title: 'see the verdict',
        body: ''
      }
    };
    const copy = phaseCopy[game.phase];

    return `
      <section class="handoff">
        <p class="eyebrow">Round ${game.round} · ${copy.label}</p>
        <h2 class="phase-heading handoff__title" tabindex="-1">
          Pass to <span>${escapeHtml(actor.name)}</span>
        </h2>
        <p class="lead">${escapeHtml(actor.name)}, ${copy.title}.</p>
        <p class="handoff__body">${copy.body}</p>
        <div class="handoff__role">
          <span class="handoff__role-label">${game.phase === 'judge' ? 'You are the judge' : 'Your mission'}</span>
          <strong>${game.phase === 'build' ? 'Pick 2 Charms' : game.phase === 'sabotage' ? 'Pick 1 Red Flag' : 'Choose a winner'}</strong>
        </div>
        <button type="button" class="btn btn--primary" data-action="reveal">
          I'm ${escapeHtml(actor.name)} — show my ${game.phase === 'judge' ? 'dates' : 'hand'}
        </button>
        <p class="privacy-note"><span aria-hidden="true">●</span> Keep the screen to yourself until it is your turn.</p>
      </section>
    `;
  }

  function renderBuild(game: Game): string {
    const actor = game.players[currentActor(game)];
    const judge = game.players[game.judge];
    const selectedCount = state.selection.length;
    const atLimit = selectedCount >= 2;

    return `
      <section class="phase">
        <div class="phase-head">
          <div>
            <p class="eyebrow">Round ${game.round} · Build your date</p>
            <h2 class="phase-heading" tabindex="-1">${escapeHtml(actor.name)}, make ${escapeHtml(
              judge.name
            )} say yes</h2>
            <p class="lead">Choose 2 Charm cards. Fill in any blanks — or say them out loud when you pitch.</p>
          </div>
          <div class="selection-count" aria-live="polite">
            <strong>${selectedCount}</strong><span>/ 2</span>
            <small>Charms picked</small>
          </div>
        </div>

        ${state.notice ? `<p class="notice" role="status">${escapeHtml(state.notice)}</p>` : ''}

        <div class="card-grid card-grid--charms">
          ${actor.hand.charms
            .map((card) =>
              renderHandCard(card, state.selection.includes(card.id), atLimit && !state.selection.includes(card.id))
            )
            .join('')}
        </div>

        <div class="action-bar">
          <p>${selectedCount === 2 ? 'Date locked and loaded.' : 'Pick exactly 2 Charm cards.'}</p>
          <button
            type="button"
            class="btn btn--primary"
            data-action="submit-build"
            ${selectedCount === 2 ? '' : 'disabled'}
          >
            Lock in my date
          </button>
        </div>
      </section>
    `;
  }

  function renderSabotage(game: Game): string {
    const actor = game.players[currentActor(game)];
    const target = game.players[leftNeighbour(game, actor.id)];
    const targetDate = game.dates[target.id];
    const selected = state.selection.length === 1;

    return `
      <section class="phase">
        <div class="phase-head">
          <div>
            <p class="eyebrow">Round ${game.round} · Sabotage</p>
            <h2 class="phase-heading" tabindex="-1">${escapeHtml(actor.name)}, sabotage ${escapeHtml(
              target.name
            )}</h2>
            <p class="lead">Pick 1 Red Flag card for the date on your left. Then fill in the blanks.</p>
          </div>
          <div class="selection-count">
            <strong>${state.selection.length}</strong><span>/ 1</span>
            <small>Red Flag picked</small>
          </div>
        </div>

        ${state.notice ? `<p class="notice" role="status">${escapeHtml(state.notice)}</p>` : ''}

        <div class="target-panel">
          <div class="target-panel__head">
            <span class="target-panel__icon" aria-hidden="true">↳</span>
            <div>
              <p class="eyebrow">The date to your left</p>
              <h3>${escapeHtml(target.name)}'s date</h3>
            </div>
          </div>
          <div class="target-panel__charms">
            ${targetDate ? targetDate.charms.map((played) => renderPlayedCard(played, true)).join('') : ''}
          </div>
        </div>

        <div class="card-grid card-grid--disasters">
          ${actor.hand.disasters
            .map((card) =>
              renderHandCard(card, state.selection.includes(card.id), selected && !state.selection.includes(card.id))
            )
            .join('')}
        </div>

        <div class="action-bar">
          <p>${selected ? 'That should leave a mark.' : 'Pick exactly 1 Red Flag card.'}</p>
          <button
            type="button"
            class="btn btn--danger"
            data-action="submit-sabotage"
            ${selected ? '' : 'disabled'}
          >
            Attach the red flag
          </button>
        </div>
      </section>
    `;
  }

  function renderDateCard(game: Game, playerId: number, index: number, allowPick = true): string {
    const player = game.players[playerId];
    const date = game.dates[playerId];

    return `
      <article class="date-card">
        <header class="date-card__head">
          <span class="date-number">Date ${index + 1}</span>
          <h3>${escapeHtml(player.name)}</h3>
        </header>
        <div class="date-card__charms">
          ${date.charms.map((played) => renderPlayedCard(played, true)).join('')}
        </div>
        <div class="date-card__flag">
          ${
            date.disaster
              ? renderPlayedCard(date.disaster)
              : '<div class="played played--disaster"><span class="played__label">Red Flag</span><p>No red flags? Suspicious.</p></div>'
          }
        </div>
        ${
          allowPick
            ? `
              <button
                type="button"
                class="btn btn--pick"
                data-action="pick-winner"
                data-player-id="${player.id}"
              >
                Pick this date
              </button>
            `
            : ''
        }
      </article>
    `;
  }

  function renderJudge(game: Game): string {
    const judge = game.players[game.judge];

    return `
      <section class="phase">
        <div class="phase-head">
          <div>
            <p class="eyebrow">Round ${game.round} · The pick</p>
            <h2 class="phase-heading" tabindex="-1">${escapeHtml(judge.name)}, choose your least terrible date</h2>
            <p class="lead">Read every charm and red flag out loud. Pick the date you would actually go on — or the funniest red flag.</p>
          </div>
          <div class="judge-badge" aria-hidden="true"><span>★</span><small>The Judge</small></div>
        </div>

        <div class="date-grid">
          ${game.buildOrder.map((playerId, index) => renderDateCard(game, playerId, index, true)).join('')}
        </div>
      </section>
    `;
  }

  function renderResult(game: Game, scope: 'local' | 'host' = 'local'): string {
    const result = game.result;

    if (!result) {
      return '';
    }

    const winner = game.players[result.winnerId];
    const judge = game.players[game.judge];
    const winningDate = game.dates[result.winnerId];
    const standings = [...game.players].sort((first, second) => {
      if (second.points !== first.points) {
        return second.points - first.points;
      }

      return first.id - second.id;
    });

    return `
      <section class="result">
        <p class="eyebrow">${game.gameOver ? 'Game over' : `Round ${game.round} · The verdict`}</p>
        <h2 class="phase-heading result__title" tabindex="-1">
          ${game.gameOver ? `${escapeHtml(winner.name)} wins the game!` : `${escapeHtml(winner.name)}'s date wins!`}
        </h2>
        <p class="lead result__lead">
          ${escapeHtml(judge.name)} picked ${escapeHtml(winner.name)}'s date. The least terrible option has been chosen.
        </p>

        <div class="verdict-grid">
          <div class="winner-date">
            <p class="eyebrow">The winning date</p>
            <div class="winner-date__charms">
              ${
                winningDate
                  ? winningDate.charms.map((played) => renderPlayedCard(played, true)).join('')
                  : ''
              }
            </div>
            ${
              result.disaster
                ? renderPlayedCard(result.disaster)
                : '<p class="muted">The date somehow escaped without a red flag.</p>'
            }
          </div>

          <div class="point-panel">
            <span class="point-badge">+1</span>
            <p class="eyebrow">Point claimed</p>
            <h3>${escapeHtml(winner.name)} takes the Red Flag.</h3>
            <p>${game.gameOver ? `${escapeHtml(winner.name)} reached ${game.goal} points. The dating pool is officially closed.` : 'Next round, the Judge role passes to the left.'}</p>
          </div>
        </div>

        <div class="standings">
          <div class="standings__head">
            <h3>${game.gameOver ? 'Final scores' : 'Scoreboard'}</h3>
            <span>First to ${game.goal} wins</span>
          </div>
          <ol class="standings__list">
            ${standings
              .map(
                (player, index) => `
                  <li class="${player.id === result.winnerId ? 'is-winner' : ''}">
                    <span class="standing-place">${index + 1}</span>
                    <span class="standing-name">${escapeHtml(player.name)}${
                      player.id === game.judge ? '<em> · Judge</em>' : ''
                    }</span>
                    <span class="standing-points">${player.points}<small> pt${player.points === 1 ? '' : 's'}</small></span>
                  </li>
                `
              )
              .join('')}
          </ol>
        </div>

        <div class="result__actions">
          ${
            game.gameOver
              ? `<button type="button" class="btn btn--primary" data-action="${scope === 'host' ? 'host-again' : 'play-again'}">Play again</button>`
              : `<button type="button" class="btn btn--primary" data-action="${scope === 'host' ? 'host-next-round' : 'next-round'}">Next round</button>`
          }
        </div>
      </section>
    `;
  }

  function renderGame(game: Game): string {
    if (game.handoff) {
      return renderFrame(game, renderHandoff(game));
    }

    if (game.phase === 'build') {
      return renderFrame(game, renderBuild(game));
    }

    if (game.phase === 'sabotage') {
      return renderFrame(game, renderSabotage(game));
    }

    if (game.phase === 'judge') {
      return renderFrame(game, renderJudge(game));
    }

    return renderFrame(game, renderResult(game), game.result ? game.result.winnerId : undefined);
  }

  /* Player (phone) ----------------------------------------------------------- */

  function renderJoin(): string {
    if (state.connecting && !state.view) {
      return renderJoinConnecting();
    }

    if (state.view) {
      return renderPhone(state.view);
    }

    return renderJoinForm();
  }

  function renderJoinForm(): string {
    const ready = state.joinCode.length > 0 && state.joinName.trim().length > 0;

    return `
      <div class="setup join-screen">
        <header class="game-bar">
          <button type="button" class="wordmark" data-action="go-home" title="Back to all modes">
            <span>Bad</span> Dates
          </button>
          <div class="game-bar__meta"><span class="net-pill">Join a room</span></div>
        </header>

        <section class="panel join-panel" aria-labelledby="join-title">
          <p class="eyebrow" id="join-title">Join a room</p>
          <h2>Grab your hand</h2>

          <label class="join-field">
            <span>Room code</span>
            <input
              type="text"
              class="join-code-input"
              value="${escapeHtml(state.joinCode)}"
              placeholder="ABCD"
              maxlength="4"
              autocomplete="off"
              autocapitalize="characters"
              spellcheck="false"
              aria-label="Room code"
              data-join-code
            />
          </label>

          <label class="join-field">
            <span>Your name</span>
            <input
              type="text"
              value="${escapeHtml(state.joinName)}"
              placeholder="Player 1"
              maxlength="24"
              autocomplete="off"
              autocapitalize="words"
              aria-label="Your name"
              data-join-name
            />
          </label>

          ${state.netError ? `<p class="notice" role="status">${escapeHtml(state.netError)}</p>` : ''}

          <button
            type="button"
            class="btn btn--primary btn--wide"
            data-action="join-connect"
            ${ready ? '' : 'disabled'}
          >
            Join the table
            <span aria-hidden="true">→</span>
          </button>
          <p class="setup-panel__hint">Type the 4-letter code shown on the big screen.</p>
        </section>
      </div>
    `;
  }

  function renderJoinConnecting(): string {
    return `
      <div class="setup join-screen">
        <header class="game-bar">
          <button type="button" class="wordmark" data-action="go-home" title="Back to all modes">
            <span>Bad</span> Dates
          </button>
        </header>
        <section class="panel join-panel connecting">
          <span class="spinner" aria-hidden="true"></span>
          <h2>Connecting to room ${escapeHtml(state.joinCode)}…</h2>
          <p class="muted">Knocking on the TV's door.</p>
        </section>
      </div>
    `;
  }

  function renderPhone(view: PlayerView): string {
    let body: string;
    const isPickingCards =
      view.yourTurn && (view.phase === 'build' || view.phase === 'sabotage');

    if (view.phase === 'lobby') {
      body = renderPhoneLobby(view);
    } else if (view.phase === 'build') {
      body = view.yourTurn ? renderPhoneBuild(view) : renderPhoneWait(view);
    } else if (view.phase === 'sabotage') {
      body = view.yourTurn ? renderPhoneSabotage(view) : renderPhoneWait(view);
    } else if (view.phase === 'judge') {
      body = view.you.isJudge ? renderPhoneJudge(view) : renderPhoneWait(view);
    } else {
      body = renderPhoneResult(view);
    }

    return `
      <header class="game-bar${isPickingCards ? ' game-bar--card-pick' : ''}">
        <button type="button" class="wordmark" data-action="leave-room" title="Leave the room">
          ${isPickingCards ? '← Leave room' : '<span>Bad</span> Dates'}
        </button>
        ${isPickingCards ? '' : `<div class="game-bar__meta">
          <span class="meta-pill">Room <strong>${escapeHtml(state.joinCode)}</strong></span>
          <span class="meta-pill">Round <strong>${view.round}</strong></span>
          <span class="meta-pill">Goal <strong>${view.goal} pts</strong></span>
        </div>`}
      </header>
      ${isPickingCards ? '' : renderPhoneScores(view)}
      <div class="game-main${isPickingCards ? ' game-main--card-pick' : ''}">${body}</div>
      ${isPickingCards ? '' : `<p class="game-foot">You are ${escapeHtml(view.you.name)} · Room ${escapeHtml(state.joinCode)}</p>`}
    `;
  }

  function renderPhoneScores(view: PlayerView): string {
    return `
      <div class="score-strip" aria-label="Scores">
        ${view.players
          .map(
            (player) => `
              <div class="score${player.id === view.judgeId ? ' score--judge' : ''}${
                player.id === (view.winner ? view.winner.playerId : -1) ? ' score--winner' : ''
              }${player.online ? '' : ' score--offline'}">
                <span class="score__name">${escapeHtml(player.name)}</span>
                <span class="score__points">${player.points}</span>
                ${player.id === view.judgeId ? '<span class="score__tag">Judge</span>' : ''}
              </div>
            `
          )
          .join('')}
      </div>
    `;
  }

  function renderPhoneLobby(view: PlayerView): string {
    return `
      <section class="phase">
        <div class="phase-head">
          <div>
            <p class="eyebrow">Lobby</p>
            <h2 class="phase-heading" tabindex="-1">You're in, ${escapeHtml(view.you.name)}</h2>
            <p class="lead">Waiting for the host to deal. Keep this tab open — your hand lands here.</p>
          </div>
        </div>
        <div class="status-list">
          ${view.players
            .map(
              (player) => `
                <div class="status-row${player.online ? '' : ' is-done'}">
                  <span>${escapeHtml(player.name)}${player.id === view.you.id ? ' (you)' : ''}</span>
                  <em>${player.online ? 'At the table' : 'Reconnecting…'}</em>
                </div>
              `
            )
            .join('')}
        </div>
      </section>
    `;
  }

  function renderPhoneBuild(view: PlayerView): string {
    const judgeName = judgeNameOf(view);
    const selectedCount = state.selection.length;
    const atLimit = selectedCount >= 2;

    return `
      <section class="phase">
        <div class="phase-head">
          <div>
            <p class="eyebrow">Round ${view.round} · Build your date</p>
            <h2 class="phase-heading" tabindex="-1">${escapeHtml(view.you.name)}, make ${escapeHtml(judgeName)} say yes</h2>
            <p class="lead">Pick 2 Charms. Fill in any blanks — your picks appear on the big screen.</p>
          </div>
          <div class="selection-count" aria-live="polite">
            <strong>${selectedCount}</strong><span>/ 2</span>
            <small>Charms picked</small>
          </div>
        </div>

        ${state.notice ? `<p class="notice" role="status">${escapeHtml(state.notice)}</p>` : ''}

        <div class="card-grid card-grid--charms">
          ${view.hand.charms
            .map((card) =>
              renderHandCard(card, state.selection.includes(card.id), atLimit && !state.selection.includes(card.id))
            )
            .join('')}
        </div>

        <div class="action-bar">
          <p>${selectedCount === 2 ? 'Date locked and loaded.' : 'Pick exactly 2 Charm cards.'}</p>
          <button
            type="button"
            class="btn btn--primary"
            data-action="phone-submit-build"
            ${selectedCount === 2 ? '' : 'disabled'}
          >
            Lock in my date
          </button>
        </div>
      </section>
    `;
  }

  function renderPhoneSabotage(view: PlayerView): string {
    const selected = state.selection.length === 1;
    const target = view.target;

    return `
      <section class="phase">
        <div class="phase-head">
          <div>
            <p class="eyebrow">Round ${view.round} · Sabotage</p>
            <h2 class="phase-heading" tabindex="-1">${escapeHtml(view.you.name)}, sabotage ${escapeHtml(target ? target.name : 'the date to your left')}</h2>
            <p class="lead">Pick 1 Red Flag card. It stays hidden until the Judge reads it out.</p>
          </div>
          <div class="selection-count">
            <strong>${state.selection.length}</strong><span>/ 1</span>
            <small>Red Flag picked</small>
          </div>
        </div>

        ${state.notice ? `<p class="notice" role="status">${escapeHtml(state.notice)}</p>` : ''}

        ${
          target
            ? `
              <div class="target-panel">
                <div class="target-panel__head">
                  <span class="target-panel__icon" aria-hidden="true">↳</span>
                  <div>
                    <p class="eyebrow">The date to your left</p>
                    <h3>${escapeHtml(target.name)}'s date</h3>
                  </div>
                </div>
                <div class="target-panel__charms">
                  ${target.charms.map((played) => renderPlayedCard(played, true)).join('')}
                </div>
              </div>
            `
            : ''
        }

        <div class="card-grid card-grid--disasters">
          ${view.hand.disasters
            .map((card) =>
              renderHandCard(card, state.selection.includes(card.id), selected && !state.selection.includes(card.id))
            )
            .join('')}
        </div>

        <div class="action-bar">
          <p>${selected ? 'That should leave a mark.' : 'Pick exactly 1 Red Flag card.'}</p>
          <button
            type="button"
            class="btn btn--danger"
            data-action="phone-submit-sabotage"
            ${selected ? '' : 'disabled'}
          >
            Attach the red flag
          </button>
        </div>
      </section>
    `;
  }

  function renderPhoneJudge(view: PlayerView): string {
    return `
      <section class="phase">
        <div class="phase-head">
          <div>
            <p class="eyebrow">Round ${view.round} · The pick</p>
            <h2 class="phase-heading" tabindex="-1">${escapeHtml(view.you.name)}, you are the Judge</h2>
            <p class="lead">Read every date and red flag out loud. Pick the one you would actually go on — or the funniest red flag.</p>
          </div>
          <div class="judge-badge" aria-hidden="true"><span>★</span><small>The Judge</small></div>
        </div>

        <div class="date-grid">
          ${view.dates
            .map(
              (entry, index) => `
                <article class="date-card">
                  <header class="date-card__head">
                    <span class="date-number">Date ${index + 1}</span>
                    <h3>${escapeHtml(entry.name)}</h3>
                  </header>
                  <div class="date-card__charms">
                    ${entry.charms.map((played) => renderPlayedCard(played, true)).join('')}
                  </div>
                  <div class="date-card__flag">
                    ${
                      entry.disaster
                        ? renderPlayedCard(entry.disaster)
                        : '<div class="played played--disaster"><span class="played__label">Red Flag</span><p>No red flags? Suspicious.</p></div>'
                    }
                  </div>
                  <button
                    type="button"
                    class="btn btn--pick"
                    data-action="phone-pick-winner"
                    data-player-id="${entry.playerId}"
                  >
                    Pick this date
                  </button>
                </article>
              `
            )
            .join('')}
        </div>
      </section>
    `;
  }

  function renderPhoneWait(view: PlayerView): string {
    const waiting =
      view.phase === 'build'
        ? 'Waiting for the dates to come in…'
        : view.phase === 'sabotage'
          ? 'Waiting for the red flags to land…'
          : `${judgeNameOf(view)} is picking a winner…`;

    const ownHand =
      view.phase === 'build'
        ? view.hand.charms
        : view.phase === 'sabotage'
          ? view.hand.disasters
          : [];

    return `
      <section class="phase">
        <div class="phase-head">
          <div>
            <p class="eyebrow">Round ${view.round} · ${
              view.phase === 'build' ? 'Build' : view.phase === 'sabotage' ? 'Sabotage' : 'The pick'
            }</p>
            <h2 class="phase-heading" tabindex="-1">${escapeHtml(waiting)}</h2>
            <p class="lead">Watch the big screen — this is the group-talk moment.</p>
          </div>
        </div>

        ${
          view.status.length > 0
            ? `
              <div class="status-list">
                ${view.status
                  .map(
                    (entry) => `
                      <div class="status-row${entry.done ? ' is-done' : ''}">
                        <span>${escapeHtml(entry.name)}${entry.playerId === view.you.id ? ' (you)' : ''}</span>
                        <em>${
                          entry.done
                            ? '✓ Done'
                            : entry.targetName
                              ? `Sabotaging ${escapeHtml(entry.targetName)}…`
                              : 'Playing…'
                        }</em>
                      </div>
                    `
                  )
                  .join('')}
              </div>
            `
            : ''
        }

        ${
          ownHand.length > 0
            ? `
              <p class="eyebrow hand-preview-label">${view.phase === 'build' ? 'Your charms' : 'Your red flags'}</p>
              <div class="played-stack">
                ${ownHand.map((card) => renderPlayedCard({ card, fills: [] }, true)).join('')}
              </div>
            `
            : ''
        }

        ${
          view.phase === 'judge'
            ? `
              <div class="date-grid">
                ${view.dates
                  .map(
                    (entry, index) => `
                      <article class="date-card">
                        <header class="date-card__head">
                          <span class="date-number">Date ${index + 1}</span>
                          <h3>${escapeHtml(entry.name)}</h3>
                        </header>
                        <div class="date-card__charms">
                          ${entry.charms.map((played) => renderPlayedCard(played, true)).join('')}
                        </div>
                        <div class="date-card__flag">
                          ${
                            entry.disaster
                              ? renderPlayedCard(entry.disaster)
                              : '<div class="played played--disaster"><span class="played__label">Red Flag</span><p>No red flags? Suspicious.</p></div>'
                          }
                        </div>
                      </article>
                    `
                  )
                  .join('')}
              </div>
            `
            : ''
        }
      </section>
    `;
  }

  function renderPhoneResult(view: PlayerView): string {
    const winner = view.winner;
    const standings = [...view.players].sort((first, second) => {
      if (second.points !== first.points) {
        return second.points - first.points;
      }

      return first.id - second.id;
    });
    const winningEntry = winner ? view.dates.find((entry) => entry.playerId === winner.playerId) : undefined;

    if (!winner) {
      return '<section class="phase"><p class="lead">Wrapping up the round…</p></section>';
    }

    return `
      <section class="result">
        <p class="eyebrow">${view.gameOver ? 'Game over' : `Round ${view.round} · The verdict`}</p>
        <h2 class="phase-heading result__title" tabindex="-1">
          ${view.gameOver ? `${escapeHtml(winner.name)} wins the game!` : `${escapeHtml(winner.name)}'s date wins!`}
        </h2>
        <p class="lead result__lead">The least terrible option has been chosen. Point to ${escapeHtml(winner.name)}.</p>

        <div class="standings">
          <div class="standings__head">
            <h3>${view.gameOver ? 'Final scores' : 'Scoreboard'}</h3>
            <span>First to ${view.goal} wins</span>
          </div>
          <ol class="standings__list">
            ${standings
              .map(
                (player, index) => `
                  <li class="${player.id === winner.playerId ? 'is-winner' : ''}">
                    <span class="standing-place">${index + 1}</span>
                    <span class="standing-name">${escapeHtml(player.name)}${
                      player.id === view.judgeId ? '<em> · Judge</em>' : ''
                    }</span>
                    <span class="standing-points">${player.points}<small> pt${player.points === 1 ? '' : 's'}</small></span>
                  </li>
                `
              )
              .join('')}
          </ol>
        </div>

        ${
          winningEntry
            ? `
              <div class="winner-date">
                <p class="eyebrow">The winning date</p>
                <div class="winner-date__charms">
                  ${winningEntry.charms.map((played) => renderPlayedCard(played, true)).join('')}
                </div>
                ${
                  winningEntry.disaster
                    ? renderPlayedCard(winningEntry.disaster)
                    : '<p class="muted">The date somehow escaped without a red flag.</p>'
                }
              </div>
            `
            : ''
        }

        <p class="setup-panel__hint">${view.gameOver ? 'The host can start a rematch from the big screen.' : 'The host deals the next round from the big screen.'}</p>
      </section>
    `;
  }

  function judgeNameOf(view: PlayerView): string {
    return view.players.find((player) => player.id === view.judgeId)?.name || 'the Judge';
  }

  /* Host-side networking ----------------------------------------------------- */

  function rosterByConn(connId: string): RosterEntry | undefined {
    return state.roster.find((entry) => entry.connId === connId);
  }

  function rosterOnline(playerId: number): boolean {
    return state.roster.find((entry) => entry.playerId === playerId)?.online || false;
  }

  function summarizeDate(game: Game, playerId: number, withDisaster: boolean): DateSummary {
    const date = game.dates[playerId];

    return {
      playerId,
      name: game.players[playerId].name,
      charms: date ? date.charms.map((played) => ({ card: { ...played.card }, fills: [...played.fills] })) : [],
      disaster:
        withDisaster && date && date.disaster
          ? { card: { ...date.disaster.card }, fills: [...date.disaster.fills] }
          : null
    };
  }

  function buildPlayerView(game: Game, playerId: number): PlayerView {
    const you = game.players[playerId];
    const players = game.players.map((player) => ({
      id: player.id,
      name: player.name,
      points: player.points,
      online: rosterOnline(player.id)
    }));
    const dates: DateSummary[] = [];
    const status: StepStatus[] = [];

    if (game.phase === 'build') {
      for (const pid of game.buildOrder) {
        const done = Boolean(game.dates[pid]);
        status.push({ playerId: pid, name: game.players[pid].name, done, targetName: null });

        if (done) {
          dates.push(summarizeDate(game, pid, false));
        }
      }
    } else if (game.phase === 'sabotage') {
      for (const pid of game.sabotageOrder) {
        const targetId = leftNeighbour(game, pid);
        const targetDate = game.dates[targetId];
        status.push({
          playerId: pid,
          name: game.players[pid].name,
          done: Boolean(targetDate && targetDate.disaster),
          targetName: game.players[targetId].name
        });
      }

      for (const pid of game.buildOrder) {
        dates.push(summarizeDate(game, pid, false));
      }
    } else {
      for (const pid of game.buildOrder) {
        dates.push(summarizeDate(game, pid, true));
      }
    }

    const target =
      game.phase === 'sabotage'
        ? (() => {
            const targetId = leftNeighbour(game, playerId);
            const targetDate = game.dates[targetId];

            return targetDate
              ? { id: targetId, name: game.players[targetId].name, charms: targetDate.charms }
              : null;
          })()
        : null;

    return {
      revision: state.revision,
      phase: game.phase,
      round: game.round,
      goal: game.goal,
      players,
      judgeId: game.judge,
      you: { id: playerId, name: you.name, isJudge: playerId === game.judge },
      yourTurn: game.phase !== 'result' && canAct(game, playerId),
      hand: cloneHand(you.hand),
      status,
      dates,
      target,
      winner: game.result
        ? {
            playerId: game.result.winnerId,
            name: game.players[game.result.winnerId].name,
            disaster: game.result.disaster
          }
        : null,
      gameOver: game.gameOver
    };
  }

  function lobbyView(entry: RosterEntry): PlayerView {
    return {
      revision: state.revision,
      phase: 'lobby',
      round: 0,
      goal: targetGoal(),
      players: state.roster.map((rosterEntry) => ({
        id: rosterEntry.playerId,
        name: rosterEntry.name,
        points: 0,
        online: rosterEntry.online
      })),
      judgeId: -1,
      you: { id: entry.playerId, name: entry.name, isJudge: false },
      yourTurn: false,
      hand: { charms: [], disasters: [] },
      status: [],
      dates: [],
      target: null,
      winner: null,
      gameOver: false
    };
  }

  function broadcastViews(persist = true): void {
    const host = state.host;

    if (!host) {
      return;
    }

    for (const entry of state.roster) {
      if (!entry.online) {
        continue;
      }

      host.send(entry.connId, {
        type: 'view',
        view: state.game ? buildPlayerView(state.game, entry.playerId) : lobbyView(entry)
      });
    }

    if (persist) {
      saveHostSession();
    }
  }

  let hostSyncTimer: number | null = null;

  /** Re-sends the current views periodically so a phone that missed a message can catch up. */
  function startHostSync(): void {
    stopHostSync();
    hostSyncTimer = window.setInterval(() => {
      if (state.mode === 'host' && state.host && state.hostReady) {
        broadcastViews(false);
      }
    }, 2500);
  }

  function stopHostSync(): void {
    if (hostSyncTimer !== null) {
      window.clearInterval(hostSyncTimer);
      hostSyncTimer = null;
    }
  }

  /** Persists the room so a TV refresh can restore it: same code, same game. */
  function saveHostSession(): void {
    writeSession(HOST_SESSION_KEY, {
      code: state.hostCode,
      revision: state.revision,
      roster: state.roster.map((entry) => ({ name: entry.name, playerId: entry.playerId })),
      game: state.game
    });
  }

  function isRestorableGame(value: unknown): value is Game {
    if (!value || typeof value !== 'object') {
      return false;
    }

    const game = value as Partial<Game>;

    return (
      Array.isArray(game.players) &&
      game.players.length >= 3 &&
      game.players.every(
        (player) =>
          player &&
          typeof player.name === 'string' &&
          !!player.hand &&
          Array.isArray(player.hand.charms) &&
          Array.isArray(player.hand.disasters)
      ) &&
      Array.isArray(game.buildOrder) &&
      typeof game.goal === 'number' &&
      (game.phase === 'build' || game.phase === 'sabotage' || game.phase === 'judge' || game.phase === 'result')
    );
  }

  function handleJoin(connId: string, rawName: string): void {
    const name = rawName.trim().slice(0, 24);
    const host = state.host;

    if (!host || !name) {
      return;
    }

    const normalized = name.toLowerCase();
    const returning = state.roster.find(
      (entry) => entry.name.toLowerCase() === normalized
    );

    if (returning) {
      returning.connId = connId;
      returning.name = name;
      returning.online = true;
      host.send(connId, { type: 'welcome', playerId: returning.playerId });
      state.revision += 1;
      broadcastViews();
      renderApp();
      return;
    }

    if (state.game) {
      host.send(connId, { type: 'rejected', reason: 'The game already started — wait for the rematch.' });
      return;
    }

    if (state.roster.some((entry) => entry.online && entry.name.toLowerCase() === normalized)) {
      host.send(connId, { type: 'rejected', reason: 'That name is already taken in this room.' });
      return;
    }

    if (state.roster.length >= 8) {
      host.send(connId, { type: 'rejected', reason: 'The room is full (8 players max).' });
      return;
    }

    const entry: RosterEntry = { connId, name, playerId: state.roster.length, online: true };
    state.roster.push(entry);
    host.send(connId, { type: 'welcome', playerId: entry.playerId });
    state.revision += 1;
    broadcastViews();
    renderApp();
  }

  function cardsFromHand(
    hand: Card[],
    cardIds: unknown,
    fills: unknown
  ): PlayedCard[] | null {
    if (!Array.isArray(cardIds)) {
      return null;
    }

    const unique = new Set<string>(cardIds as string[]);

    if (unique.size !== cardIds.length) {
      return null;
    }

    const out: PlayedCard[] = [];

    for (const id of cardIds) {
      if (typeof id !== 'string') {
        return null;
      }

      const card = hand.find((candidate) => candidate.id === id);

      if (!card) {
        return null;
      }

      const raw = fills && (fills as Record<string, unknown>)[id];
      const values = Array.isArray(raw) ? (raw as unknown[]).map((value) => String(value ?? '').slice(0, 90)) : [];
      out.push({ card: { ...card }, fills: values });
    }

    return out;
  }

  function handleHostMessage(connId: string, msg: any): void {
    if (!msg || typeof msg !== 'object') {
      return;
    }

    if (msg.type === 'join') {
      handleJoin(connId, typeof msg.name === 'string' ? msg.name : '');
      return;
    }

    const entry = rosterByConn(connId);
    const game = state.game;

    if (!entry || !game) {
      return;
    }

    if (msg.type === 'build') {
      if (game.phase !== 'build' || !canAct(game, entry.playerId)) {
        return;
      }

      const cards = cardsFromHand(game.players[entry.playerId].hand.charms, msg.cardIds, msg.fills);

      if (!cards || cards.length !== 2) {
        return;
      }

      submitBuild(game, entry.playerId, cards);
    } else if (msg.type === 'sabotage') {
      if (game.phase !== 'sabotage' || !canAct(game, entry.playerId) || typeof msg.cardId !== 'string') {
        return;
      }

      const cards = cardsFromHand(game.players[entry.playerId].hand.disasters, [msg.cardId], {
        [msg.cardId]: msg.fills
      });

      if (!cards || cards.length !== 1) {
        return;
      }

      submitSabotage(game, entry.playerId, cards[0]);
    } else if (msg.type === 'judge-pick') {
      if (game.phase !== 'judge' || entry.playerId !== game.judge) {
        return;
      }

      const target = Number(msg.playerId);

      if (!game.buildOrder.includes(target)) {
        return;
      }

      pickWinner(game, target);
    } else {
      return;
    }

    state.revision += 1;
    broadcastViews();
    renderApp();
  }

  function wireHost(host: HostNet): void {
    host.onReady = (code) => {
      state.hostCode = code;
      state.hostReady = true;
      saveHostSession();
      broadcastViews();
      renderApp();
    };
    host.onError = (message) => {
      state.netError = message;
      renderApp();
    };
    host.onMessage = (connId, msg) => handleHostMessage(connId, msg);
    host.onLeave = (connId) => {
      const entry = rosterByConn(connId);

      if (entry && entry.online) {
        entry.online = false;
        state.revision += 1;
        broadcastViews();
        renderApp();
      }
    };
  }

  function startHosting(): void {
    closeNet();
    state.mode = 'host';
    state.netError = '';
    state.roster = [];
    state.revision = 0;

    if (typeof Peer === 'undefined') {
      state.netError = 'Could not load the connection library — check your internet and reload the page.';
      renderApp();
      return;
    }

    const host = new HostNet();
    state.host = host;
    wireHost(host);
    host.start();
    startHostSync();
    renderApp();
  }

  /** TV refresh recovery: reopen the same room code with the game restored. */
  function resumeHosting(saved: {
    code: string;
    revision: number;
    roster: Array<{ name: string; playerId: number }>;
    game: unknown;
  }): void {
    closeNet();
    state.mode = 'host';
    state.netError = '';

    if (typeof Peer === 'undefined') {
      state.netError = 'Could not load the connection library — check your internet and reload the page.';
      renderApp();
      return;
    }

    if (isRestorableGame(saved.game)) {
      state.game = saved.game;
      state.game.simultaneous = true;
      state.revision = Number(saved.revision) || 1;
    } else {
      state.game = null;
      state.revision = 1;
    }

    state.roster = (Array.isArray(saved.roster) ? saved.roster : [])
      .slice(0, 8)
      .map((entry, index) => ({
        connId: '',
        name: String(entry && entry.name ? entry.name : `Player ${index + 1}`).slice(0, 24),
        playerId: index,
        online: false
      }));

    const host = new HostNet();
    state.host = host;
    wireHost(host);
    host.start(saved.code);
    startHostSync();
    renderApp();
  }

  function hostStart(): void {
    if (!state.host || state.game || state.roster.length < 3) {
      return;
    }

    try {
      state.game = createGame(
        state.roster.map((entry) => entry.name),
        targetGoal(),
        state.expansions,
        true
      );
    } catch (err) {
      state.netError = err instanceof Error ? err.message : 'Could not start the game.';
      renderApp();
      return;
    }

    state.revision += 1;
    broadcastViews();
    renderApp();
    focusHeading();
  }

  function hostNextRound(): void {
    const game = state.game;

    if (!game) {
      return;
    }

    startNextRound(game);
    state.revision += 1;
    broadcastViews();
    renderApp();
    focusHeading();
  }

  function hostAgain(): void {
    if (!state.host) {
      return;
    }

    state.game = null;
    clearTurnState();
    state.revision += 1;
    broadcastViews();
    renderApp();
    focusHeading();
  }

  /* Client-side networking --------------------------------------------------- */

  function handleClientMessage(msg: any): void {
    if (!msg || typeof msg !== 'object') {
      return;
    }

    if (msg.type === 'welcome') {
      state.myId = Number(msg.playerId);
      state.connecting = false;
      state.netError = '';
      writeSession(PHONE_SESSION_KEY, { code: state.joinCode, name: state.joinName.trim() });
      renderApp();
      return;
    }

    if (msg.type === 'rejected') {
      state.connecting = false;
      state.netError = String(msg.reason || 'You cannot join this game.');

      try {
        window.sessionStorage.removeItem(PHONE_SESSION_KEY);
      } catch {
        // Ignore.
      }

      try {
        state.client?.close();
      } catch {
        // Already closed.
      }
      state.client = null;
      renderApp();
      return;
    }

    if (msg.type === 'view' && msg.view) {
      const view = msg.view as PlayerView;

      if (typeof view.revision !== 'number') {
        return;
      }

      // Heartbeat updates carry the same revision; skip re-rendering (and
      // stealing focus from a half-filled blank) when nothing changed.
      if (state.view && state.view.revision === view.revision) {
        return;
      }

      const key = `${view.phase}:${view.round}:${view.hand.charms.map((card) => card.id).join(',')}:${view.hand.disasters
        .map((card) => card.id)
        .join(',')}`;

      if (key !== state.viewKey) {
        clearTurnState();
        state.viewKey = key;
      }

      state.view = view;
      state.connecting = false;
      state.netError = '';
      renderApp();
    }
  }

  function startJoining(): void {
    closeNet();
    state.mode = 'join';

    const code = sanitizeCode(state.joinCode);
    const name = state.joinName.trim().slice(0, 24);

    if (!code || !name) {
      state.netError = 'Enter the room code and your name.';
      renderApp();
      return;
    }

    if (typeof Peer === 'undefined') {
      state.netError = 'Could not load the connection library — check your internet and reload the page.';
      renderApp();
      return;
    }

    state.joinCode = code;
    state.connecting = true;
    state.netError = '';
    state.view = null;
    state.viewKey = '';
    state.myId = null;

    const client = new ClientNet();
    state.client = client;

    client.onOpen = () => {
      client.send({ type: 'join', name });
    };
    client.onMessage = (msg) => handleClientMessage(msg);
    client.onDown = (message) => {
      state.connecting = false;
      state.netError = message;
      state.view = null;
      state.viewKey = '';
      state.client = null;
      state.myId = null;
      renderApp();
    };

    client.connect(code);
    renderApp();
  }

  function closeNet(): void {
    stopHostSync();
    try {
      state.host?.destroy();
    } catch {
      // Best effort.
    }

    try {
      state.client?.close();
    } catch {
      // Best effort.
    }

    clearSessions();
    state.host = null;
    state.client = null;
    state.roster = [];
    state.hostCode = '';
    state.hostReady = false;
    state.view = null;
    state.viewKey = '';
    state.myId = null;
    state.connecting = false;
  }

  /* Phone actions ------------------------------------------------------------ */

  function phoneToggleSelection(cardId: string, limit: number, kindLabel: string): void {
    const existing = state.selection.indexOf(cardId);

    if (existing !== -1) {
      state.selection.splice(existing, 1);
      state.notice = '';
      renderApp();
      focusCard(cardId);
      return;
    }

    if (state.selection.length >= limit) {
      state.notice = `You can only pick ${limit} ${kindLabel} card${limit === 1 ? '' : 's'}. Deselect one first.`;
      renderApp();
      focusCard(cardId);
      return;
    }

    state.selection.push(cardId);
    state.notice = '';
    renderApp();
    focusCard(cardId);
  }

  function phoneSubmitBuild(): void {
    const view = state.view;

    if (!view || view.phase !== 'build' || !view.yourTurn || state.selection.length !== 2) {
      return;
    }

    const fills: Record<string, string[]> = {};

    for (const cardId of state.selection) {
      fills[cardId] = [...(state.fills[cardId] || [])];
    }

    state.client?.send({ type: 'build', cardIds: [...state.selection], fills });
    clearTurnState();
    renderApp();
  }

  function phoneSubmitSabotage(): void {
    const view = state.view;

    if (!view || view.phase !== 'sabotage' || !view.yourTurn || state.selection.length !== 1) {
      return;
    }

    const cardId = state.selection[0];

    state.client?.send({ type: 'sabotage', cardId, fills: [...(state.fills[cardId] || [])] });
    clearTurnState();
    renderApp();
  }

  /* Local actions ------------------------------------------------------------ */

  function toggleSelection(cardId: string, limit: number, kindLabel: string): void {
    const existing = state.selection.indexOf(cardId);

    if (existing !== -1) {
      state.selection.splice(existing, 1);
      state.notice = '';
      renderApp();
      focusCard(cardId);
      return;
    }

    if (state.selection.length >= limit) {
      state.notice = `You can only pick ${limit} ${kindLabel} card${limit === 1 ? '' : 's'}. Deselect one first.`;
      renderApp();
      focusCard(cardId);
      return;
    }

    state.selection.push(cardId);
    state.notice = '';
    renderApp();
    focusCard(cardId);
  }

  function setExpansions(ids: string[]): void {
    const enabled = new Set(ids);
    state.expansions = ALL_EXPANSION_IDS.filter((id) => enabled.has(id));
    saveExpansions(state.expansions);
    renderApp();
  }

  function startGame(): void {
    const names = state.names
      .slice(0, state.setupCount)
      .map((name, index) => name.trim() || DEFAULT_NAMES[index]);

    state.game = createGame(names, targetGoal(), state.expansions);
    clearTurnState();
    renderApp();
    focusHeading();
  }

  function resetToSetup(): void {
    state.game = null;
    clearTurnState();
    renderApp();
    focusHeading();
  }

  function selectedPlayedCards(game: Game, cards: Card[]): PlayedCard[] {
    return state.selection
      .map((cardId) => cards.find((card) => card.id === cardId))
      .filter((card): card is Card => Boolean(card))
      .map((card) => ({
        card,
        fills: [...fillsFor(card)]
      }));
  }

  /* Events ------------------------------------------------------------------- */

  function handleClick(event: MouseEvent): void {
    const target = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-action]') : null;

    if (!target) {
      return;
    }

    const action = target.dataset.action;
    const game = state.game;

    if (action === 'go-home') {
      closeNet();
      state.game = null;
      state.netError = '';
      clearTurnState();
      state.mode = 'home';
      renderApp();
      focusHeading();
      return;
    }

    if (action === 'local-open') {
      closeNet();
      state.mode = 'local';
      state.game = null;
      state.netError = '';
      clearTurnState();
      renderApp();
      focusHeading();
      return;
    }

    if (action === 'host-open') {
      startHosting();
      return;
    }

    if (action === 'join-open') {
      closeNet();
      state.mode = 'join';
      state.netError = '';
      state.view = null;
      renderApp();
      return;
    }

    if (action === 'host-start') {
      hostStart();
      return;
    }

    if (action === 'host-next-round') {
      hostNextRound();
      return;
    }

    if (action === 'host-again') {
      hostAgain();
      return;
    }

    if (action === 'host-quit') {
      const shouldQuit = window.confirm('End this game and close the room?');

      if (shouldQuit) {
        closeNet();
        state.game = null;
        state.mode = 'home';
        renderApp();
        focusHeading();
      }

      return;
    }

    if (action === 'join-connect') {
      startJoining();
      return;
    }

    if (action === 'leave-room') {
      if (!window.confirm('Leave the room?')) {
        return;
      }

      closeNet();
      state.mode = 'home';
      state.netError = '';
      renderApp();
      focusHeading();
      return;
    }

    if (action === 'phone-submit-build') {
      phoneSubmitBuild();
      return;
    }

    if (action === 'phone-submit-sabotage') {
      phoneSubmitSabotage();
      return;
    }

    if (action === 'phone-pick-winner') {
      const playerId = Number(target.dataset.playerId);

      if (Number.isInteger(playerId)) {
        state.client?.send({ type: 'judge-pick', playerId });
      }

      return;
    }

    if (action === 'set-count') {
      const count = Number(target.dataset.count);

      if (count >= 3 && count <= 8) {
        state.setupCount = count;
        renderApp();
      }

      return;
    }

    if (action === 'toggle-expansion') {
      const expansionId = target.dataset.expansion;

      if (!expansionId || !ALL_EXPANSION_IDS.includes(expansionId)) {
        return;
      }

      const next = state.expansions.includes(expansionId)
        ? state.expansions.filter((id) => id !== expansionId)
        : [...state.expansions, expansionId];

      setExpansions(next);
      focusExpansion(expansionId);
      return;
    }

    if (action === 'select-all-expansions') {
      setExpansions(ALL_EXPANSION_IDS);
      focusExpansion(ALL_EXPANSION_IDS[0]);
      return;
    }

    if (action === 'core-only') {
      setExpansions(['core']);
      focusExpansion('core');
      return;
    }

    if (action === 'select-card') {
      const cardId = target.dataset.cardId;

      if (!cardId) {
        return;
      }

      // Phones pick from their own view payload — no local game object exists,
      // so this must be handled before the `if (!game)` guard below.
      if (state.mode === 'join' && state.view) {
        const limit = state.view.phase === 'build' ? 2 : 1;
        phoneToggleSelection(cardId, limit, state.view.phase === 'build' ? 'Charm' : 'Red Flag');
        return;
      }

      if (!game) {
        return;
      }

      if (game.phase === 'build') {
        toggleSelection(cardId, 2, 'Charm');
      } else if (game.phase === 'sabotage') {
        toggleSelection(cardId, 1, 'Red Flag');
      }

      return;
    }

    if (action === 'start-game') {
      startGame();
      return;
    }

    if (!game) {
      return;
    }

    if (action === 'reveal') {
      revealHand(game);
      clearTurnState();
      renderApp();
      focusHeading();
      return;
    }

    if (action === 'submit-build') {
      const playerId = currentActor(game);
      const player = game.players[playerId];
      const cards = selectedPlayedCards(game, player.hand.charms);

      if (cards.length === 2) {
        submitBuild(game, playerId, cards);
        clearTurnState();
        renderApp();
        focusHeading();
      }

      return;
    }

    if (action === 'submit-sabotage') {
      const playerId = currentActor(game);
      const player = game.players[playerId];
      const cards = selectedPlayedCards(game, player.hand.disasters);

      if (cards.length === 1) {
        submitSabotage(game, playerId, cards[0]);
        clearTurnState();
        renderApp();
        focusHeading();
      }

      return;
    }

    if (action === 'pick-winner') {
      const playerId = Number(target.dataset.playerId);

      if (Number.isInteger(playerId)) {
        pickWinner(game, playerId);
        clearTurnState();
        renderApp();
        focusHeading();
      }

      return;
    }

    if (action === 'next-round') {
      startNextRound(game);
      clearTurnState();
      renderApp();
      focusHeading();
      return;
    }

    if (action === 'play-again') {
      resetToSetup();
      return;
    }

    if (action === 'quit') {
      const shouldQuit = window.confirm('End this game and return to setup?');

      if (shouldQuit) {
        resetToSetup();
      }
    }
  }

  function handleInput(event: Event): void {
    const target = event.target;

    if (!(target instanceof HTMLInputElement)) {
      return;
    }

    const joinCode = target.dataset.joinCode;

    if (joinCode !== undefined) {
      const next = sanitizeCode(target.value);

      if (next !== target.value) {
        target.value = next;
      }

      state.joinCode = next;
      refreshJoinButton();
      return;
    }

    if (target.dataset.joinName !== undefined) {
      state.joinName = target.value;
      refreshJoinButton();
      return;
    }

    const nameIndex = target.dataset.nameIndex;

    if (nameIndex !== undefined) {
      state.names[Number(nameIndex)] = target.value;
      return;
    }

    if (target.dataset.goal !== undefined) {
      state.goalInput = target.value;
      return;
    }

    const cardId = target.dataset.fillCard;
    const fillIndex = Number(target.dataset.fillIndex);

    if (cardId && Number.isInteger(fillIndex)) {
      const fills = state.fills[cardId] || [];
      fills[fillIndex] = target.value;
      state.fills[cardId] = fills;
    }
  }

  function renderApp(): void {
    if (!screen) {
      return;
    }

    screen.classList.toggle('screen--host', state.mode === 'host');
    screen.classList.toggle('screen--local', state.mode === 'local');

    if (state.mode === 'home') {
      screen.innerHTML = renderHome();
      return;
    }

    if (state.mode === 'local') {
      screen.innerHTML = state.game ? renderGame(state.game) : renderSetup();
      return;
    }

    if (state.mode === 'host') {
      screen.innerHTML = renderHost();
      return;
    }

    screen.innerHTML = renderJoin();
  }

  if (screen) {
    screen.addEventListener('click', handleClick);
    screen.addEventListener('input', handleInput);
    renderApp();

    // Refresh recovery: a phone jumps straight back into its room; the TV
    // reopens the same room with the game exactly where it was.
    if (resumeHost) {
      resumeHosting(resumeHost);
    } else if (autoRejoin && state.joinCode && state.joinName.trim()) {
      startJoining();
    }

    // While the TV hosts a live room, warn before the tab is closed or refreshed.
    window.addEventListener('beforeunload', (event) => {
      if (state.mode === 'host' && state.host && state.hostReady) {
        event.preventDefault();
        event.returnValue = '';
      }
    });
  }
}
