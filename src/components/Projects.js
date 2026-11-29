import React from 'react';
import projects from '../data/projects.json';
import ProjectCard from './ProjectCard';

function resolveImage(image) {
  if (!image) return '';
  const path = image.startsWith('/') ? image : `/${image}`;
  return `${process.env.PUBLIC_URL || ''}${path}`;
}

export default function Projects() {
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
              project={{ ...project, image: resolveImage(project.image) }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
