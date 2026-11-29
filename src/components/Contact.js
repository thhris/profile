import React from 'react';

export default function Contact() {
  return (
    <section id="contact" className="section">
      <div className="container">
        <div className="contact-panel">
          <span className="eyebrow">Let&apos;s talk</span>
          <h2>Have an idea worth building?</h2>
          <p>
            I&apos;m always open to discussing new projects, creative ideas or
            opportunities to be part of an amazing team. The fastest way to reach me is
            by email.
          </p>

          <div className="contact-actions">
            <a className="btn btn-primary" href="mailto:theosddoros@gmail.com">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m3 7 9 6 9-6" />
              </svg>
              Email me
            </a>
            <a
              className="btn btn-ghost"
              href="https://www.linkedin.com/in/teodor-hristoforov/"
              target="_blank"
              rel="noreferrer"
            >
              LinkedIn
            </a>
            <a
              className="btn btn-ghost"
              href="https://github.com/thhris"
              target="_blank"
              rel="noreferrer"
            >
              GitHub
            </a>
          </div>

          <p className="contact-note">Based in the UK &middot; Open to remote opportunities</p>
        </div>
      </div>
    </section>
  );
}
