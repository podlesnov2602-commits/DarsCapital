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

// During a reload Chrome can commit the old history state before pagehide.
// Keep one last position per tab as a fallback, scoped to the same entry.
const tabKey = 'dars:last-position';

function readPosition(entry) {
  try {
    const last = JSON.parse(sessionStorage.getItem(tabKey));
    if (last?.entry === entry && Number.isFinite(last.position?.y)) return last.position;
  } catch {
    // Storage may be disabled or contain invalid data.
  }
  return window.history.state?.darsView?.position;
}

function remember(entry) {
  const current = position();
  saveView({ position: current });
  try {
    sessionStorage.setItem(tabKey, JSON.stringify({ entry, position: current }));
  } catch {
    // Live tabs can still restore from memory.
  }
  return current;
}

export default function usePagePosition(pathname) {
  useLayoutEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    const state = window.history.state;
    // React Router supplies a key for links, but not for the initial direct visit.
    const key = state?.key || state?.darsView?.entryId || String(Date.now());
    if (!state?.key && !state?.darsView?.entryId) saveView({ entryId: key });
    const entry = key + ':' + pathname;
    const saved = readPosition(entry);
    let suspended = null;

    restore(saved);
    // Font swaps can shift the browser's scroll anchor even on a detail page.
    // Correct that shift once, unless the visitor has already taken control.
    const inputEvents = ['pointerdown', 'touchstart', 'wheel', 'keydown'];
    let pending = Boolean(saved?.y && document.fonts);
    const cancelCorrection = () => {
      if (!pending) return;
      pending = false;
      inputEvents.forEach(type => window.removeEventListener(type, cancelCorrection));
    };
    if (pending) {
      inputEvents.forEach(type => window.addEventListener(type, cancelCorrection, { passive: true }));
      document.fonts.ready.then(() => {
        if (pending) restore(saved);
        cancelCorrection();
      });
    }

    const suspend = () => {
      if (suspended) return;
      cancelCorrection();
      suspended = remember(entry);
    };
    const resume = () => {
      if (!suspended || document.visibilityState === 'hidden') return;
      restore(suspended);
      suspended = null;
    };
    const visibility = () => document.visibilityState === 'hidden' ? suspend() : resume();
    const beforeLink = event => {
      if (event.target.closest?.('a[href]')) remember(entry);
    };

    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('pagehide', suspend);
    window.addEventListener('pageshow', resume);
    document.addEventListener('click', beforeLink, true);
    return () => {
      cancelCorrection();
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('pagehide', suspend);
      window.removeEventListener('pageshow', resume);
      document.removeEventListener('click', beforeLink, true);
    };
  }, [pathname]);
}
