'use strict';

/**
 * On-screen controls for player 1. Buttons emit the same keyboard events the
 * game already listens for, so the core game logic stays untouched. Pointer
 * events (not touch events) keep multi-button presses working and also support
 * a mouse when testing on desktop.
 */
(() => {
    const pad = document.querySelector('.touch-controls');
    const startButton = document.querySelector('#touch-start');
    const menuTitle = document.querySelector('#menu-title');
    if (!pad) return;

    function send(type, key) {
        window.dispatchEvent(new KeyboardEvent(type, {
            key,
            bubbles: true,
            cancelable: true,
            repeat: false
        }));
    }

    pad.querySelectorAll('[data-key]').forEach((button) => {
        const key = button.dataset.key;
        let activePointer = null;

        button.addEventListener('pointerdown', (event) => {
            if (activePointer !== null) return;
            event.preventDefault();
            activePointer = event.pointerId;
            if (button.setPointerCapture) button.setPointerCapture(event.pointerId);
            button.classList.add('is-active');
            send('keydown', key);
        });

        function release(event) {
            if (activePointer !== event.pointerId) return;
            activePointer = null;
            button.classList.remove('is-active');
            send('keyup', key);
        }

        button.addEventListener('pointerup', release);
        button.addEventListener('pointercancel', release);
        button.addEventListener('lostpointercapture', release);
    });

    if (startButton) {
        startButton.addEventListener('click', () => {
            // Resume uses P; starting and restarting use Space.
            const paused = menuTitle && menuTitle.textContent.trim() === 'Paused';
            const key = paused ? 'p' : ' ';
            send('keydown', key);
            send('keyup', key);
        });
    }

    // Let the game know it can drive the opponent itself on touch screens.
    window.dispatchEvent(new Event('game:touch-controls'));
})();
