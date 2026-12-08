import React from 'react';
import { Phone, Mail, Instagram } from 'lucide-react';

export function ContactBlock({ headingLevel: H = 'h2' }) {
 return <div className="estate-contact-grid" data-reveal>
  <div className="estate-contact-list">
   <H>Контактная информация</H>
   <div className="estate-contact-item"><Phone size={20} aria-hidden="true" /><div><small>Телефон / WhatsApp</small><a href="tel:+77077157249">+7 707 715 72 49</a></div></div>
   <div className="estate-contact-item"><Mail size={20} aria-hidden="true" /><div><small>Email</small><a href="mailto:darscapital@gmail.com">darscapital@gmail.com</a></div></div>
   <div className="estate-contact-item"><Instagram size={20} aria-hidden="true" /><div><small>Instagram</small><a href="https://www.instagram.com/d.darsil" target="_blank" rel="noopener noreferrer">@d.darsil</a></div></div>
  </div>
  <div className="estate-contact-action">
   <p className="estate-eyebrow" style={{ color: 'var(--lux-accent)' }}>ПЕРСОНАЛЬНАЯ КОНСУЛЬТАЦИЯ</p>
   <H>Обсудим ваш запрос</H>
   <p>Свяжитесь с нами удобным способом: по телефону, в WhatsApp или через Instagram. Консультант ответит и предложит подходящие варианты.</p>
   <a href="tel:+77077157249" className="estate-cta-button estate-cta-call">Позвонить</a>
   <a href="https://wa.me/77077157249" target="_blank" rel="noopener noreferrer" className="estate-cta-button estate-cta-whatsapp">Написать в WhatsApp</a>
  </div>
 </div>;
}

export default function ContactPage() {
 return <div className="estate-shell">
  <header className="estate-shell-intro">
   <p className="estate-eyebrow">КОНТАКТЫ</p>
   <h1>Свяжитесь с нами</h1>
   <p>Мы всегда готовы ответить на ваши вопросы и предложить лучшие варианты недвижимости.</p>
  </header>
  <section className="estate-section" style={{ paddingTop: 0 }}><ContactBlock /></section>
 </div>;
}
