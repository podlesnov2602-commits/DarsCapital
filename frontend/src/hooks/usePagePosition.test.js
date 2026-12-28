import { act, renderHook } from '@testing-library/react';
import usePagePosition, { useEntryState } from './usePagePosition';

const originalScrollTo = window.scrollTo;
const originalY = window.scrollY;

beforeEach(() => {
  window.history.replaceState({ idx: 3, key: 'villas', usr: { source: 'menu' } }, '');
  window.scrollY = 0;
  window.scrollTo = jest.fn(({ top }) => { window.scrollY = top; });
});

afterEach(() => {
  window.scrollTo = originalScrollTo;
  window.scrollY = originalY;
  window.history.replaceState(null, '');
  sessionStorage.removeItem('dars:last-position');
  delete document.visibilityState;
  delete document.fonts;
  document.querySelector('[data-property-id]')?.remove();
});

function visibility(value) {
  Object.defineProperty(document, 'visibilityState', { configurable: true, value });
  document.dispatchEvent(new Event('visibilitychange'));
}

test('resume restores a lost position only once, including when history writes are blocked', () => {
  renderHook(() => usePagePosition('/property/124'));
  const write = jest.spyOn(window.history, 'replaceState').mockImplementationOnce(() => {
    throw new Error('blocked');
  });
  window.scrollY = 1240;
  visibility('hidden');
  window.scrollY = 0;
  window.dispatchEvent(new Event('pagehide'));
  visibility('visible');
  expect(window.scrollY).toBe(1240);
  window.scrollY = 1320;
  window.dispatchEvent(new Event('pageshow'));
  expect(window.scrollY).toBe(1320);
  write.mockRestore();
});

test('reload restores filters and the same card after a catalogue reorder', () => {
  const card = document.createElement('article');
  card.dataset.propertyId = '127';
  let top = 1500;
  Object.defineProperties(card, { offsetTop: { get: () => top }, offsetHeight: { value: 500 } });
  document.body.appendChild(card);
  const useCatalog = () => {
    const filters = useEntryState('filters', { sort: 'desc' });
    usePagePosition('/villas');
    return filters;
  };
  const page = renderHook(useCatalog);
  act(() => page.result.current[1]({ sort: 'asc' }));
  window.scrollY = 1650;
  window.dispatchEvent(new Event('pagehide'));
  expect(window.history.state).toMatchObject({ idx: 3, key: 'villas', usr: { source: 'menu' } });
  page.unmount();
  top = 2200;
  window.scrollY = 0;
  const reload = renderHook(useCatalog);
  expect(reload.result.current[0].sort).toBe('asc');
  expect(window.scrollY).toBe(2350);
});

test('a missing card falls back to pixels and a new route starts at the top', () => {
  window.history.replaceState({ darsView: { position: { y: 820, card: 'gone', offset: -40 } } }, '');
  const page = renderHook(path => usePagePosition(path), { initialProps: '/apartments' });
  expect(window.scrollY).toBe(820);
  window.history.replaceState({ key: 'new' }, '');
  page.rerender('/property/124');
  expect(window.scrollY).toBe(0);
});

test('reload keeps the latest reading position even if history was frozen before pagehide', () => {
  const page = renderHook(() => usePagePosition('/property/127'));
  const frozen = window.history.state;
  window.scrollY = 1760;
  window.dispatchEvent(new Event('pagehide'));
  page.unmount();
  window.history.replaceState(frozen, '');
  window.scrollY = 0;
  const reload = renderHook(() => usePagePosition('/property/127'));
  expect(window.scrollY).toBe(1760);
  reload.unmount();
  window.history.replaceState({ key: 'fresh' }, '');
  renderHook(() => usePagePosition('/property/127'));
  expect(window.scrollY).toBe(0);
});

test.each([false, true])('corrects font shifts unless the visitor took control (%s)', async interacted => {
  window.history.replaceState({ key: 'detail', darsView: { position: { y: 1560 } } }, '');
  let loaded;
  document.fonts = { ready: new Promise(resolve => { loaded = resolve; }) };
  renderHook(() => usePagePosition('/property/127'));
  if (interacted) window.dispatchEvent(new Event('wheel'));
  window.scrollY = 1612;
  loaded();
  await document.fonts.ready;
  expect(window.scrollY).toBe(interacted ? 1612 : 1560);
});
