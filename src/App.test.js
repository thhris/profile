import { fireEvent, render, screen, within } from '@testing-library/react';
import App from './App';

beforeEach(() => {
  window.localStorage.removeItem('profile-theme');
});

test('renders the hero heading and name', () => {
  render(<App />);
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/teodor/i);
  expect(screen.getByRole('link', { name: /view my work/i })).toBeInTheDocument();
});

test('defaults to the light theme when no preference is saved', () => {
  render(<App />);

  expect(document.documentElement).toHaveAttribute('data-theme', 'light');
  expect(screen.getByRole('button', { name: 'Switch to dark mode' })).toHaveAttribute(
    'aria-pressed',
    'true'
  );
  expect(window.localStorage.getItem('profile-theme')).toBe('light');
});

test('theme toggle switches themes and appears before About', () => {
  render(<App />);
  const toggle = screen.getByRole('button', { name: 'Switch to dark mode' });
  const navigation = screen.getByRole('navigation', { name: 'Main navigation' });

  expect(navigation.firstElementChild).toBe(toggle);
  expect(toggle.nextElementSibling).toHaveTextContent('About');

  fireEvent.click(toggle);
  expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
  expect(window.localStorage.getItem('profile-theme')).toBe('dark');
  expect(screen.getByRole('button', { name: 'Switch to light mode' })).toHaveAttribute(
    'aria-pressed',
    'false'
  );

  fireEvent.click(screen.getByRole('button', { name: 'Switch to light mode' }));
  expect(document.documentElement).toHaveAttribute('data-theme', 'light');
  expect(window.localStorage.getItem('profile-theme')).toBe('light');
});

test('theme toggle restores the saved theme', () => {
  window.localStorage.setItem('profile-theme', 'dark');

  render(<App />);

  expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
  expect(screen.getByRole('button', { name: 'Switch to light mode' })).toHaveAttribute(
    'aria-pressed',
    'false'
  );
});

test('footer keeps contact links but no game entry', () => {
  render(<App />);

  const footer = screen.getByRole('contentinfo');

  expect(screen.getByRole('link', { name: 'Back to top' })).toBeInTheDocument();
  expect(
    within(footer).getByRole('link', { name: 'LinkedIn' })
  ).toBeInTheDocument();
  expect(
    within(footer).queryByRole('link', { name: /play bad dates/i })
  ).not.toBeInTheDocument();
});

test('header renders Music link next to Games', () => {
  render(<App />);

  const banner = screen.getByRole('banner');
  const gamesButton = within(banner).getByRole('button', { name: 'Games' });
  const musicLinks = within(banner).getAllByRole('link', { name: /Music/ });

  expect(musicLinks.length).toBeGreaterThanOrEqual(1);
  musicLinks.forEach((link) => {
    expect(link).toHaveAttribute('href', 'https://music-6tv.pages.dev');
    expect(link).toHaveAttribute('target', '_blank');
  });
  expect(gamesButton.closest('.nav-extras')).toContainElement(musicLinks[0]);
});
