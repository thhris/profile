import React, { useEffect, useRef } from 'react';

/**
 * Dialog that hosts a self-contained static game in an iframe. The game lives
 * under public/ and is only downloaded when opened, so it never becomes part
 * of the React bundle and stays completely independent of the site code.
 */
export default function GameModal({ title, src, onClose }) {
  const iframeRef = useRef(null);

  useEffect(() => {
    // Lock background scrolling while the game is open.
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Focus the iframe so the game's keyboard controls work immediately.
    const focusTimer = window.setTimeout(() => {
      try {
        iframeRef.current?.contentWindow?.focus();
      } catch (_) {
        // Ignore any cross-origin focus restriction.
      }
    }, 0);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="game-modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="game-modal"
        role="dialog"
        aria-modal="true"
        aria-label={`${title} game`}
      >
        <div className="game-modal-header">
          <span className="game-modal-title">{title}</span>
          <div className="game-modal-actions">
            <a href={src} target="_blank" rel="noreferrer">
              Open in new tab
            </a>
            <button
              type="button"
              className="game-modal-close"
              onClick={onClose}
              aria-label="Close game"
            >
              ×
            </button>
          </div>
        </div>
        <div className="game-modal-body">
          <iframe
            ref={iframeRef}
            src={src}
            title={title}
            allow="fullscreen"
          />
        </div>
      </div>
    </div>
  );
}
