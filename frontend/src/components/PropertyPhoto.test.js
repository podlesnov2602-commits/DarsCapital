import React from 'react';
import { act, fireEvent, render } from '@testing-library/react';
import PropertyPhoto, { GalleryThumbnail } from './PropertyPhoto';

function loadImage(image, width, height) {
  Object.defineProperties(image, {
    naturalWidth: { value: width, configurable: true },
    naturalHeight: { value: height, configurable: true },
  });
  fireEvent.load(image);
}

test('the same preview node switches orientation without a background copy', () => {
  const { getByRole, rerender } = render(<PropertyPhoto src="/portrait.jpg" alt="Вход" />);
  const image = getByRole('img');
  expect(image.getAttribute('loading')).toBe('lazy');
  loadImage(image, 800, 1200);
  const frame = image.parentElement;
  expect(frame.dataset.portrait).toBe('true');
  expect(frame.style.getPropertyValue('--photo-background')).toBe('');

  rerender(<PropertyPhoto src="/garden.jpg" alt="Сад" loading="eager" portrait={false} />);
  expect(getByRole('img', { name: 'Сад' })).toBe(image);
  expect(frame.dataset.portrait).toBe('false');
  expect(image.getAttribute('decoding')).toBe('sync');
});

test('a late decode cannot replace a newer selection', async () => {
  const ready = jest.fn();
  const thumbs = selected => ['/one.jpg', '/two.jpg'].map((src, index) =>
    <GalleryThumbnail key={src} src={src} index={index} selected={selected === index} onReady={ready} />
  );
  const { container, rerender } = render(thumbs(0));
  const [first, second] = container.querySelectorAll('img');
  let finishFirst, finishSecond;
  first.decode = () => new Promise(resolve => { finishFirst = resolve; });
  second.decode = () => new Promise(resolve => { finishSecond = resolve; });
  loadImage(first, 800, 1200);
  loadImage(second, 1200, 800);
  expect(first.parentElement.dataset.portrait).toBe('true');
  expect(second.getAttribute('loading')).toBe('lazy');
  rerender(thumbs(1));
  expect(second.getAttribute('loading')).toBe('eager');
  expect(ready).not.toHaveBeenCalled();
  await act(async () => finishSecond());
  await act(async () => finishFirst());
  expect(ready).toHaveBeenCalledTimes(1);
  expect(ready).toHaveBeenCalledWith({ index: 1, src: '/two.jpg', portrait: false });
});
