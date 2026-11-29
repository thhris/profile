import React from 'react';

const skillGroups = [
  {
    title: 'Languages',
    skills: ['C#', 'TypeScript', 'JavaScript', 'Java', 'Python', 'PHP', 'HTML & CSS'],
  },
  {
    title: 'Frameworks',
    skills: ['.NET', 'Angular', 'MAUI', 'Entity Framework', 'REST APIs'],
  },
  {
    title: 'Cloud & DevOps',
    skills: [
      'Azure Functions',
      'Azure Blob Storage',
      'Azure Active Directory',
      'Azure DevOps',
      'Azure Pipelines',
      'Azure Virtual Machines',
      'AWS Lambda',
      'AWS S3',
      'Jenkins',
      'Git',
      'Subversion',
    ],
  },
  {
    title: 'Data',
    skills: ['MSSQL', 'MySQL', 'PostgreSQL'],
  },
  {
    title: 'AI & automation',
    skills: [
      'AI-assisted development',
      'Local AI models',
      'Agent harnesses',
      'Prompt engineering',
      'AI fundamentals',
    ],
  },
  {
    title: 'Testing & tooling',
    skills: ['NUnit', 'xUnit', 'Moq', 'Jira', 'Trello', 'Kanban'],
  },
];

export default function Skills() {
  return (
    <section id="skills" className="section">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">Toolkit</span>
          <h2>Skills &amp; technologies</h2>
          <p>
            The tools I reach for most often, from everyday development to cloud
            delivery and quality assurance.
          </p>
        </div>

        <div className="skills-grid">
          {skillGroups.map((group) => (
            <article className="skill-group" key={group.title}>
              <h3>{group.title}</h3>
              <ul>
                {group.skills.map((skill) => (
                  <li key={skill}>{skill}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
