import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import { useFavorites } from '../components/Favorites';
import PropertyCard from '../components/PropertyCard';

export default function FavoritesPage() {
  const { items, persistent } = useFavorites();
  useEffect(() => {
    const title = document.title;
    const robots = document.head.querySelector('meta[name="robots"]');
    const previous = robots?.content;
    document.title = 'Избранное | DARS CAPITAL';
    if (robots) robots.content = 'noindex, follow';
    return () => {
      document.title = title;
      if (robots) robots.content = previous;
    };
  }, []);

  return (
    <div className="estate-catalog">
      <section className="estate-section">
        <p className="estate-eyebrow"><Link to="/">DARS CAPITAL</Link> / КОЛЛЕКЦИЯ</p>
        <div className="estate-section-heading estate-page-heading">
          <div>
            <h1>Избранное</h1>
            <p>{persistent
              ? 'Подборка сохраняется в этом браузере на вашем устройстве.'
              : 'Браузер запретил сохранение. Подборка доступна до перезагрузки страницы.'}</p>
          </div>
          <span className="estate-catalog-count" aria-live="polite">Сохранено · {items.length}</span>
        </div>
        {items.length ? (
          <div className="estate-grid">
            {items.map((property, index) => (
              <PropertyCard key={property.id} property={property} index={index} />
            ))}
          </div>
        ) : (
          <div className="estate-empty estate-favorites-empty">
            <Star size={32} strokeWidth={1.4} aria-hidden="true" />
            <h2>В избранном пока пусто</h2>
            <p>Нажмите на звёздочку на фотографии объекта, чтобы добавить его в подборку.</p>
            <nav aria-label="Разделы каталога">
              <Link className="estate-button" to="/apartments">Апартаменты</Link>
              <Link className="estate-button" to="/villas">Виллы</Link>
              <Link className="estate-button" to="/commerce">Коммерция</Link>
            </nav>
          </div>
        )}
      </section>
    </div>
  );
}
