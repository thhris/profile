import React, { useState } from 'react';
import projects from '../data/projects.json';
import ProjectCard from './ProjectCard';
import GameModal from './GameModal';

/** Resolve a public/ asset path against the app's deployed base URL. */
function resolvePath(path) {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${process.env.PUBLIC_URL || ''}${normalized}`;
}

export default function Projects() {
  const [activeGame, setActiveGame] = useState(null);

  return (
    <section id="projects" className="section">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">Selected work</span>
          <h2>Projects I&apos;ve built</h2>
          <p>
            A mix of full stack products, cloud services and experiments. Open a card
            to see how each one came together.
          </p>
        </div>

        <div className="projects-grid">
          {projects.map((project) => (
            <ProjectCard
              key={project.title}
              project={{
                ...project,
                image: resolvePath(project.image),
                link: resolvePath(project.link)
              }}
              onPlay={setActiveGame}
            />
          ))}
        </div>
      </div>

      {activeGame && (
        <GameModal
          title={activeGame.title}
          src={activeGame.link}
          onClose={() => setActiveGame(null)}
        />
      )}
    </section>
  );
}
