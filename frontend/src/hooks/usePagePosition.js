import { useLayoutEffect, useRef, useState } from 'react';

// Keep the snapshot on this history entry, alongside React Router's own state.
// A new visit to the same URL gets a fresh entry, even in another tab.
function saveView(patch) {
  const state = window.history.state;
  try {
    window.history.replaceState({ ...state, darsView: { ...state?.darsView, ...patch } }, '');
  } catch {
    // Some browsers restrict history writes while a page is being suspended.
  }
}

// Restore layout-affecting controls before the first scroll measurement.
export function useEntryState(name, initial) {
  const [value, setValue] = useState(() => window.history.state?.darsView?.[name] ?? initial);
  const previous = useRef(value);
  useLayoutEffect(() => {
    if (previous.current !== value) {
      saveView({ [name]: value });
      previous.current = value;
    }
  }, [name, value]);
  return [value, setValue];
}

// Layout coordinates ignore entrance animations and the hover transform on cards.
function pageTop(element) {
  let top = 0;
  for (let node = element; node; node = node.offsetParent) top += node.offsetTop;
  return top;
}

function position() {
  const y = Math.max(0, window.scrollY);
  if (y > 0) {
    const header = document.querySelector('.estate-site-header')?.offsetHeight || 0;
    for (const card of document.querySelectorAll('[data-property-id]')) {
      const offset = pageTop(card) - y;
      if (offset >= window.innerHeight) break;
      if (offset + card.offsetHeight > header) {
        return { y, card: card.dataset.propertyId, offset };
      }
    }
  }
  return { y };
}

function restore(saved) {
  const card = saved?.card && Array.from(document.querySelectorAll('[data-property-id]'))
    .find(node => node.dataset.propertyId === saved.card);
  const top = card ? pageTop(card) - saved.offset : saved?.y ?? 0;
  if (Math.abs(window.scrollY - top) > 0.5) {
    window.scrollTo({ top, left: 0, behavior: 'instant' });
  }
}

export default function usePagePosition(pathname) {
  useLayoutEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    const saved = window.history.state?.darsView?.position;
    let suspended = null;
    let active = true;

    restore(saved);
    // Web fonts can reflow a long grid. Never pull a visitor back after they scroll.
    if (saved?.card && document.fonts) {
      const start = window.scrollY;
      document.fonts.ready.then(() => {
        if (active && !suspended && window.scrollY === start) restore(saved);
      });
    }

    const suspend = () => {
      if (suspended) return;
      suspended = position();
      saveView({ position: suspended });
    };
    const resume = () => {
      if (!suspended || document.visibilityState === 'hidden') return;
      restore(suspended);
      suspended = null;
    };
    const visibility = () => document.visibilityState === 'hidden' ? suspend() : resume();
    const beforeLink = event => {
      if (event.target.closest?.('a[href]')) saveView({ position: position() });
    };

    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('pagehide', suspend);
    window.addEventListener('pageshow', resume);
    document.addEventListener('click', beforeLink, true);
    return () => {
      active = false;
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('pagehide', suspend);
      window.removeEventListener('pageshow', resume);
      document.removeEventListener('click', beforeLink, true);
    };
  }, [pathname]);
}
