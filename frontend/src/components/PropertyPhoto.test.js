import React from 'react';
import { fireEvent, render } from '@testing-library/react';
import PropertyPhoto from './PropertyPhoto';

function loadImage(image, width, height) {
  Object.defineProperties(image, {
    naturalWidth: { value: width },
    naturalHeight: { value: height },
  });
  fireEvent.load(image);
}

test('only the current portrait uses the whole frame with a matching backdrop', () => {
  const { getByRole, rerender } = render(<PropertyPhoto src="/portrait.jpg" alt="Вход" />);
  const photo = getByRole('img');
  expect(photo.getAttribute('loading')).toBe('lazy');
  loadImage(photo, 800, 1200);
  const frame = photo.parentElement;
  expect(frame.hasAttribute('data-portrait')).toBe(true);
  expect(frame.style.getPropertyValue('--photo-background')).toContain('/portrait.jpg');

  rerender(<PropertyPhoto src="/garden.jpg" alt="Сад" loading="eager" />);
  expect(frame.hasAttribute('data-portrait')).toBe(false);
  expect(frame.style.getPropertyValue('--photo-background')).toBe('');
  const garden = getByRole('img', { name: 'Сад' });
  expect(garden.getAttribute('loading')).toBe('eager');
  loadImage(garden, 1200, 800);
  expect(frame.hasAttribute('data-portrait')).toBe(false);
});
