import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';

beforeEach(() => {
  window.localStorage.removeItem('profile-theme');
});

test('renders the hero heading and name', () => {
  render(<App />);
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/teodor/i);
  expect(screen.getByRole('link', { name: /view my work/i })).toBeInTheDocument();
});

test('theme toggle switches themes and appears before About', () => {
  render(<App />);
  const toggle = screen.getByRole('button', { name: 'Switch to light mode' });
  const navigation = screen.getByRole('navigation', { name: 'Main navigation' });

  expect(navigation.firstElementChild).toBe(toggle);
  expect(toggle.nextElementSibling).toHaveTextContent('About');

  fireEvent.click(toggle);
  expect(document.documentElement).toHaveAttribute('data-theme', 'light');
  expect(window.localStorage.getItem('profile-theme')).toBe('light');
  expect(screen.getByRole('button', { name: 'Switch to dark mode' })).toHaveAttribute(
    'aria-pressed',
    'true'
  );

  fireEvent.click(screen.getByRole('button', { name: 'Switch to dark mode' }));
  expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
  expect(window.localStorage.getItem('profile-theme')).toBe('dark');
});

test('theme toggle restores the saved theme', () => {
  window.localStorage.setItem('profile-theme', 'light');

  render(<App />);

  expect(document.documentElement).toHaveAttribute('data-theme', 'light');
  expect(screen.getByRole('button', { name: 'Switch to dark mode' })).toHaveAttribute(
    'aria-pressed',
    'true'
  );
});
