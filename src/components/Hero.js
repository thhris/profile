import React from 'react';

const facts = [
  { value: '.NET', label: 'APIs & services' },
  { value: 'Angular', label: 'Modern front ends' },
  { value: 'Azure', label: 'Cloud & serverless' },
];

export default function Hero() {
  return (
    <section id="top" className="hero">
      <div className="container hero-inner">
        <div className="hero-copy">
          <span className="eyebrow">
            <span className="status-dot" aria-hidden="true" />
            Full Stack Developer
          </span>

          <h1>
            Teodor <span className="gradient-text">Hristoforov</span>
          </h1>

          <p className="hero-lede">
            I design and build scalable, secure and user-centric applications across
            .NET, Angular and Azure &mdash; from API design and cloud infrastructure to
            polished, accessible interfaces.
          </p>

          <div className="button-group">
            <a className="btn btn-primary" href="#projects">
              View my work
            </a>
            <a className="btn btn-ghost" href="#contact">
              Get in touch
            </a>
          </div>

          <ul className="hero-facts">
            {facts.map((fact) => (
              <li key={fact.value}>
                <strong>{fact.value}</strong>
                <span>{fact.label}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="hero-visual">
          <div className="portrait-frame">
            <img
              src={`${process.env.PUBLIC_URL}/profile.jpeg`}
              alt="Portrait of Teodor Hristoforov"
              width="900"
              height="1200"
            />
          </div>

          <div className="floating-card floating-card-top">
            <span className="floating-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="m12 3 1.8 4.6L18 9.5l-4.2 1.9L12 16l-1.8-4.6L6 9.5l4.2-1.9L12 3Z" />
                <path d="m18.5 15 .8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z" />
              </svg>
            </span>
            <span className="floating-text">
              <strong>AI-assisted</strong>
              <span className="floating-sub">Reliable delivery</span>
            </span>
          </div>

          <div className="floating-card floating-card-middle">
            <span className="floating-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="m8 9-3 3 3 3" />
                <path d="m16 9 3 3-3 3" />
                <path d="m14 5-4 14" />
              </svg>
            </span>
            <span className="floating-text">
              <strong>Clean code</strong>
              <span className="floating-sub">Built to last</span>
            </span>
          </div>

          <div className="floating-card floating-card-bottom">
            <span className="floating-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17.5 19a4.5 4.5 0 0 0 .5-8.97A6 6 0 0 0 6.1 9.2 4 4 0 0 0 7 17" />
                <path d="m9 13 3 3 3-3" />
                <path d="M12 10v6" />
              </svg>
            </span>
            <span className="floating-text">
              <strong>Cloud native</strong>
              <span className="floating-sub">Azure &amp; AWS</span>
            </span>
          </div>
        </div>
      </div>

      <a className="scroll-cue" href="#about" aria-label="Scroll to about section">
        <span />
      </a>
    </section>
  );
}
