import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';

const links = [
  { href: '#about', label: 'About' },
  { href: '#projects', label: 'Projects' },
  { href: '#skills', label: 'Skills' },
  { href: '#contact', label: 'Contact' },
];

const games = [
  {
    href: `${process.env.PUBLIC_URL || ''}/projects/bad-dates/`,
    title: 'Bad Dates',
    desc: 'Pass-and-play party game',
    icon: 'dates',
  },
  {
    href: `${process.env.PUBLIC_URL || ''}/projects/fighting_game/`,
    title: '2D Fighting Game',
    desc: 'Canvas fighter, local duel',
    icon: 'fighter',
  },
  {
    href: `${process.env.PUBLIC_URL || ''}/projects/trolley-problem/`,
    title: 'Train of Consequences',
    desc: 'Trolley problem party game',
    icon: 'trolley',
  },
];

const gameIcons = {
  dates: (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M20.8 8.6a4.8 4.8 0 0 0-8.8-2.6 4.8 4.8 0 0 0-8.8 2.6C3.2 13 12 20 12 20s8.8-7 8.8-11.4Z" />
    </svg>
  ),
  fighter: (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M7.2 6.5h9.6a4.3 4.3 0 0 1 4.2 5.2l-.8 4a2.5 2.5 0 0 1-4.4 1L14.3 15H9.7l-1.5 1.7a2.5 2.5 0 0 1-4.4-1l-.8-4a4.3 4.3 0 0 1 4.2-5.2Z" />
      <path d="M9.2 9.6v3M7.7 11.1h3" />
      <circle cx="14.7" cy="10.4" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="17" cy="12.2" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  ),
  trolley: (
    <img
      src={`${process.env.PUBLIC_URL || ''}/projects/trolley-problem/conductor-icon.png`}
      alt=""
      aria-hidden="true"
    />
  ),
};

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [gamesOpen, setGamesOpen] = useState(false);
  const gamesRef = useRef(null);
  const [scrolled, setScrolled] = useState(false);
  const [theme, setTheme] = useState(() => (
    window.localStorage.getItem('profile-theme') === 'dark' ? 'dark' : 'light'
  ));

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.content = theme === 'dark' ? '#150f0a' : '#fcf6ec';
    }
    window.localStorage.setItem('profile-theme', theme);
  }, [theme]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen && !gamesOpen) return undefined;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        setGamesOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen, gamesOpen]);

  useEffect(() => {
    if (!gamesOpen) return undefined;

    const onPointerDown = (event) => {
      if (gamesRef.current && !gamesRef.current.contains(event.target)) {
        setGamesOpen(false);
      }
    };

    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [gamesOpen]);

  const closeMenu = () => {
    setMenuOpen(false);
    setGamesOpen(false);
  };

  const closeGames = () => setGamesOpen(false);

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
      <div className="container nav-inner">
        <a className="brand" href="#top" onClick={closeMenu}>
          <span className="brand-mark" aria-hidden="true">TH</span>
          <span className="brand-name">Teodor Hristoforov</span>
        </a>

        <div className="nav-extras">
          <div className="nav-games" ref={gamesRef}>
            <button
              type="button"
              className={`games-toggle${gamesOpen ? ' is-open' : ''}`}
              aria-expanded={gamesOpen}
              aria-haspopup="true"
              onClick={() => setGamesOpen((open) => !open)}
            >
              Games
              <svg className="games-caret" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>

            <div
              className={`games-menu${gamesOpen ? ' is-open' : ''}`}
              role="menu"
              aria-label="Games"
            >
              <span className="games-menu-caption">Opens in a new tab</span>
              {games.map((game) => (
                <a
                  key={game.href}
                  role="menuitem"
                  className="games-menu-item"
                  href={game.href}
                  target="_blank"
                  rel="noreferrer"
                  onClick={closeGames}
                >
                  <span
                    className={`games-menu-icon games-menu-icon--${game.icon}`}
                    aria-hidden="true"
                  >
                    {gameIcons[game.icon]}
                  </span>
                  <span className="games-menu-copy">
                    <span className="games-menu-title">{game.title}</span>
                    <span className="games-menu-desc">{game.desc}</span>
                  </span>
                  <svg
                    className="games-menu-external"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    focusable="false"
                  >
                    <path d="M7 17 17 7M9 7h8v8" />
                  </svg>
                </a>
              ))}
            </div>
          </div>

          <a
            className="games-toggle nav-music"
            href="https://music-6tv.pages.dev"
            target="_blank"
            rel="noreferrer"
          >
            Music
          </a>
        </div>

        <button
          type="button"
          className={`nav-toggle${menuOpen ? ' is-open' : ''}`}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
          <span />
        </button>

        <nav
          id="primary-navigation"
          className={`nav-links${menuOpen ? ' is-open' : ''}`}
          aria-label="Main navigation"
        >
          <button
            type="button"
            className="theme-toggle"
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            aria-pressed={theme === 'light'}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            onClick={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}
          >
            {theme === 'dark' ? (
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M20.2 15.4A8.4 8.4 0 0 1 8.6 3.8 8.4 8.4 0 1 0 20.2 15.4Z" />
              </svg>
            )}
          </button>
          {links.map((link) => (
            <a key={link.href} href={link.href} onClick={closeMenu}>
              {link.label}
            </a>
          ))}
          <div className="nav-games-group" role="group" aria-label="Games">
            <span className="nav-games-label">Games</span>
            {games.map((game) => (
              <a
                key={game.href}
                href={game.href}
                target="_blank"
                rel="noreferrer"
                onClick={closeMenu}
              >
                {game.title}
                <span aria-hidden="true"> ↗</span>
              </a>
            ))}
          </div>
          <div className="nav-games-group" role="group" aria-label="Music">
            <span className="nav-games-label">Music</span>
            <a
              href="https://music-6tv.pages.dev"
              target="_blank"
              rel="noreferrer"
              onClick={closeMenu}
            >
              Music
              <span aria-hidden="true"> ↗</span>
            </a>
          </div>
          <a className="nav-cta" href="#contact" onClick={closeMenu}>
            Hire me
          </a>
        </nav>
      </div>
    </header>
  );
}
