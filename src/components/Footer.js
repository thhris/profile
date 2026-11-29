import React from 'react';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <span>&copy; {new Date().getFullYear()} Teodor Hristoforov</span>
        <nav className="footer-links" aria-label="Footer navigation">
          <a href="#top">Back to top</a>
          <a href="mailto:theosddoros@gmail.com">Email</a>
          <a
            href="https://www.linkedin.com/in/teodor-hristoforov/"
            target="_blank"
            rel="noreferrer"
          >
            LinkedIn
          </a>
        </nav>
      </div>
    </footer>
  );
}
