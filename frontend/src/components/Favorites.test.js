import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { FavoriteButton, FavoritesProvider, useFavorites } from './Favorites';

const first = { id: 'a', title: 'Вилла', status: 'available', price: 100 };
const second = { id: 'b', title: 'Квартира', status: 'available', price: 200 };
const key = 'dars:favorites';

function Selection() {
  const { items, persistent } = useFavorites();
  return <output data-persistent={persistent}>{items.map(p => p.title + ' ' + p.price).join(', ')}</output>;
}

function Example({ catalog = [first, second] }) {
  return (
    <FavoritesProvider catalog={catalog}>
      <FavoriteButton property={first} />
      <FavoriteButton property={second} />
      <Selection />
    </FavoritesProvider>
  );
}

afterEach(() => {
  jest.restoreAllMocks();
  localStorage.clear();
});

test('stores only IDs, newest first, and restores current details after a release', () => {
  const page = render(<Example />);
  fireEvent.click(screen.getByRole('button', { name: /Вилла/ }));
  fireEvent.click(screen.getByRole('button', { name: /Квартира/ }));
  expect(JSON.parse(localStorage.getItem(key))).toEqual(['b', 'a']);
  page.unmount();

  render(<Example catalog={[{ ...first, title: 'Дом', price: 120 }, second]} />);
  expect(screen.getByRole('status').textContent).toBe('Квартира 200, Дом 120');
  const star = screen.getByRole('button', { name: /Квартира/ });
  expect(star.getAttribute('aria-pressed')).toBe('true');
  fireEvent.click(star);
  expect(JSON.parse(localStorage.getItem(key))).toEqual(['a']);
  expect(star.getAttribute('aria-pressed')).toBe('false');
});

test('hidden, unavailable and deleted properties are neither listed nor counted', () => {
  localStorage.setItem(key, JSON.stringify(['a', 'b', 'missing']));
  render(<Example catalog={[{ ...first, hiddenFromCatalog: true }, { ...second, status: 'sold' }]} />);
  expect(screen.getByRole('status').textContent).toBe('');
  expect(screen.queryAllByRole('button')).toHaveLength(0);
});

test('handles malformed storage, duplicates and changes from another tab', () => {
  localStorage.setItem(key, '{');
  render(<Example />);
  expect(screen.getByRole('status').textContent).toBe('');
  localStorage.setItem(key, JSON.stringify(['b', null, 'b', {}]));
  fireEvent(window, new StorageEvent('storage', { key }));
  expect(screen.getByRole('status').textContent).toBe('Квартира 200');
  localStorage.clear();
  fireEvent(window, new StorageEvent('storage'));
  expect(screen.getByRole('status').textContent).toBe('');
});

test.each(['getItem', 'setItem'])('saves in memory if %s fails', method => {
  jest.spyOn(Storage.prototype, method).mockImplementation(() => { throw new Error('blocked'); });
  render(<Example />);
  fireEvent.click(screen.getByRole('button', { name: /Вилла/ }));
  fireEvent.click(screen.getByRole('button', { name: /Квартира/ }));
  const output = screen.getByRole('status');
  expect(output.getAttribute('data-persistent')).toBe('false');
  expect(output.textContent).toBe('Квартира 200, Вилла 100');
});
