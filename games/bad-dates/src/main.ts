namespace BadDates {
  interface AppState {
    game: Game | null;
    setupCount: number;
    names: string[];
    goalInput: string;
    expansions: string[];
    selection: string[];
    fills: Record<string, string[]>;
    notice: string;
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
    game: null,
    setupCount: 4,
    names: DEFAULT_NAMES.map(() => ''),
    goalInput: '',
    expansions: readSavedExpansions(),
    selection: [],
    fills: {},
    notice: ''
  };

  const screen = document.getElementById('screen');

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

  function renderFillFields(card: Card): string {
    const blankCount = countBlanks(card.text);

    if (blankCount === 0) {
      return '';
    }

    const values = fillsFor(card);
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
    atLimit: boolean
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
          <span class="hand-card__text">${formatCardText(card, fillsFor(card))}</span>
        </button>
        ${renderFillFields(card)}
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

  function renderScoreStrip(game: Game, winnerId?: number): string {
    const activeId = winnerId === undefined ? currentActor(game) : winnerId;

    return `
      <div class="score-strip" aria-label="Scores">
        ${game.players
          .map(
            (player) => `
              <div class="score${player.id === game.judge ? ' score--judge' : ''}${
                player.id === activeId ? ' score--active' : ''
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

  function renderSteps(game: Game): string {
    const phases: Array<{ id: Phase; label: string }> = [
      { id: 'build', label: 'Build' },
      { id: 'sabotage', label: 'Sabotage' },
      { id: 'judge', label: 'The pick' }
    ];
    const currentIndex = game.phase === 'result' ? phases.length : phases.findIndex((phase) => phase.id === game.phase);

    return `
      <ol class="steps" aria-label="Round progress">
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
    return `
      <header class="game-bar">
        <button type="button" class="wordmark" data-action="quit" title="Return to setup">
          <span>Bad</span> Dates
        </button>
        <div class="game-bar__meta">
          <span class="meta-pill">Round <strong>${game.round}</strong></span>
          <span class="meta-pill">Judge <strong>${escapeHtml(game.players[game.judge].name)}</strong></span>
          <span class="meta-pill">Goal <strong>${game.goal} pts</strong></span>
        </div>
      </header>
      ${renderScoreStrip(game, winnerId)}
      ${renderSteps(game)}
      <div class="game-main">${content}</div>
      <p class="game-foot">Pass the device after every turn. No peeking at the next player's hand.</p>
    `;
  }

  function renderSetup(): string {
    const count = state.setupCount;
    const enabled = new Set(state.expansions);
    const selection = cardsFor(state.expansions);
    const charmCount = selection.charms.length;
    const disasterCount = selection.disasters.length;
    const canStart = charmCount > 0 && disasterCount > 0;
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
    const expansionToggles = EXPANSIONS.map((expansion) => {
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

    return `
      <div class="setup">
        <header class="hero">
          <p class="hero__eyebrow"><span class="pulse-dot"></span> A party card game</p>
          <h1 class="hero__title" id="setup-title"><span>Bad</span> Dates</h1>
          <p class="hero__subtitle">A party game of terrible dates</p>
          <p class="hero__blurb">Pitch a perfect date, sabotage the competition, and let the Judge decide who survives the night.</p>
        </header>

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

          <div class="expansion-grid">${expansionToggles}</div>

          <p class="expansions-panel__hint${canStart ? '' : ' is-warning'}">
            ${
              canStart
                ? 'Mix and match. Every switched-on expansion is shuffled into the deck.'
                : 'Switch on at least one expansion with Charms and one with Red Flags.'
            }
          </p>
        </section>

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
          </section>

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
            <p class="rules-note">Best with 3–8 players around one screen. Cards and points are tracked automatically.</p>
          </aside>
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
        body: `Choose 2 Charm cards for ${game.players[game.judge].name}. Make it sound irresistible — then pass the device on.`
      },
      sabotage: {
        label: 'Sabotage a date',
        title: 'ruin someone’s date',
        body: `Choose 1 Red Flag card for ${
          game.players[leftNeighbour(game, actor.id)].name
        }'s date. Be creative, be cruel, be quick.`
      },
      judge: {
        label: 'The Judge decides',
        title: 'pick the least terrible date',
        body: 'Every date and every disaster is now on the table. Read them out loud, then choose the one you would actually go on.'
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

  function renderDateCard(game: Game, playerId: number, index: number): string {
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
        <button
          type="button"
          class="btn btn--pick"
          data-action="pick-winner"
          data-player-id="${player.id}"
        >
          Pick this date
        </button>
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
          ${game.buildOrder.map((playerId, index) => renderDateCard(game, playerId, index)).join('')}
        </div>
      </section>
    `;
  }

  function renderResult(game: Game): string {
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
              ? '<button type="button" class="btn btn--primary" data-action="play-again">Play again</button>'
              : '<button type="button" class="btn btn--primary" data-action="next-round">Next round</button>'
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

  function renderApp(): void {
    if (!screen) {
      return;
    }

    screen.innerHTML = state.game ? renderGame(state.game) : renderSetup();
  }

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

  function handleClick(event: MouseEvent): void {
    const target = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-action]') : null;

    if (!target) {
      return;
    }

    const action = target.dataset.action;
    const game = state.game;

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

    if (action === 'select-card') {
      const cardId = target.dataset.cardId;

      if (!cardId) {
        return;
      }

      if (game.phase === 'build') {
        toggleSelection(cardId, 2, 'Charm');
      } else if (game.phase === 'sabotage') {
        toggleSelection(cardId, 1, 'Red Flag');
      }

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

  if (screen) {
    screen.addEventListener('click', handleClick);
    screen.addEventListener('input', handleInput);
    renderApp();
  }
}
