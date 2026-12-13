import React from 'react';
import {render, fireEvent, act, cleanup} from '@testing-library/react';
import ZoomablePhoto from './ZoomablePhoto';

let onResize;
let disconnect;
beforeEach(() => {
 disconnect = jest.fn();
 global.ResizeObserver = class {
  constructor(callback) { onResize = callback; }
  observe() {}
  disconnect() { disconnect(); }
 };
});
afterEach(() => { cleanup(); delete global.ResizeObserver; });
test('rotation resets a zoomed image to fit the new viewport', () => {
 const {container, unmount} = render(<ZoomablePhoto src="/photo.jpg" alt="Дом" onPrevious={jest.fn()} onNext={jest.fn()}/>);
 const image = container.querySelector('img'), viewport = image.parentElement;
 Object.defineProperties(image, {naturalWidth: {value: 1200}, naturalHeight: {value: 800}});
 viewport.getBoundingClientRect = () => ({left: 0, top: 0, width: 600, height: 400});
 fireEvent.touchStart(viewport, {touches: [{clientX: 250, clientY: 200}, {clientX: 350, clientY: 200}]});
 fireEvent.touchMove(viewport, {touches: [{clientX: 200, clientY: 200}, {clientX: 400, clientY: 200}]});
 expect(image.style.transform).toContain('scale(2)');
 act(() => onResize());
 expect(image.style.transform).toBe('translate(0px, 0px) scale(1)');
 unmount();
 expect(disconnect).toHaveBeenCalledTimes(1);
});
test('swiping at normal size still moves to the next photo', () => {
 const next = jest.fn();
 const {container} = render(<ZoomablePhoto src="/photo.jpg" alt="Дом" onPrevious={jest.fn()} onNext={next}/>);
 const viewport = container.firstChild;
 fireEvent.touchStart(viewport, {touches: [{clientX: 250, clientY: 200}]});
 fireEvent.touchEnd(viewport, {touches: [], changedTouches: [{clientX: 150, clientY: 200}]});
 expect(next).toHaveBeenCalledTimes(1);
});
