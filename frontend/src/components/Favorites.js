import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Star } from 'lucide-react';
import properties from '../data/properties.json';

const STORAGE_KEY = 'dars:favorites';
const FavoritesContext = createContext(null);

function readIds() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const ids = JSON.parse(raw);
    if (!Array.isArray(ids)) return [];
    return [...new Set(ids.filter(id => typeof id === 'string' && id.trim()))];
  } catch (error) {
    return error instanceof SyntaxError ? [] : null;
  }
}

export function FavoritesProvider({ children, catalog = properties }) {
  const [selection, setSelection] = useState(() => {
    const ids = readIds();
    return { ids: ids ?? [], persistent: ids !== null };
  });

  // Keep the saved order, but always resolve photos, price and visibility against this release.
  const available = useMemo(() => new Map(
    catalog.filter(p => !p.hiddenFromCatalog && p.status === 'available')
      .map(p => [String(p.id), p])
  ), [catalog]);
  const items = selection.ids.map(id => available.get(id)).filter(Boolean);

  useEffect(() => {
    if (!selection.persistent) return;
    const sync = () => {
      const ids = readIds();
      if (ids !== null) setSelection({ ids, persistent: true });
    };
    const onStorage = event => {
      if (event.key === STORAGE_KEY || event.key === null) sync();
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener('pageshow', sync);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('pageshow', sync);
    };
  }, [selection.persistent]);

  function toggle(id) {
    const latest = selection.persistent ? readIds() : null;
    const current = latest ?? selection.ids;
    const ids = current.includes(id) ? current.filter(key => key !== id) : [id, ...current];
    let persistent = latest !== null;
    if (persistent) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
      } catch {
        persistent = false;
      }
    }
    setSelection({ ids, persistent });
  }

  return (
    <FavoritesContext.Provider value={{
      items, toggle, persistent: selection.persistent,
      canSave: id => available.has(id),
      isSaved: id => selection.ids.includes(id),
    }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  return useContext(FavoritesContext);
}

export function FavoriteButton({ property }) {
  const { isSaved, canSave, toggle } = useFavorites();
  const id = String(property.id);
  if (!canSave(id)) return null;
  const saved = isSaved(id);
  const action = saved ? 'Убрать из избранного' : 'Добавить в избранное';
  return (
    <button
      type="button"
      className="estate-favorite"
      title={action}
      aria-label={action + ' · ' + property.title}
      aria-pressed={saved}
      onClick={() => toggle(id)}
    >
      <Star size={22} strokeWidth={1.7} aria-hidden="true" />
    </button>
  );
}
