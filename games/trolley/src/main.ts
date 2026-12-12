namespace Trolley {
  type Mode = 'home' | 'host' | 'join';

  interface RosterEntry {
    connId: string;
    name: string;
    playerId: number;
    online: boolean;
  }

  interface AppState {
    mode: Mode;
    // Host (shared screen)
    host: HostNet | null;
    hostCode: string;
    hostReady: boolean;
    roster: RosterEntry[];
    revision: number;
    game: Game | null;
    netError: string;
    expansions: string[];
    // Player (phone)
    client: ClientNet | null;
    joinCode: string;
    joinName: string;
    connecting: boolean;
    myId: number | null;
    view: PlayerView | null;
    netErrorPhone: string;
  }

  const HOST_SESSION_KEY = 'trolley-host';
  const PHONE_SESSION_KEY = 'trolley-phone';
  const EXPANSION_STORAGE_KEY = 'trolley-expansions';
  const MAX_PLAYERS = 10;
  const TROLLEY_ROLL_DELAY_MS = 150;
  const TROLLEY_ROLL_MS = 5600;
  const TROLLEY_CRASH_DELAY_MS = 5050;
  const TROLLEY_CRASH_MS = 1600;
  const RESULT_HOLD_MS = 5000;
  const RESULT_ADVANCE_MS =
    Math.max(
      TROLLEY_ROLL_DELAY_MS + TROLLEY_ROLL_MS,
      TROLLEY_CRASH_DELAY_MS + TROLLEY_CRASH_MS
    ) + RESULT_HOLD_MS;

  let resultTimer: any = null;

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

          if (valid.length > 0) {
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
    host: null,
    hostCode: '',
    hostReady: false,
    roster: [],
    revision: 0,
    game: null,
    netError: '',
    expansions: readSavedExpansions(),
    client: null,
    joinCode: '',
    joinName: '',
    connecting: false,
    myId: null,
    view: null,
    netErrorPhone: ''
  };

  // A "join" query parameter (e.g. from a scanned QR code) jumps straight in.
  // Session storage lets a refreshed tab pick up where it was: phones auto-rejoin
  // their room, and the shared screen reopens the room with the game intact.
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

  /** Keeps the join button's disabled state in sync without re-rendering (which
   * would steal focus while typing). Called from both join input handlers. */
  function refreshJoinButton(): void {
    const button = screen?.querySelector<HTMLButtonElement>('[data-action="join-connect"]');

    if (button) {
      button.disabled = !(state.joinCode && state.joinName.trim());
    }
  }

  function focusHeading(): void {
    const heading = document.querySelector<HTMLElement>('.phase-heading');

    if (heading) {
      heading.focus();
    }
  }

  /* Home -------------------------------------------------------------------- */

  function renderHome(): string {
    return `
      <div class="shell home-shell">
        <header class="hero">
          <p class="hero__eyebrow"><span class="pulse-dot"></span> Party game</p>
          <h1 class="hero__title" id="home-title"><span>Train</span> of Consequen<span class="hero__title-drip">ces</span></h1>
          <div class="home-train" aria-hidden="true">${trolleySprite()}</div>
        </header>

        <section class="panel home-panel" aria-label="Game options">
          <div class="home-panel__choices">
            <div class="conductor-sprite" aria-hidden="true">${conductorSprite()}</div>
            <div class="mode-grid">
              <button type="button" class="mode-card" data-action="host-open">
                <span class="mode-card__copy">
                  <strong>Host a room</strong>
                  <span>Best on a TV or computer — 3–10 players</span>
                </span>
                <span class="mode-card__arrow" aria-hidden="true">→</span>
              </button>
              <button type="button" class="mode-card" data-action="join-open">
                <span class="mode-card__copy">
                  <strong>Join with a code</strong>
                  <span>Use the code shown on the main screen</span>
                </span>
                <span class="mode-card__arrow" aria-hidden="true">→</span>
              </button>
            </div>
          </div>

          ${state.netError ? `<p class="notice" role="status">${escapeHtml(state.netError)}</p>` : ''}
        </section>
      </div>
    `;
  }

  /* Host (shared screen) ----------------------------------------------------- */

  function renderHost(): string {
    if (!state.game) {
      return renderHostLobby();
    }

    const game = state.game;

    if (game.phase === 'good') {
      return renderHostFrame(game, renderHostGood(game));
    }

    if (game.phase === 'bad') {
      return renderHostFrame(game, renderHostBad(game));
    }

    if (game.phase === 'choice') {
      return renderHostFrame(game, renderHostChoice(game));
    }

    if (game.phase === 'result') {
      return renderHostFrame(game, renderHostResult(game));
    }

    return renderHostFrame(game, renderHostGameover(game));
  }

  function renderExpansionToggles(): string {
    const enabled = new Set(state.expansions);

    return EXPANSIONS.map((expansion) => {
      const isOn = enabled.has(expansion.id);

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
            <span class="expansion-toggle__meta">${expansion.good.length} good · ${expansion.bad.length} bad</span>
          </span>
          <span class="switch" aria-hidden="true"><span class="switch__thumb"></span></span>
        </button>
      `;
    }).join('');
  }

  function setExpansions(ids: string[]): void {
    const enabled = new Set(ids);
    state.expansions = ALL_EXPANSION_IDS.filter((id) => enabled.has(id));
    saveExpansions(state.expansions);
    renderApp();
  }

  function renderHostLobby(): string {
    const online = state.roster.filter((entry) => entry.online);
    const catalog = cardsFor(state.expansions);
    const packsReady = catalog.good.length > 0 && catalog.bad.length > 0;
    const canStart = online.length >= 3 && packsReady;
    const url = joinUrl();
    const qr = state.hostReady
      ? qrSvg(`${url}${url.includes('?') ? '&' : '?'}join=${state.hostCode}`)
      : '';

    return `
      <div class="shell">
        <header class="game-bar">
          <button type="button" class="wordmark" data-action="go-home" title="Back to all modes">
            <span>Train</span> of Consequences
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
            ${qr ? `<div class="qr-box" aria-hidden="true">${qr}</div>` : ''}
          </div>

          <div class="room-panel__lobby">
            <p class="eyebrow">Players <span aria-live="polite">(${online.length})</span></p>
            ${
              state.roster.length > 0
                ? `<div class="lobby-chips">${state.roster
                    .map(
                      (entry) =>
                        `<span class="player-chip${entry.online ? '' : ' is-offline'}">${escapeHtml(entry.name)}</span>`
                    )
                    .join('')}</div>`
                : '<p class="muted">No one yet — phones join here the moment they enter the code.</p>'
            }
          </div>
        </section>

        <div class="host-settings-grid">
          <section class="panel expansions-panel" aria-labelledby="packs-title">
            <div class="expansions-panel__head">
              <div>
                <p class="eyebrow" id="packs-title">Card packs</p>
                <h2>Build the deck</h2>
                <p class="expansions-panel__summary" aria-live="polite">
                  <strong>${catalog.good.length}</strong> good ·
                  <strong>${catalog.bad.length}</strong> bad cards
                </p>
              </div>
            </div>

            <div class="expansion-grid">${renderExpansionToggles()}</div>

            ${packsReady ? '' : '<p class="expansions-panel__hint is-warning">Switch on at least one pack.</p>'}
          </section>

          <section class="panel setup-panel">
            <div class="setup-panel__head">
              <div>
                <p class="eyebrow">Ready to play</p>
                <h2>Start the game</h2>
              </div>
              <span class="player-count-label">${online.length} players</span>
            </div>
            <button
              type="button"
              class="btn btn--primary btn--wide"
              data-action="host-start"
              ${canStart ? '' : 'disabled'}
            >
              Start the round
              <span aria-hidden="true">→</span>
            </button>
            <p class="setup-panel__hint">
              ${
                canStart
                  ? 'The first Conductor is chosen at random. Phones get their cards the moment you start.'
                  : packsReady
                    ? 'Waiting for at least 3 players to join.'
                    : 'Switch on at least one card pack above.'
              }
            </p>
          </section>
        </div>
      </div>
    `;
  }

  function renderHostFrame(game: Game, content: string): string {
    const conductor = game.players[game.conductorPos];

    return `
      <header class="game-bar">
        <button type="button" class="wordmark" data-action="host-quit" title="End the game">
          <span>Train</span> of Consequences
        </button>
        <div class="game-bar__meta">
          <span class="meta-pill">Room <strong>${escapeHtml(state.hostCode)}</strong></span>
          <span class="meta-pill">Round <strong>${game.round}</strong></span>
          <span class="meta-pill">Conductor <strong>${escapeHtml(conductor.name)}</strong></span>
          <span class="meta-pill">First to <strong>${game.goal}</strong></span>
        </div>
      </header>
      ${renderScoreboard(game)}
      <div class="game-main">${content}</div>
      <p class="game-foot">Everyone plays from their phone — this screen is the trolley.</p>
    `;
  }

  function playerName(game: Game, playerId: number): string {
    return game.players.find((player) => player.id === playerId)?.name || '?';
  }

  function renderScoreboard(game: Game): string {
    const conductor = conductorId(game);

    return `
      <div class="score-strip" aria-label="Scores">
        ${game.players
          .map(
            (player) => `
              <div class="score${player.id === conductor ? ' score--judge' : ''}${
                player.points >= game.goal ? ' score--winner' : ''
              }">
                <span class="score__name">${escapeHtml(player.name)}</span>
                <span class="score__points">${player.points}</span>
                ${player.id === conductor ? '<span class="score__tag">Conductor</span>' : ''}
              </div>
            `
          )
          .join('')}
      </div>
    `;
  }

  function renderTeamsBar(game: Game): string {
    const teamChip = (track: Track) => `
      <div class="team-chip team-chip--${track.toLowerCase()}">
        <span class="team-chip__label">Team ${track}</span>
        <span class="team-chip__members">${game.teams[track]
          .map((playerId) => escapeHtml(playerName(game, playerId)))
          .join(', ')}</span>
      </div>
    `;

    return `
      <div class="teams-bar">
        ${teamChip('A')}
        <span class="teams-vs" aria-hidden="true">vs</span>
        ${teamChip('B')}
      </div>
    `;
  }

  function renderTrackCard(card: Card, kind: 'good' | 'bad'): string {
    return `
      <div class="played played--${kind}">
        <span class="played__label">${kind === 'good' ? 'Good' : '🚩 Bad'}</span>
        <p>${escapeHtml(card.text)}</p>
      </div>
    `;
  }

  function trolleySprite(): string {
    return `
      <svg viewBox="0 0 190 120" aria-hidden="true">
        <defs>
          <linearGradient id="trainBoiler" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#ffe89a"/>
            <stop offset="1" stop-color="#f4ad35"/>
          </linearGradient>
          <linearGradient id="trainCab" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#ffdc70"/>
            <stop offset="1" stop-color="#ef9a2c"/>
          </linearGradient>
        </defs>
        <g class="steam-cloud" fill="#dbeeff">
          <circle cx="18" cy="23" r="10" opacity=".6"/>
          <circle cx="30" cy="16" r="12" opacity=".75"/>
          <circle cx="44" cy="22" r="9" opacity=".55"/>
        </g>
        <path d="M24 82h132l20 12-10 10H30z" fill="#22314f"/>
        <path d="M33 87h132l10 7H35z" fill="#e0455e"/>
        <path d="M34 28h48v52H29V40q0-12 5-12Z" fill="url(#trainCab)" stroke="#22314f" stroke-width="5" stroke-linejoin="round"/>
        <path d="M29 26h58v9H27z" fill="#22314f"/>
        <rect x="42" y="38" width="27" height="23" rx="4" fill="#bfe3ff" stroke="#22314f" stroke-width="4"/>
        <path d="M48 38v23" stroke="#fff" stroke-width="2" opacity=".75"/>
        <path d="M81 43q0-18 17-18h37q18 0 18 18v27H80z" fill="url(#trainBoiler)" stroke="#22314f" stroke-width="5"/>
        <path d="M107 26V15h15l5 13" fill="#22314f" stroke="#22314f" stroke-width="4" stroke-linejoin="round"/>
        <path d="M103 18h18v6h-18z" fill="#e0455e" stroke="#22314f" stroke-width="3"/>
        <path d="M82 48h68" stroke="#fff4cc" stroke-width="4" stroke-linecap="round" opacity=".8"/>
        <path d="M149 52h15q7 0 7 8v14h-22z" fill="#e0455e" stroke="#22314f" stroke-width="4"/>
        <circle cx="160" cy="63" r="6" fill="#fff0a8" stroke="#22314f" stroke-width="3"/>
        <path d="m169 75 14 8-7 8-15-6z" fill="#c7d3e2" stroke="#22314f" stroke-width="4" stroke-linejoin="round"/>
        <g class="trolley-wheel" transform="translate(54 91)">
          <circle r="15" fill="#22314f" stroke="#fff4cc" stroke-width="4"/>
          <g class="trolley-wheel__spokes" stroke="#bfe3ff" stroke-width="3" stroke-linecap="round">
            <path d="M0-9v18M-9 0h18M-6.4-6.4l12.8 12.8M6.4-6.4-6.4 6.4"/>
          </g>
          <circle r="4" fill="#ffd66b"/>
        </g>
        <g class="trolley-wheel" transform="translate(105 91)">
          <circle r="15" fill="#22314f" stroke="#fff4cc" stroke-width="4"/>
          <g class="trolley-wheel__spokes" stroke="#bfe3ff" stroke-width="3" stroke-linecap="round">
            <path d="M0-9v18M-9 0h18M-6.4-6.4l12.8 12.8M6.4-6.4-6.4 6.4"/>
          </g>
          <circle r="4" fill="#ffd66b"/>
        </g>
        <g class="trolley-wheel" transform="translate(151 91)">
          <circle r="15" fill="#22314f" stroke="#fff4cc" stroke-width="4"/>
          <g class="trolley-wheel__spokes" stroke="#bfe3ff" stroke-width="3" stroke-linecap="round">
            <path d="M0-9v18M-9 0h18M-6.4-6.4l12.8 12.8M6.4-6.4-6.4 6.4"/>
          </g>
          <circle r="4" fill="#ffd66b"/>
        </g>
      </svg>
    `;
  }

  /** The Conductor — cap, moustache, brass buttons. */
  function conductorSprite(): string {
    return `
      <img src="./conductor-icon.png" alt="" aria-hidden="true" />
    `;
  }

  /** The TV centrepiece: a "-<" junction — the trolley comes in from the left,
   * the track forks into branch A (top-right) and branch B (bottom-right), and
   * every played card sits at the end of its team's branch. On the verdict the
   * trolley rolls across the chosen side. */
  function renderTracks(game: Game, options?: { highlight?: Track | null; trolleyGo?: Track | null }): string {
    const showBad = game.phase === 'choice' || game.phase === 'result' || game.phase === 'gameover';
    const winner = options?.highlight || null;
    const rolling = options?.trolleyGo || null;

    const sceneCard = (card: Card, kind: 'good' | 'bad') => `
      <div class="scene-card scene-card--${kind}">
        <span class="scene-card__label">${kind === 'good' ? '★ Good' : '🚩 Bad'}</span>
        <p>${escapeHtml(card.text)}</p>
      </div>
    `;

    const branchCards = (track: Track) => {
      const cards = game.tracks[track].good.map((card) => sceneCard(card, 'good'));

      if (showBad && game.tracks[track].bad) {
        cards.push(sceneCard(game.tracks[track].bad as Card, 'bad'));
      }

      return cards.length > 0
        ? cards.join('')
        : '<div class="scene-card scene-card--empty"><p>Waiting for cards…</p></div>';
    };

    return `
      <div class="track-scene${winner ? ` track-scene--winner-${winner.toLowerCase()}` : ''}${rolling ? ` track-scene--roll-${rolling.toLowerCase()}` : ''}">
        <svg class="track-svg" viewBox="0 0 1200 480" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <ellipse cx="620" cy="444" rx="560" ry="20" fill="#22314f" opacity="0.07"/>
          <path d="M30 240 L520 240" stroke="#22314f" stroke-width="26" opacity="0.08" stroke-dasharray="5 24"/>
          <path d="M30 240 L520 240" stroke="#22314f" stroke-width="7" stroke-linecap="round"/>
          <g class="branch branch--a">
            <path d="M520 240 C 650 190 830 150 1130 118" stroke="#22314f" stroke-width="26" opacity="0.08" stroke-dasharray="5 24" fill="none"/>
            <path class="branch-rail" d="M520 240 C 650 190 830 150 1130 118" stroke="#22314f" stroke-width="7" fill="none" stroke-linecap="round"/>
          </g>
          <g class="branch branch--b">
            <path d="M520 240 C 650 290 830 330 1130 362" stroke="#22314f" stroke-width="26" opacity="0.08" stroke-dasharray="5 24" fill="none"/>
            <path class="branch-rail" d="M520 240 C 650 290 830 330 1130 362" stroke="#22314f" stroke-width="7" fill="none" stroke-linecap="round"/>
          </g>
          <circle cx="520" cy="240" r="15" fill="#fff" stroke="#22314f" stroke-width="6"/>
        </svg>
        <div class="scene-overlay">
          <div class="trolley-sprite">${trolleySprite()}</div>
          <div class="scene-track scene-track--a">
            <span class="scene-track__label scene-track__label--a">Track A · ${escapeHtml(
              game.teams.A.map((playerId) => playerName(game, playerId)).join(', ')
            )}</span>
            ${branchCards('A')}
          </div>
          <div class="scene-track scene-track--b">
            <span class="scene-track__label scene-track__label--b">Track B · ${escapeHtml(
              game.teams.B.map((playerId) => playerName(game, playerId)).join(', ')
            )}</span>
            ${branchCards('B')}
          </div>
        </div>
        ${
          winner
            ? `<p class="scene-caption">The trolley took Track ${winner} — Team ${winner} scores!</p>`
            : ''
        }
      </div>
    `;
  }

  function renderHostGood(game: Game): string {
    const locked = game.teams.A.concat(game.teams.B).filter((playerId) => game.goodPicks[playerId]).length;
    const total = game.teams.A.length + game.teams.B.length;

    return `
      <section class="phase">
        <div class="phase-head">
          <div>
            <p class="eyebrow">Round ${game.round} · Good cards</p>
            <h2 class="phase-heading" tabindex="-1">Everyone is building their track</h2>
            <p class="lead">Each player secretly picks one Good Card for their own team's track.</p>
          </div>
        </div>

        ${renderTeamsBar(game)}

        <div class="host-grid">
          ${[...game.teams.A, ...game.teams.B]
            .map((playerId) => {
              const done = Boolean(game.goodPicks[playerId]);
              const auto = game.autoPickedIds.includes(playerId);

              return `
                <article class="host-tile${done ? ' is-done' : ''}">
                  <header class="host-tile__head">
                    <h3>${escapeHtml(playerName(game, playerId))}</h3>
                    <span class="host-tile__status">${done ? (auto ? 'Auto-picked' : 'Locked in') : 'Picking…'}</span>
                  </header>
                </article>
              `;
            })
            .join('')}
        </div>

        <div class="action-bar">
          <p><strong>${locked}</strong> of <strong>${total}</strong> cards locked in.</p>
        </div>
      </section>
    `;
  }

  function renderHostBad(game: Game): string {
    const lockedTeams = (['A', 'B'] as Track[]).filter((team) => game.badPicks[team] !== null).length;

    return `
      <section class="phase">
        <div class="phase-head">
          <div>
            <p class="eyebrow">Round ${game.round} · Bad cards</p>
            <h2 class="phase-heading" tabindex="-1">Teams are sabotaging each other</h2>
            <p class="lead">Each team agrees on one Bad Card — it lands on the <strong>other</strong> team's track. Flags stay secret until both are in.</p>
          </div>
        </div>

        ${renderTeamsBar(game)}
        ${renderTracks(game)}

        <div class="action-bar">
          <p><strong>${lockedTeams}</strong> of <strong>2</strong> teams have planted their flag.</p>
        </div>
      </section>
    `;
  }

  function renderHostChoice(game: Game): string {
    const conductor = game.players[game.conductorPos];

    return `
      <section class="phase">
        <div class="phase-head">
          <div>
            <p class="eyebrow">Round ${game.round} · The choice</p>
            <h2 class="phase-heading" tabindex="-1">Conductor ${escapeHtml(conductor.name)} is choosing…</h2>
            <p class="lead">Read both tracks out loud. The Conductor picks from their phone.</p>
          </div>
        </div>

        ${renderTracks(game)}
      </section>
    `;
  }

  function renderHostResult(game: Game): string {
    const winners = game.roundWinners;
    const winnerTrack = game.winnerTrack;

    if (!winnerTrack) {
      return '';
    }

    return `
      <section class="phase">
        <div class="phase-head">
          <div>
            <p class="eyebrow">Round ${game.round} · The verdict</p>
            <h2 class="phase-heading" tabindex="-1">Track ${winnerTrack} wins!</h2>
            <p class="lead">Conductor ${escapeHtml(playerName(game, conductorId(game)))} sent the trolley down Track ${winnerTrack}.</p>
          </div>
        </div>

        ${renderTracks(game, { highlight: winnerTrack, trolleyGo: winnerTrack })}

        <div class="verdict-banner verdict-banner--${winnerTrack.toLowerCase()}">
          <span class="verdict-banner__sprite" aria-hidden="true">${conductorSprite()}</span>
          <div class="verdict-banner__copy">
            <strong>Team ${winnerTrack} scores!</strong>
            <p>${winners.map((playerId) => escapeHtml(playerName(game, playerId))).join(', ')} — the Conductor sits this one out.</p>
          </div>
          <span class="point-badge">+1</span>
        </div>

        <p class="setup-panel__hint">Next round starts 5 seconds after the crossing finishes.</p>
        <p class="setup-panel__hint">Next up as Conductor: ${escapeHtml(
          playerName(game, game.players[(game.conductorPos + 1) % game.players.length].id)
        )}.</p>
      </section>
    `;
  }

  function renderHostGameover(game: Game): string {
    const champions = game.players.filter((player) => player.points >= game.goal);
    const standings = [...game.players].sort((first, second) => second.points - first.points);
    const podium = standings.slice(0, 3);
    const rest = standings.slice(3);
    const medals = ['🥇', '🥈', '🥉'];
    const podiumOrder = [2, 1, 3];

    return `
      <section class="phase game-over" aria-labelledby="game-over-title">
        <div class="game-over__hero">
          <span class="game-over__trophy" aria-hidden="true">🏆</span>
          <div class="game-over__copy">
            <p class="eyebrow">Game over · Final score</p>
            <h2 class="phase-heading result__title" id="game-over-title" tabindex="-1">
              ${champions.map((player) => escapeHtml(player.name)).join(' & ')} ${champions.length > 1 ? 'are the champions!' : 'is the champion!'}
            </h2>
            <p class="lead">A brilliant run to ${game.goal} points. Take a bow, everyone.</p>
          </div>
          <div class="game-over__goal">
            <strong>${game.goal}</strong>
            <span>points<br />to win</span>
          </div>
        </div>

        <div class="podium">
          ${podiumOrder
            .map((place) => {
              const player = podium[place - 1];
              const champion = player.points >= game.goal;

              return `
                <div class="podium-step${champion ? ' podium-step--winner' : ''}">
                  <span class="podium-medal" aria-hidden="true">${medals[place - 1]}</span>
                  ${champion ? '<span class="podium-crown">Champion</span>' : ''}
                  <span class="podium-name">${escapeHtml(player.name)}${champion ? ' 👑' : ''}</span>
                  <span class="podium-points">${player.points} pt${player.points === 1 ? '' : 's'}</span>
                  <div class="podium-block podium-block--${place}">${place}</div>
                </div>
              `;
            })
            .join('')}
        </div>

        ${
          rest.length > 0
            ? `
              <div class="standings">
                <div class="standings__head">
                  <h3>Final standings</h3>
                  <span>${rest.length} more player${rest.length === 1 ? '' : 's'}</span>
                </div>
                <ol class="standings__list">
                  ${rest
                    .map(
                      (player, index) => `
                        <li class="${player.points >= game.goal ? 'is-winner' : ''}">
                          <span class="standing-place">${index + 4}</span>
                          <span class="standing-name">${escapeHtml(player.name)}${player.points >= game.goal ? ' 👑' : ''}</span>
                          <span class="standing-points">${player.points}<small> pt${player.points === 1 ? '' : 's'}</small></span>
                        </li>
                      `
                    )
                    .join('')}
                </ol>
              </div>
            `
            : ''
        }

        <div class="result__actions">
          <button type="button" class="btn btn--primary" data-action="host-again">Play again (same crew)</button>
          <button type="button" class="btn btn--ghost" data-action="host-lobby">Back to lobby</button>
        </div>
      </section>
    `;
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
      <div class="shell join-screen">
        <header class="game-bar">
          <button type="button" class="wordmark" data-action="go-home" title="Back to all modes">
            <span>Train</span> of Consequences
          </button>
          <div class="game-bar__meta"><span class="net-pill">Join a room</span></div>
        </header>

        <section class="panel join-panel" aria-labelledby="join-title">
          <p class="eyebrow" id="join-title">Join a room</p>
          <h2>Take a seat on a team</h2>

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

          ${state.netErrorPhone ? `<p class="notice" role="status">${escapeHtml(state.netErrorPhone)}</p>` : ''}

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
      <div class="shell join-screen">
        <header class="game-bar">
          <button type="button" class="wordmark" data-action="go-home" title="Back to all modes">
            <span>Train</span> of Consequences
          </button>
        </header>
        <section class="panel join-panel connecting">
          <span class="spinner" aria-hidden="true"></span>
          <h2>Connecting to room ${escapeHtml(state.joinCode)}…</h2>
          <p class="muted">Knocking on the big screen's door.</p>
        </section>
      </div>
    `;
  }

  function renderCardButton(card: Card, action: string, disabled: boolean): string {
    return `
      <article class="hand-card hand-card--${card.kind}">
        <button
          type="button"
          class="hand-card__select"
          data-action="${action}"
          data-card-id="${card.id}"
          ${disabled ? 'disabled' : ''}
        >
          <span class="hand-card__top">
            <span class="card-kind">${card.kind === 'good' ? 'Good' : '🚩 Bad'}</span>
            <span class="card-check" aria-hidden="true">+</span>
          </span>
          <span class="hand-card__text">${escapeHtml(card.text)}</span>
        </button>
      </article>
    `;
  }

  function renderTrackList(
    track: { good: Card[]; bad: Card | null; badRevealed: boolean },
    label: Track,
    canChoose = false
  ): string {
    return `
      <div class="track-column track-column--${label.toLowerCase()}">
        <header class="track-column__head">
          <span class="track-column__name">Track ${label}</span>
        </header>
        <div class="track-column__body">
          ${
            track.good.length > 0
              ? track.good.map((card) => renderTrackCard(card, 'good')).join('')
              : '<p class="muted">No cards yet…</p>'
          }
          ${track.badRevealed && track.bad ? renderTrackCard(track.bad, 'bad') : ''}
        </div>
        ${
          canChoose
            ? `<button type="button" class="btn btn--primary track-column__choose track-column__choose--${label.toLowerCase()}" data-action="choose-track" data-track="${label}">Choose Track ${label}<span aria-hidden="true">→</span></button>`
            : ''
        }
      </div>
    `;
  }

  function renderPhone(view: PlayerView): string {
    let body: string;
    const isPickingCard =
      view.role !== 'conductor' &&
      ((view.phase === 'good' && !view.pickedGoodId) ||
        (view.phase === 'bad' && !view.teamBadPickId));

    if (view.phase === 'lobby') {
      body = renderPhoneLobby(view);
    } else if (view.phase === 'good') {
      body = view.role === 'conductor' ? renderPhoneSpectate(view) : renderPhoneGood(view);
    } else if (view.phase === 'bad') {
      body = view.role === 'conductor' ? renderPhoneSpectate(view) : renderPhoneBad(view);
    } else if (view.phase === 'choice') {
      body = view.role === 'conductor' ? renderPhoneChoice(view) : renderPhoneSpectate(view, 'choosing');
    } else if (view.phase === 'result') {
      body = renderPhoneResult(view);
    } else {
      body = renderPhoneGameover(view);
    }

    return `
      <header class="game-bar${isPickingCard ? ' game-bar--card-pick' : ''}">
        <button type="button" class="wordmark" data-action="leave-room" title="Leave the room">
          ${isPickingCard ? '← Leave room' : '<span>Train</span> of Consequences'}
        </button>
        ${isPickingCard ? '' : `<div class="game-bar__meta">
          <span class="meta-pill">Room <strong>${escapeHtml(state.joinCode)}</strong></span>
          <span class="meta-pill">Round <strong>${view.round}</strong></span>
        </div>`}
      </header>
      ${isPickingCard ? '' : renderPhoneScores(view)}
      <div class="game-main${isPickingCard ? ' game-main--card-pick' : ''}">${body}</div>
      ${isPickingCard ? '' : `<p class="game-foot">You are ${escapeHtml(view.you.name)} · Room ${escapeHtml(state.joinCode)}</p>`}
    `;
  }

  function renderPhoneScores(view: PlayerView): string {
    return `
      <div class="score-strip" aria-label="Scores">
        ${view.players
          .map(
            (player) => `
              <div class="score${player.id === view.conductorId ? ' score--judge' : ''}${
                player.points >= view.goal ? ' score--winner' : ''
              }${player.online ? '' : ' score--offline'}">
                <span class="score__name">${escapeHtml(player.name)}</span>
                <span class="score__points">${player.points}</span>
                ${player.id === view.conductorId ? '<span class="score__tag">Conductor</span>' : ''}
              </div>
            `
          )
          .join('')}
      </div>
    `;
  }

  function renderTeamTags(view: PlayerView): string {
    const tag = (track: Track) => {
      const mine = view.role === track;

      return `<span class="team-tag team-tag--${track.toLowerCase()}${mine ? ' is-mine' : ''}">Team ${track}: ${view.teams[track]
        .map((member) => escapeHtml(member.name) + (member.id === view.you.id ? ' (you)' : ''))
        .join(', ')}</span>`;
    };

    return `<div class="team-tags">${tag('A')}${tag('B')}</div>`;
  }

  function renderPhoneLobby(view: PlayerView): string {
    return `
      <section class="phase">
        <div class="phase-head">
          <div>
            <p class="eyebrow">Lobby</p>
            <h2 class="phase-heading" tabindex="-1">You're in, ${escapeHtml(view.you.name)}</h2>
            <p class="lead">Waiting for the host to start. Keep this tab open — your cards land here.</p>
          </div>
        </div>
        <div class="status-list">
          ${view.players
            .map(
              (player) => `
                <div class="status-row">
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

  function renderPhoneGood(view: PlayerView): string {
    if (view.pickedGoodId) {
      const picked = view.options.find((card) => card.id === view.pickedGoodId);
      return `
        <section class="phase">
          <div class="phase-head">
            <div>
              <p class="eyebrow">Round ${view.round} · Good cards</p>
              <h2 class="phase-heading" tabindex="-1">Locked in!</h2>
              <p class="lead">${view.autoPicked ? 'Time ran out — a random card was played for you.' : 'Your card is on Team ' + view.role + "'s track. Waiting for the others…"}</p>
            </div>
          </div>
          ${view.autoPicked ? '' : ''}
        </section>
      `;
    }

    return `
      <section class="phase">
        <div class="phase-head">
          <div>
            <p class="eyebrow">Round ${view.round} · Good cards</p>
            <h2 class="phase-heading" tabindex="-1">Pick a Good Card for Team ${view.role}</h2>
            <p class="lead">It goes on your own team's track. The Conductor is watching…</p>
          </div>
        </div>
        <div class="card-grid card-grid--good">
          ${view.options.map((card) => renderCardButton(card, 'pick-good', false)).join('')}
        </div>
      </section>
    `;
  }

  function renderPhoneBad(view: PlayerView): string {
    if (view.teamBadPickId) {
      const picked = view.badPool.find((card) => card.id === view.teamBadPickId);
      return `
        <section class="phase">
          <div class="phase-head">
            <div>
              <p class="eyebrow">Round ${view.round} · Bad cards</p>
              <h2 class="phase-heading" tabindex="-1">Team ${view.role} chose${picked ? `: ${escapeHtml(picked.text)}` : ''}</h2>
              <p class="lead">Waiting for the other team to plant their flag…</p>
            </div>
          </div>
          ${renderTracksPhone(view)}
        </section>
      `;
    }

    const waitingNote =
      view.otherTeamLocked && view.role !== 'conductor'
        ? '<p class="notice" role="status">The other team already locked in — no rush, take the vote!</p>'
        : '';

    return `
      <section class="phase">
        <div class="phase-head">
          <div>
            <p class="eyebrow">Round ${view.round} · Bad cards</p>
            <h2 class="phase-heading" tabindex="-1">Sabotage Team ${view.role === 'A' ? 'B' : 'A'}</h2>
            <p class="lead">Agree out loud with your team — <strong>the first tap wins</strong> and locks it in.</p>
          </div>
        </div>
        ${waitingNote}
        <div class="card-grid card-grid--bad">
          ${view.badPool.map((card) => renderCardButton(card, 'pick-bad', false)).join('')}
        </div>
      </section>
    `;
  }

  function renderPhoneChoice(view: PlayerView): string {
    return `
      <section class="phase">
        <div class="phase-head">
          <div>
            <p class="eyebrow">Round ${view.round} · The choice</p>
            <h2 class="phase-heading" tabindex="-1">Conductor, choose a track</h2>
            <p class="lead">Whichever track you pick — everyone on that team scores a point.</p>
          </div>
        </div>
        <div class="track-grid track-grid--phone track-grid--choice">
          ${renderTrackList(view.tracks.A, 'A', true)}
          ${renderTrackList(view.tracks.B, 'B', true)}
        </div>
      </section>
    `;
  }

  function renderPhoneSpectate(view: PlayerView, mode: 'watch' | 'choosing' = 'watch'): string {
    const title =
      mode === 'choosing'
        ? 'Waiting for the Conductor…'
        : 'You are the Conductor';

    return `
      <section class="phase">
        <div class="phase-head">
          <div>
            <p class="eyebrow">Round ${view.round} · ${
              view.phase === 'good' ? 'Good cards' : view.phase === 'bad' ? 'Bad cards' : 'The choice'
            }</p>
            <h2 class="phase-heading" tabindex="-1">${title}</h2>
            <p class="lead">${
              mode === 'choosing'
                ? `${escapeHtml(conductorName(view))} is weighing the tracks. Watch the big screen.`
                : 'No cards for you this round — watch the tracks and enjoy the show.'
            }</p>
          </div>
        </div>
        ${renderTeamTags(view)}
        ${renderTracksPhone(view)}
      </section>
    `;
  }

  function renderPhoneResult(view: PlayerView): string {
    const iWon = view.roundWinners.includes(view.you.id);
    const iConducted = view.role === 'conductor';

    return `
      <section class="phase">
        <p class="eyebrow">Round ${view.round} · The verdict</p>
        <h2 class="phase-heading result__title" tabindex="-1">Track ${view.winnerTrack} wins!</h2>
        <p class="lead">${
          iConducted
            ? `You sent the trolley down Track ${view.winnerTrack}. You sit out scoring — conduct responsibly.`
            : iWon
              ? 'Your team won the round — +1 point! 🎉'
              : 'Your team scores nothing this round. 😬'
        }</p>

        ${renderTracksPhone(view)}

        <div class="standings">
          <div class="standings__head">
            <h3>Scoreboard</h3>
            <span>First to ${view.goal} wins</span>
          </div>
          <ol class="standings__list">
            ${[...view.players]
              .sort((first, second) => second.points - first.points)
              .map(
                (player, index) => `
                  <li class="${player.id === view.you.id ? 'is-winner' : ''}">
                    <span class="standing-place">${index + 1}</span>
                    <span class="standing-name">${escapeHtml(player.name)}${player.id === view.conductorId ? '<em> · Conductor</em>' : ''}</span>
                    <span class="standing-points">${player.points}<small> pt${player.points === 1 ? '' : 's'}</small></span>
                  </li>
                `
              )
              .join('')}
          </ol>
        </div>
        <p class="setup-panel__hint">Next round starts automatically — ${escapeHtml(conductorNameOfNext(view))} conducts next.</p>
      </section>
    `;
  }

  function renderPhoneGameover(view: PlayerView): string {
    const winners = view.players.filter((player) => player.points >= view.goal);
    const iWon = winners.some((player) => player.id === view.you.id);

    return `
      <section class="phase game-over" aria-labelledby="game-over-title">
        <div class="game-over__hero game-over__hero--phone">
          <span class="game-over__trophy" aria-hidden="true">🏆</span>
          <div class="game-over__copy">
            <p class="eyebrow">${iWon ? 'You did it!' : 'Game over · Final score'}</p>
            <h2 class="phase-heading result__title" id="game-over-title" tabindex="-1">
              ${iWon ? 'You are the champion!' : `${winners.map((player) => escapeHtml(player.name)).join(' & ')} ${winners.length > 1 ? 'are the champions!' : 'is the champion!'}`}
            </h2>
            <p class="lead">First to ${view.goal} points. What a ride!</p>
          </div>
        </div>

        <div class="standings">
          <div class="standings__head">
            <h3>Final scores</h3>
            <span>First to ${view.goal} wins</span>
          </div>
          <ol class="standings__list">
            ${[...view.players]
              .sort((first, second) => second.points - first.points)
              .map(
                (player, index) => `
                  <li class="${player.points >= view.goal ? 'is-winner' : ''}">
                    <span class="standing-place">${index + 1}</span>
                    <span class="standing-name">${escapeHtml(player.name)}</span>
                    <span class="standing-points">${player.points}<small> pt${player.points === 1 ? '' : 's'}</small></span>
                  </li>
                `
              )
              .join('')}
          </ol>
        </div>
        <p class="setup-panel__hint">Waiting for the host to start a rematch.</p>
      </section>
    `;
  }

  function renderTracksPhone(view: PlayerView): string {
    return `
      <div class="track-grid track-grid--phone">
        ${renderTrackList(view.tracks.A, 'A')}
        ${renderTrackList(view.tracks.B, 'B')}
      </div>
    `;
  }

  function conductorName(view: PlayerView): string {
    return view.players.find((player) => player.id === view.conductorId)?.name || 'The Conductor';
  }

  function conductorNameOfNext(view: PlayerView): string {
    const current = view.players.findIndex((player) => player.id === view.conductorId);
    const next = view.players[(current + 1) % view.players.length];
    return next ? next.name : 'someone';
  }

  /* Host-side networking ------------------------------------------------------ */

  function rosterByConn(connId: string): RosterEntry | undefined {
    return state.roster.find((entry) => entry.connId === connId);
  }

  function onlineIds(): number[] {
    return state.roster.filter((entry) => entry.online).map((entry) => entry.playerId);
  }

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
      game.players.every((player) => player && typeof player.name === 'string' && typeof player.points === 'number') &&
      typeof game.conductorPos === 'number' &&
      typeof game.goal === 'number' &&
      (game.phase === 'good' || game.phase === 'bad' || game.phase === 'choice' || game.phase === 'result' || game.phase === 'gameover')
    );
  }

  function broadcastViews(): void {
    const host = state.host;

    if (!host) {
      return;
    }

    const online = new Set(onlineIds());

    for (const entry of state.roster) {
      if (!entry.online) {
        continue;
      }

      host.send(entry.connId, {
        type: 'view',
        view: state.game
          ? buildPlayerView(state.game, entry.playerId, state.revision, (id) => online.has(id))
          : lobbyView(entry)
      });
    }

    saveHostSession();
  }

  function lobbyView(entry: RosterEntry): PlayerView {
    const online = new Set(onlineIds());

    return {
      revision: state.revision,
      phase: 'lobby',
      round: 0,
      goal: GOAL,
      players: state.roster.map((rosterEntry) => ({
        id: rosterEntry.playerId,
        name: rosterEntry.name,
        points: 0,
        online: rosterEntry.online
      })),
      you: { id: entry.playerId, name: entry.name },
      conductorId: -1,
      teams: { A: [], B: [] },
      role: 'conductor',
      options: [],
      pickedGoodId: null,
      autoPicked: false,
      badPool: [],
      teamBadPickId: null,
      otherTeamLocked: false,
      tracks: { A: { good: [], bad: null, badRevealed: false }, B: { good: [], bad: null, badRevealed: false } },
      winnerTrack: null,
      autoTrack: false,
      autoPickedIds: [],
      roundWinners: [],
      gameWinners: [],
      gameOver: false
    };
  }

  function handleJoin(connId: string, rawName: string): void {
    const name = rawName.trim().slice(0, 24);
    const host = state.host;

    if (!host || !name) {
      return;
    }

    const normalized = name.toLowerCase();
    const returning = state.roster.find(
      (entry) => !entry.online && entry.name.toLowerCase() === normalized
    );

    if (returning) {
      const inGame = state.game && state.game.players.some((player) => player.id === returning.playerId);

      if (state.game && !inGame) {
        host.send(connId, { type: 'rejected', reason: 'Game in progress — the host will open the lobby after this game.' });
        return;
      }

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
      host.send(connId, { type: 'rejected', reason: 'Game in progress — you can join when it ends.' });
      return;
    }

    if (state.roster.some((entry) => entry.online && entry.name.toLowerCase() === normalized)) {
      host.send(connId, { type: 'rejected', reason: 'That name is already taken in this room.' });
      return;
    }

    if (state.roster.length >= MAX_PLAYERS) {
      host.send(connId, { type: 'rejected', reason: `The room is full (${MAX_PLAYERS} players max).` });
      return;
    }

    const entry: RosterEntry = { connId, name, playerId: state.roster.length, online: true };
    state.roster.push(entry);
    host.send(connId, { type: 'welcome', playerId: entry.playerId });
    state.revision += 1;
    broadcastViews();
    renderApp();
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

    let changed = false;

    if (msg.type === 'pick-good') {
      changed = pickGood(game, entry.playerId, msg.cardId);
    } else if (msg.type === 'pick-bad') {
      changed = pickBad(game, entry.playerId, msg.cardId);
    } else if (msg.type === 'choose-track') {
      changed = chooseTrack(game, entry.playerId, msg.track);
    } else {
      return;
    }

    if (!changed) {
      return;
    }

    state.revision += 1;
    broadcastViews();
    renderApp();
    scheduleResultAdvance();
  }

  /** Keep the result visible through the crash, then hold it for five seconds.
   * Timing mirrors the CSS crossing and impact animations. */
  function scheduleResultAdvance(): void {
    if (resultTimer !== null) {
      clearTimeout(resultTimer);
      resultTimer = null;
    }

    if (state.game && state.game.phase === 'result') {
      resultTimer = window.setTimeout(() => {
        resultTimer = null;

        if (state.game && state.game.phase === 'result') {
          nextRound(state.game);
          state.revision += 1;
          broadcastViews();
          renderApp();
          focusHeading();
        }
      }, RESULT_ADVANCE_MS);
    }
  }

  function wireHost(host: HostNet): void {
    host.onReady = (code) => {
      state.hostCode = code;
      state.hostReady = true;
      saveHostSession();
      broadcastViews();
      renderApp();
      scheduleResultAdvance();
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
    renderApp();
  }

  /** Shared-screen refresh recovery: reopen the same room with the game restored. */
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
      state.revision = Number(saved.revision) || 1;
    } else {
      state.game = null;
      state.revision = 1;
    }

    state.roster = (Array.isArray(saved.roster) ? saved.roster : [])
      .slice(0, MAX_PLAYERS)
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
    renderApp();
  }

  /* Client-side networking ---------------------------------------------------- */

  function handleClientMessage(msg: any): void {
    if (!msg || typeof msg !== 'object') {
      return;
    }

    if (msg.type === 'welcome') {
      state.myId = Number(msg.playerId);
      state.connecting = false;
      state.netErrorPhone = '';
      writeSession(PHONE_SESSION_KEY, { code: state.joinCode, name: state.joinName.trim() });
      renderApp();
      return;
    }

    if (msg.type === 'rejected') {
      state.connecting = false;
      state.netErrorPhone = String(msg.reason || 'You cannot join this game.');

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

      state.view = view;
      state.connecting = false;
      state.netErrorPhone = '';
      renderApp();
    }
  }

  function startJoining(): void {
    closeNet();
    state.mode = 'join';

    const code = sanitizeCode(state.joinCode);
    const name = state.joinName.trim().slice(0, 24);

    if (!code || !name) {
      state.netErrorPhone = 'Enter the room code and your name.';
      renderApp();
      return;
    }

    if (typeof Peer === 'undefined') {
      state.netErrorPhone = 'Could not load the connection library — check your internet and reload the page.';
      renderApp();
      return;
    }

    state.joinCode = code;
    state.connecting = true;
    state.netErrorPhone = '';
    state.view = null;
    state.myId = null;

    const client = new ClientNet();
    state.client = client;

    client.onOpen = () => {
      client.send({ type: 'join', name });
    };
    client.onMessage = (msg) => handleClientMessage(msg);
    client.onDown = (message) => {
      state.connecting = false;
      state.netErrorPhone = message;
      state.view = null;
      state.client = null;
      state.myId = null;
      renderApp();
    };

    client.connect(code);
    renderApp();
  }

  function closeNet(): void {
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

    if (resultTimer !== null) {
      clearTimeout(resultTimer);
      resultTimer = null;
    }

    state.host = null;
    state.client = null;
    state.roster = [];
    state.hostCode = '';
    state.hostReady = false;
    state.view = null;
    state.myId = null;
    state.connecting = false;
  }

  /* Host actions --------------------------------------------------------------- */

  function hostStart(): void {
    if (!state.host || state.game) {
      return;
    }

    const online = state.roster.filter((entry) => entry.online);

    if (online.length < 3) {
      return;
    }

    try {
      state.game = createGame(
        online.map((entry) => entry.name),
        GOAL,
        state.expansions
      );
      online.forEach((entry, index) => {
        entry.playerId = index;
      });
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

  /* Events ---------------------------------------------------------------------- */

  function handleClick(event: MouseEvent): void {
    const target = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-action]') : null;

    if (!target) {
      return;
    }

    const action = target.dataset.action;

    if (action === 'go-home') {
      closeNet();
      state.game = null;
      state.netError = '';
      state.mode = 'home';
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
      state.netErrorPhone = '';
      state.view = null;
      renderApp();
      return;
    }

    if (action === 'host-start') {
      hostStart();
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

      if (next.length === 0) {
        return;
      }

      setExpansions(next);
      return;
    }

    if (action === 'host-again') {
      const game = state.game;

      if (game && playAgain(game)) {
        state.revision += 1;
        broadcastViews();
        renderApp();
        focusHeading();
      }

      return;
    }

    if (action === 'host-lobby') {
      state.game = null;
      state.revision += 1;
      broadcastViews();
      renderApp();
      focusHeading();
      return;
    }

    if (action === 'host-quit') {
      if (!window.confirm('End this game and close the room?')) {
        return;
      }

      closeNet();
      state.game = null;
      state.mode = 'home';
      renderApp();
      focusHeading();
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
      state.netErrorPhone = '';
      renderApp();
      focusHeading();
      return;
    }

    if (action === 'pick-good') {
      state.client?.send({ type: 'pick-good', cardId: target.dataset.cardId });
      return;
    }

    if (action === 'pick-bad') {
      state.client?.send({ type: 'pick-bad', cardId: target.dataset.cardId });
      return;
    }

    if (action === 'choose-track') {
      state.client?.send({ type: 'choose-track', track: target.dataset.track });
      return;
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
  }

  function renderApp(): void {
    if (!screen) {
      return;
    }

    if (state.mode === 'home') {
      screen.innerHTML = renderHome();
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

    // Refresh recovery: a phone jumps straight back into its room; the shared
    // screen reopens the same room with the game exactly where it was.
    if (resumeHost) {
      resumeHosting(resumeHost);
    } else if (autoRejoin && state.joinCode && state.joinName.trim()) {
      startJoining();
    }

    // While the screen hosts a live room, warn before the tab is closed or refreshed.
    window.addEventListener('beforeunload', (event) => {
      if (state.mode === 'host' && state.host && state.hostReady) {
        event.preventDefault();
        event.returnValue = '';
      }
    });
  }
}
