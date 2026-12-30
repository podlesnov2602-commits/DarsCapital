import React from 'react';
import '../styles/winter27.css';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ShieldCheck, Compass, KeyRound, Mail, X } from 'lucide-react';
import heroPhoto from '../assets/hillside-villa-sunset.jpg';
import PropertyCard from '../components/PropertyCard';
import properties from '../data/properties.json';
import { inCategory } from '../lib/property';

const collections = [
 ['Виллы и резиденции', 'Пространство для вашей жизни', 'villa', '/villas'],
 ['Апартаменты', 'Город в вашем ритме', 'apartment', '/apartments'],
 ['Коммерческая недвижимость', 'Адрес для вашего бизнеса', 'commerce', '/commerce'],
];
const process = [
 ['Знакомство', 'Обсуждаем ваш образ жизни, задачи, район и бюджет.'],
 ['Подборка', 'Готовим короткий список объектов, которые действительно подходят.'],
 ['Просмотры', 'Организуем показы в удобное время и отвечаем на вопросы по каждому объекту.'],
 ['Сделка', 'Сопровождаем переговоры и следующие шаги до передачи ключей.'],
];
const values = [
 [Compass, 'Понимаем ваш запрос', 'Учитываем образ жизни, задачи и приоритеты при выборе недвижимости.'],
 [ShieldCheck, 'Внимательны к деталям', 'Помогаем разобраться в характеристиках объекта и условиях сделки.'],
 [KeyRound, 'Остаёмся рядом', 'От первого знакомства и просмотра до передачи ключей с персональным консультантом.'],
];
// Curated selection for the homepage; hidden or sold objects drop out and the next featured one fills the slot.
const FEATURED_IDS = ['53', '85', '32'];
const FEATURED_COUNT = 3;

export function pickFeatured(list) {
 const available = list.filter(p => !p.hiddenFromCatalog && p.status === 'available');
 const picked = FEATURED_IDS.map(id => available.find(p => p.id === id)).filter(Boolean);
 for (const pool of [available.filter(p => p.featured), available]) {
  for (const p of pool) {
   if (picked.length >= FEATURED_COUNT) break;
   if (!picked.includes(p)) picked.push(p);
  }
 }
 return picked.slice(0, FEATURED_COUNT);
}

// Midnight in Almaty. Keep the regular hero outside this one holiday season.
const holidayStart = Date.parse('2026-12-30T00:00:00+05:00');
const holidayEnd = Date.parse('2027-01-15T00:00:00+05:00');

function useHolidaySeason() {
 const [now, setNow] = React.useState(Date.now);
 React.useEffect(() => {
  const next = now < holidayStart ? holidayStart : holidayEnd;
  if (now >= next) return;
  const refresh = () => setNow(Date.now());
  const timer = window.setTimeout(refresh, Math.max(0, Math.min(next - Date.now(), 2147483647)));
  document.addEventListener('visibilitychange', refresh);
  return () => {
   window.clearTimeout(timer);
   document.removeEventListener('visibilitychange', refresh);
  };
 }, [now]);
 return now >= holidayStart && now < holidayEnd;
}

function HolidayHero({ children }) {
 const card = React.useRef(null);
 return <section className="estate-hero winter27">
  <img src="/winter-2027.jpg" alt="" fetchPriority="high" />
  <div className="estate-hero-shade" />
  <div className="winter27-snow" aria-hidden="true">
   {Array.from({ length: 52 }, (_, i) => <i key={i} style={{
    left: (i * 37 % 100) + '%',
    animationDelay: -(i * 17 % 100) / 10 + 's',
    animationDuration: 9 + (i % 6) * 1.4 + 's',
    width: 1 + i % 3,
   }} />)}
  </div>
  <div className="estate-hero-content">
   <p className="estate-eyebrow">DARS CAPITAL · 2027</p>
   <h1>С Новым <em>годом!</em></h1>
   <p className="estate-hero-copy">Пусть в новом году будет больше добрых новостей, долгих разговоров с близкими и счастливых вечеров дома.</p>
   <button type="button" className="winter27-open" aria-haspopup="dialog" onClick={() => card.current.showModal()}>
    <Mail size={18} strokeWidth={1.5} aria-hidden="true" /> Открытка от команды DARS CAPITAL
   </button>
   <div className="estate-actions">{children}</div>
  </div>
  <dialog ref={card} aria-label="Новогодняя открытка DARS CAPITAL" onClick={e => {
   if (e.target === e.currentTarget) card.current.close();
  }}>
   <img src="/new-year-2027.webp" alt="Пусть у вашей мечты появится адрес. DARS CAPITAL" loading="lazy" />
   <button type="button" aria-label="Закрыть открытку" onClick={() => card.current.close()}><X size={22} /></button>
  </dialog>
 </section>;
}

export default function HomePage() {
 const holiday = useHolidaySeason();
 const categoryLinks = <><Link to="/villas" className="estate-button">Виллы</Link><Link to="/apartments" className="estate-button">Апартаменты</Link><Link to="/commerce" className="estate-button">Коммерция</Link></>;
 const available = properties.filter(p => !p.hiddenFromCatalog && p.status === 'available');
 const featured = pickFeatured(properties);
 return <div className="estate-home">
  {holiday ? <HolidayHero>{categoryLinks}</HolidayHero> : <section className="estate-hero">
   <img src={heroPhoto} alt="Современная вилла с панорамным остеклением и бассейном на склоне холма в закатном свете" fetchPriority="high" />
   <div className="estate-hero-shade" />
   <div className="estate-hero-content">
    <p className="estate-eyebrow estate-hero-line" style={{ '--i': 0 }}>DARS CAPITAL · Алматы</p>
    <h1><span className="estate-hero-line" style={{ '--i': 1 }}>Превращаем мечту</span><br /><span className="estate-hero-line" style={{ '--i': 2 }}>в <em>адрес</em></span></h1>
    <p className="estate-hero-copy estate-hero-line" style={{ '--i': 3 }}>Частные резиденции, видовые апартаменты и коммерческие объекты Алматы с персональным сопровождением.</p>
    <div className="estate-actions estate-hero-line" style={{ '--i': 4 }}>{categoryLinks}</div>
   </div>
   <a href="#collection" className="estate-scroll-cue" aria-label="Перейти к коллекции"><span /></a>
  </section>}

  <section id="collection" className="estate-section">
   <div className="estate-section-heading" data-reveal><div><p className="estate-eyebrow">ВАШ СЛЕДУЮЩИЙ АДРЕС</p><h2>Недвижимость с характером</h2></div><p>От городской квартиры до частной резиденции.<br />Выберите пространство под свой образ жизни.</p></div>
   <div className="estate-collections">{collections.map(([title, subtitle, type, url], i) => <Link to={url} key={type} data-reveal style={{ '--reveal-i': i }}><span className="estate-collection-number">0{i + 1}</span><h3>{title}</h3><p>{subtitle}</p><span className="estate-collection-footer">{available.filter(p => inCategory(p, type)).length} в коллекции <ArrowUpRight size={22} /></span></Link>)}</div>
  </section>

  <section className="estate-section estate-featured">
   <div className="estate-section-heading" data-reveal><div><p className="estate-eyebrow">В ФОКУСЕ</p><h2>Знакомство начинается здесь</h2></div><Link to="/villas" className="estate-text-link">Вся коллекция резиденций <ArrowUpRight size={18} /></Link></div>
   <div className="estate-grid">{featured.map((p, i) => <PropertyCard key={p.id} property={p} index={i} />)}</div>
  </section>

  <section className="estate-service">
   <div data-reveal><p className="estate-eyebrow">ЛИЧНЫЙ ПОДХОД</p><h2>Ваши приоритеты.<br />Наша точка отсчёта.</h2><p>Поможем сравнить объекты, организовать просмотры и пройти путь от первого знакомства до передачи ключей.</p><Link to="/contact" className="estate-text-link">Обсудить ваш запрос <ArrowUpRight size={18} /></Link></div>
   <ol className="estate-process">{process.map(([title, copy], i) => <li key={title} data-reveal style={{ '--reveal-i': i }}><span className="estate-process-number">0{i + 1}</span><div><h3>{title}</h3><p>{copy}</p></div></li>)}</ol>
  </section>

  <section className="estate-section estate-about" id="about">
   <div className="estate-about-panel" data-reveal>
    <figure className="estate-about-photo"><img src="https://res.cloudinary.com/ddr5ek7jn/image/upload/v1773984631/%D0%9A%D0%BE%D0%BC%D0%B0%D0%BD%D0%B4%D0%B0_pdoing.png" alt="Команда DARS CAPITAL" loading="lazy" decoding="async" /><figcaption><span>DARS CAPITAL</span><span>Личный подход к недвижимости</span></figcaption></figure>
    <div className="estate-about-copy"><p className="estate-eyebrow">О НАС · КОМАНДА DARS CAPITAL</p><h2>Ваши интересы.<br />Наша ответственность.</h2><p className="estate-about-intro">Мы представляем ваши интересы так, как представили бы свои. Работаем конфиденциально, точечно и на результат.</p>
     <div className="estate-about-values">{values.map(([Icon, title, text]) => <div className="estate-about-value" key={title}><Icon size={21} aria-hidden="true" /><div><h3>{title}</h3><p>{text}</p></div></div>)}</div>
     <div className="estate-about-footer"><p>Премиальный сервис: наш стандарт в каждой коммуникации и каждой сделке.</p><Link to="/about" className="estate-button">Познакомиться с командой <ArrowUpRight size={18} /></Link></div>
    </div>
   </div>
  </section>

  <section className="estate-section estate-contact" data-reveal><p className="estate-eyebrow">НАЧНЁМ С РАЗГОВОРА</p><h2>Каким вы видите свой новый адрес?</h2><p>Расскажите о своих планах. Мы поможем найти подходящие варианты.</p><Link to="/contact" className="estate-button">Получить персональный подбор <ArrowUpRight size={18} /></Link></section>
 </div>;
}
