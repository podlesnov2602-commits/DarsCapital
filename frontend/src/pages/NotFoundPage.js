import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export default function NotFoundPage({ title = 'Страница не найдена', text = 'Возможно, адрес изменился или объект больше не представлен в каталоге.' }) {
 return <section className="estate-notfound">
  <p className="estate-eyebrow">DARS CAPITAL</p>
  <h1>{title}</h1>
  <p>{text}</p>
  <div className="estate-actions" style={{ justifyContent: 'center', marginTop: 0 }}>
   <Link to="/" className="estate-button">На главную <ArrowUpRight size={18} /></Link>
   <Link to="/villas" className="estate-text-link">Смотреть коллекцию <ArrowUpRight size={18} /></Link>
  </div>
 </section>;
}
