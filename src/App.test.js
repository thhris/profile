import { render, screen } from '@testing-library/react';
import App from './App';

test('renders the hero heading and name', () => {
  render(<App />);
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/teodor/i);
  expect(screen.getByRole('link', { name: /view my work/i })).toBeInTheDocument();
});
