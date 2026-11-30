'use strict';

const canvas = document.querySelector('canvas');
const context = canvas.getContext('2d', { alpha: false });
if (!context) throw new Error('This browser does not support the 2D canvas API.');
context.imageSmoothingEnabled = false;

const menuScreen = document.querySelector('#menu-screen');
const menuTitle = document.querySelector('#menu-title');
const menuMessage = document.querySelector('#menu-message');
const timerElement = document.querySelector('#timer');
const playerHealthElement = document.querySelector('#player-health');
const enemyHealthElement = document.querySelector('#enemy-health');

const ROUND_SECONDS = 60;
const ROUND_OVER_SECONDS = 1.4; // let the winning strike and death animation play out
const HIT_STOP_SECONDS = 0.06; // freeze impact frames so hits feel weighty
const MAX_STEP_SECONDS = 0.05; // clamp after tab switches or long stalls
const GROUND_Y = canvas.height - 95;
const GRAVITY = 0.6;
const DAMAGE = 10;
const PLAYER_START_X = 150;
const ENEMY_START_X = canvas.width - 150 - 100;

const GameState = Object.freeze({
    MENU: 'menu',
    PLAYING: 'playing',
    PAUSED: 'paused',
    ROUND_OVER: 'roundOver',
    GAME_OVER: 'gameover'
});

const WIN_TITLES = {
    player: 'Player 1 wins!',
    enemy: 'Player 2 wins!',
    tie: 'Draw!'
};

const BACKGROUND_SRC = './img/background.png';
const SHOP_SRC = './img/shop_anim.png';

/**
 * Per-character animation tables. Frame counts and holds live next to the art
 * they describe instead of being duplicated across two hand-written objects.
 */
const PLAYER1_ANIMATIONS = {
    idle: { file: 'Idle.png', frames: 8, hold: 8 },
    run: { file: 'Run.png', frames: 8, hold: 4 },
    jump: { file: 'Jump.png', frames: 2, hold: 8, loop: false },
    fall: { file: 'Fall.png', frames: 2, hold: 8 },
    attack: { file: 'Attack1.png', frames: 6, hold: 4, loop: false, hitFrame: 4 },
    getHit: { file: 'Take Hit.png', frames: 4, hold: 5, loop: false },
    death: { file: 'Death.png', frames: 6, hold: 6, loop: false }
};

const PLAYER2_ANIMATIONS = {
    idle: { file: 'Idle.png', frames: 4, hold: 10 },
    run: { file: 'Run.png', frames: 8, hold: 4 },
    jump: { file: 'Jump.png', frames: 2, hold: 8, loop: false },
    fall: { file: 'Fall.png', frames: 2, hold: 8 },
    attack: { file: 'Attack1.png', frames: 4, hold: 5, loop: false, hitFrame: 2 },
    getHit: { file: 'Takehit.png', frames: 3, hold: 6, loop: false },
    death: { file: 'Death.png', frames: 7, hold: 6, loop: false }
};

function buildSprites(folder, animations) {
    const sprites = {};
    for (const [name, animation] of Object.entries(animations)) {
        sprites[name] = {
            imageSrc: `${folder}/${animation.file}`,
            numberOfFrames: animation.frames,
            frameHold: animation.hold,
            loop: animation.loop !== false,
            ...(animation.hitFrame === undefined ? {} : { hitFrame: animation.hitFrame })
        };
    }
    return sprites;
}

const playerSprites = buildSprites('./img/Player1', PLAYER1_ANIMATIONS);
const enemySprites = buildSprites('./img/Player2', PLAYER2_ANIMATIONS);

const ASSET_SOURCES = [
    ...Object.values(playerSprites).map((sprite) => sprite.imageSrc),
    ...Object.values(enemySprites).map((sprite) => sprite.imageSrc),
    BACKGROUND_SRC,
    SHOP_SRC
];

const player = new Fighter({
    position: { x: PLAYER_START_X, y: GROUND_Y - 150 },
    groundY: GROUND_Y,
    worldWidth: canvas.width,
    scale: 2,
    offset: { x: 160, y: 100 },
    mirrorShift: 24,
    direction: 'right',
    speed: 5,
    jumpVelocity: -13,
    gravity: GRAVITY,
    sprites: playerSprites
});

const enemy = new Fighter({
    position: { x: ENEMY_START_X, y: GROUND_Y - 150 },
    groundY: GROUND_Y,
    worldWidth: canvas.width,
    scale: 2,
    offset: { x: 160, y: 110 },
    mirrorShift: 12,
    direction: 'left',
    speed: 5,
    jumpVelocity: -13,
    gravity: GRAVITY,
    sprites: enemySprites
});

const background = new Sprite({
    position: { x: 0, y: 0 },
    imageSrc: BACKGROUND_SRC,
    animated: false
});

const shopSprite = new Sprite({
    position: { x: 650, y: 220 },
    imageSrc: SHOP_SRC,
    numberOfFrames: 6,
    frameHold: 8,
    scale: 2
});

const CONTROLS = {
    player: { left: 'a', right: 'd', jump: 'w', attack: ' ' },
    enemy: { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', attack: 'Enter' }
};

const GAME_KEYS = new Set([
    ...Object.values(CONTROLS.player),
    ...Object.values(CONTROLS.enemy),
    'p',
    'Escape'
]);

/** Physically held keys survive pause/resume; one-shot actions are queued. */
const heldKeys = new Set();
const queuedInput = {
    player: { jump: false, attack: false, lastDirection: 'right' },
    enemy: { jump: false, attack: false, lastDirection: 'left' }
};

let state = GameState.MENU;
let timeRemaining = ROUND_SECONDS;
let roundOverTimer = 0;
let result = null;
let lastTimestamp = 0;
let hitStopRemaining = 0;
let assetsReady = false;
let touchMode = false;
let aiCooldown = 0;

const AI_ATTACK_RANGE = 190;
const AI_CLOSE_RANGE = 80;

const hudCache = { playerHealth: null, enemyHealth: null, timer: null };

function startHint() {
    return touchMode ? 'Tap Play to start' : 'Press Space or Enter to start';
}

function replayHint() {
    return touchMode ? 'Tap Play to play again' : 'Press Space or Enter to play again';
}

function resumeHint() {
    return touchMode ? 'Tap the pause button to resume' : 'Press P or Escape to resume';
}

function showMenu(title, message) {
    menuTitle.textContent = title;
    menuMessage.textContent = message;
    menuScreen.hidden = false;
}

function hideMenu() {
    menuScreen.hidden = true;
}

function updateHud(force = false) {
    const playerHealth = Math.round(player.health);
    const enemyHealth = Math.round(enemy.health);
    const timer = Math.max(0, Math.ceil(timeRemaining));

    if (force || playerHealth !== hudCache.playerHealth) {
        playerHealthElement.style.width = `${playerHealth}%`;
        hudCache.playerHealth = playerHealth;
    }
    if (force || enemyHealth !== hudCache.enemyHealth) {
        enemyHealthElement.style.width = `${enemyHealth}%`;
        hudCache.enemyHealth = enemyHealth;
    }
    if (force || timer !== hudCache.timer) {
        timerElement.textContent = String(timer).padStart(2, '0');
        hudCache.timer = timer;
    }
}

function clearQueuedActions() {
    for (const queued of Object.values(queuedInput)) {
        queued.jump = false;
        queued.attack = false;
    }
}

function clearInput() {
    heldKeys.clear();
    clearQueuedActions();
}

function startRound() {
    if (!assetsReady) return;

    player.reset(PLAYER_START_X, 'right');
    enemy.reset(ENEMY_START_X, 'left');
    queuedInput.player.lastDirection = 'right';
    queuedInput.enemy.lastDirection = 'left';
    clearInput();
    timeRemaining = ROUND_SECONDS;
    roundOverTimer = 0;
    hitStopRemaining = 0;
    aiCooldown = 0;
    result = null;
    hideMenu();
    updateHud(true);
    state = GameState.PLAYING;
}

function pauseGame() {
    if (state !== GameState.PLAYING) return;
    state = GameState.PAUSED;
    // Keep movement keys held across a manual pause, but drop buffered attacks.
    clearQueuedActions();
    showMenu('Paused', resumeHint());
}

function resumeGame() {
    if (state !== GameState.PAUSED) return;
    state = GameState.PLAYING;
    hideMenu();
}

function decideWinner() {
    if (player.health === enemy.health) return 'tie';
    return player.health > enemy.health ? 'player' : 'enemy';
}

function finishRound(winner) {
    if (state !== GameState.PLAYING) return;
    result = winner;
    state = GameState.ROUND_OVER;
    roundOverTimer = ROUND_OVER_SECONDS;
    player.velocity.x = 0;
    enemy.velocity.x = 0;
}

function showResult() {
    state = GameState.GAME_OVER;
    showMenu(WIN_TITLES[result] || WIN_TITLES.tie, replayHint());
    updateHud(true);
}

function applyInput(fighter, side) {
    const controls = CONTROLS[side];
    const queued = queuedInput[side];
    const left = heldKeys.has(controls.left);
    const right = heldKeys.has(controls.right);

    let direction = 0;
    if (left && right) {
        direction = queued.lastDirection === 'left' ? -1 : 1;
    } else if (left) {
        direction = -1;
    } else if (right) {
        direction = 1;
    }
    fighter.move(direction);

    if (queued.jump) {
        queued.jump = false;
        fighter.jump();
    }
    if (queued.attack) {
        queued.attack = false;
        fighter.attack();
    }
}

/** Simple opponent so player 1 can play solo with the on-screen controls. */
function updateEnemyAi(dtSeconds) {
    aiCooldown = Math.max(0, aiCooldown - dtSeconds);
    if (enemy.dead || enemy.isGettingHit) return;

    const distance = player.position.x - enemy.position.x;
    const gap = Math.abs(distance);
    const toward = distance > 0 ? 1 : -1;

    if (gap > AI_ATTACK_RANGE * 0.75) enemy.move(toward);
    else if (gap < AI_CLOSE_RANGE) enemy.move(-toward);
    else enemy.move(0);

    if (gap < AI_ATTACK_RANGE && aiCooldown === 0 && !enemy.isAttacking && enemy.isGrounded) {
        enemy.attack();
        aiCooldown = 0.8;
    }
}

/** Both strikes are decided before damage is applied, so a trade is fair. */
function canStrike(attacker, defender) {
    return (
        !defender.dead &&
        attacker.isAttackActive() &&
        GameUtils.rectanglesOverlap(attacker.weapon, defender.body)
    );
}

function landHit(attacker, defender) {
    attacker.hasHit = true;
    defender.takeHit(DAMAGE, attacker.direction);
    hitStopRemaining = Math.max(hitStopRemaining, HIT_STOP_SECONDS);
}

function animate(timestamp) {
    window.requestAnimationFrame(animate);

    const elapsedSeconds = lastTimestamp ? (timestamp - lastTimestamp) / 1000 : 1 / 60;
    lastTimestamp = timestamp;

    const hitStopping = hitStopRemaining > 0;
    if (hitStopping) {
        hitStopRemaining = Math.max(0, hitStopRemaining - elapsedSeconds);
    }
    // Pausing (or a hit-stop) freezes simulation and animation but keeps drawing.
    const frozen = state === GameState.PAUSED || hitStopping;
    const dtSeconds = frozen ? 0 : Math.min(elapsedSeconds, MAX_STEP_SECONDS);
    const dtFrames = dtSeconds * 60;

    background.update(context, 0);
    shopSprite.update(context, dtFrames);

    if (state === GameState.PLAYING) {
        if (!frozen) {
            applyInput(player, 'player');
            if (touchMode) updateEnemyAi(dtSeconds);
            else applyInput(enemy, 'enemy');
        }
        timeRemaining = Math.max(0, timeRemaining - dtSeconds);
    } else {
        player.move(0);
        enemy.move(0);
        if (state === GameState.ROUND_OVER) {
            roundOverTimer -= dtSeconds;
            if (roundOverTimer <= 0) showResult();
        }
    }

    player.update(context, dtFrames);
    enemy.update(context, dtFrames);

    if (state === GameState.PLAYING) {
        const playerStrike = canStrike(player, enemy);
        const enemyStrike = canStrike(enemy, player);
        if (playerStrike) landHit(player, enemy);
        if (enemyStrike) landHit(enemy, player);

        // A last-second KO still counts; otherwise the timer decides the round.
        if (player.dead || enemy.dead || timeRemaining <= 0) {
            finishRound(decideWinner());
        }
    }

    updateHud();
}

function normalizeKey(event) {
    return event.key.length === 1 ? event.key.toLowerCase() : event.key;
}

window.addEventListener('keydown', (event) => {
    const key = normalizeKey(event);
    if (GAME_KEYS.has(key)) event.preventDefault();

    if (state === GameState.MENU || state === GameState.GAME_OVER) {
        if (!event.repeat && (key === ' ' || key === 'Enter') && assetsReady) startRound();
        return;
    }

    if (key === 'p' || key === 'Escape') {
        if (event.repeat) return;
        if (state === GameState.PLAYING) pauseGame();
        else if (state === GameState.PAUSED) resumeGame();
        return;
    }

    if (state !== GameState.PLAYING && state !== GameState.PAUSED) return;

    for (const side of Object.keys(CONTROLS)) {
        const controls = CONTROLS[side];
        const queued = queuedInput[side];

        if (key === controls.left) {
            heldKeys.add(key);
            queued.lastDirection = 'left';
        } else if (key === controls.right) {
            heldKeys.add(key);
            queued.lastDirection = 'right';
        } else if (state === GameState.PLAYING && !event.repeat) {
            if (key === controls.jump) queued.jump = true;
            else if (key === controls.attack) queued.attack = true;
        }
    }
});

window.addEventListener('keyup', (event) => {
    // Jump/attack are queued on keydown and consumed on the next frame, so a
    // very quick tap must not be cancelled by its keyup event.
    heldKeys.delete(normalizeKey(event));
});

function handleFocusLoss() {
    // keyup can be missed while unfocused, so drop movement too.
    clearInput();
    pauseGame();
}

window.addEventListener('blur', handleFocusLoss);

document.addEventListener('visibilitychange', () => {
    if (document.hidden) handleFocusLoss();
});

window.addEventListener('game:touch-controls', () => {
    touchMode = true;
});

async function boot() {
    showMenu('Samurai Duel', 'Loading…');
    updateHud(true);

    try {
        await GameUtils.preloadImages(ASSET_SOURCES);
        assetsReady = true;
        showMenu('Samurai Duel', startHint());
    } catch (error) {
        console.error('Failed to load game art:', error);
        showMenu('Samurai Duel', 'Could not load game art. Check the img/ folder and reload.');
    }
}

boot();
window.requestAnimationFrame(animate);
