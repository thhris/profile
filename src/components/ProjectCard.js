import React, { useId, useState } from 'react';

export default function ProjectCard({ project, onPlay }) {
  const [expanded, setExpanded] = useState(false);
  const detailsId = useId();

  const playable = Boolean(project.playable && onPlay);
  const openGame = () => onPlay(project);

  const mediaProps = playable
    ? {
        role: 'button',
        tabIndex: 0,
        'aria-label': `Play ${project.title}`,
        onClick: openGame,
        onKeyDown: (event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            openGame();
          }
        }
      }
    : {};

  return (
    <article className="project-card">
      <div className={`project-media${playable ? ' project-media--playable' : ''}`} {...mediaProps}>
        {project.badge && <span className="project-badge">{project.badge}</span>}
        <img src={project.image} alt={`${project.title} preview`} loading="lazy" />
        {playable && (
          <span className="project-play-hint" aria-hidden="true">
            <span>▶ Play now</span>
          </span>
        )}
      </div>

      <div className="project-body">
        <h3>{project.title}</h3>
        <p className="project-summary">{project.desc}</p>

        <ul className="tag-list" aria-label={`${project.title} technologies`}>
          {project.tech.map((tech) => (
            <li key={tech}>{tech}</li>
          ))}
        </ul>

        <div className="project-actions">
          <button
            type="button"
            className="project-toggle"
            aria-expanded={expanded}
            aria-controls={detailsId}
            onClick={() => setExpanded((open) => !open)}
          >
            {expanded ? 'Show less' : 'Project details'}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>

          {playable ? (
            <button type="button" className="project-link project-play" onClick={openGame}>
              Play now
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M8 5v14l11-7z" />
              </svg>
            </button>
          ) : (
            project.link && (
              <a className="project-link" href={project.link} target="_blank" rel="noreferrer">
                Open project
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M7 17 17 7" />
                  <path d="M8 7h9v9" />
                </svg>
              </a>
            )
          )}
        </div>

        <p className="project-details" id={detailsId} hidden={!expanded}>
          {project.longDesc}
        </p>
      </div>
    </article>
  );
}
