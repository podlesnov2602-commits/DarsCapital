import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { briefFacts, formatPrice, isRental, typeLabel, statusLabel } from '../lib/property';
import PropertyPhoto from './PropertyPhoto';
import { FavoriteButton } from './Favorites';

export default function PropertyCard({ property: p, index = 0 }) {
  return (
    <article className="estate-card" data-property-id={p.id} data-reveal style={{ '--reveal-i': index % 3 }}>
      <Link to={`/property/${p.id}`} className="estate-card-link">
        <div className="estate-card-image">
          <PropertyPhoto src={p.images?.[0]} alt={p.title} />
          <span className="estate-photo-count">{p.images?.length || 0} фото</span>
          {statusLabel(p) && <span className="estate-status">{statusLabel(p)}</span>}
        </div>
        <div className="estate-card-body">
          <p className="estate-eyebrow">{typeLabel(p)}</p>
          <h3>{p.title}</h3>
          {p.location && <p className="estate-location"><MapPin size={14} />{p.location}</p>}
          <div className="estate-facts">{briefFacts(p).map(f => <span key={f}>{f}</span>)}</div>
          <p className="estate-card-price">{formatPrice(p.price, isRental(p))}</p>
          {p.short_description && <p className="estate-card-summary">{p.short_description}</p>}
          <div className="estate-card-bottom">
            <span>Подробнее об объекте</span>
            <ArrowUpRight className="estate-card-arrow" size={20} aria-hidden="true" />
          </div>
        </div>
      </Link>
      <FavoriteButton property={p} />
    </article>
  );
}
