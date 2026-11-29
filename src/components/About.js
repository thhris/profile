import React from 'react';

const highlights = [
  {
    title: 'Full stack delivery',
    description: 'From database design and APIs to polished, accessible interfaces.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="6" rx="1.5" />
        <rect x="3" y="14" width="18" height="6" rx="1.5" />
        <path d="M7 7h.01M7 17h.01" />
      </svg>
    ),
  },
  {
    title: 'Cloud-native mindset',
    description: 'Serverless functions, pipelines and services that scale without drama.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17.5 19a4.5 4.5 0 0 0 .5-8.97A6 6 0 0 0 6.1 9.2 4 4 0 0 0 7 17" />
        <path d="M12 12v6" />
        <path d="m9 15 3 3 3-3" />
      </svg>
    ),
  },
  {
    title: 'Quality first',
    description: 'Testable code, clear boundaries and a healthy obsession with details.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3 4.5 6v5.5c0 4.5 3.2 7.7 7.5 9.5 4.3-1.8 7.5-5 7.5-9.5V6Z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    ),
  },
];

export default function About() {
  return (
    <section id="about" className="section">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">About me</span>
          <h2>Curious by nature. Engineer by trade.</h2>
        </div>

        <div className="about-grid">
          <div className="about-copy">
            <p>
              I started my journey in software development in Bulgaria, driven by a
              curiosity for computers and a need to understand how everything works.
              That path led me to the United Kingdom, where I studied
              <strong> Computer Science at the University of Essex</strong>.
            </p>
            <p>
              Over the years I&apos;ve honed my skills across languages and frameworks,
              building robust and scalable applications. My passion lies in creating
              efficient solutions that meet real user needs &mdash; and feel effortless
              to use.
            </p>
            <p>
              Today I work across the stack: designing APIs, shipping cloud services and
              shaping interfaces that stay out of the user&apos;s way.
            </p>
          </div>

          <div className="about-highlights">
            {highlights.map((item) => (
              <article className="highlight-card" key={item.title}>
                <span className="highlight-icon" aria-hidden="true">{item.icon}</span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>

        <aside className="ai-panel" aria-labelledby="ai-panel-title">
          <span className="ai-icon" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="m12 3 1.8 4.6L18 9.5l-4.2 1.9L12 16l-1.8-4.6L6 9.5l4.2-1.9L12 3Z" />
              <path d="m18.5 15 .8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z" />
            </svg>
          </span>
          <div className="ai-copy">
            <span className="eyebrow">AI in practice</span>
            <h3 id="ai-panel-title">AI, used deliberately</h3>
            <p>
              I use AI tools in my day-to-day work at the companies I&apos;ve worked
              with to boost productivity and make code more reliable and testable
              &mdash; never as a substitute for understanding it. I also have hands-on
              experience with local AI models and have attended Microsoft seminars
              covering AI fundamentals, agent harnesses and practical skills.
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
