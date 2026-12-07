import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Shield, Key, ArrowUpRight } from 'lucide-react';

const stats = [
 { endValue: 10, suffix: '+', label: 'Лет на рынке' },
 { endValue: 500, suffix: '+', label: 'Сделок' },
 { endValue: 200, suffix: '+', label: 'Объектов' },
 { endValue: 98, suffix: '%', label: 'Довольных клиентов' },
];

function useCountUp(ref) {
 const [values, setValues] = useState(() => stats.map(() => 0));
 useEffect(() => {
  const node = ref.current;
  const finish = () => setValues(stats.map(s => s.endValue));
  if (!node || typeof IntersectionObserver === 'undefined' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { finish(); return undefined; }
  let frame;
  const observer = new IntersectionObserver(([entry]) => {
   if (!entry.isIntersecting) return;
   observer.disconnect();
   const start = performance.now();
   const tick = now => {
    const progress = Math.min((now - start) / 1800, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    setValues(stats.map(s => Math.round(s.endValue * eased)));
    if (progress < 1) frame = requestAnimationFrame(tick);
   };
   frame = requestAnimationFrame(tick);
  }, { threshold: 0.3 });
  observer.observe(node);
  return () => { observer.disconnect(); cancelAnimationFrame(frame); };
 }, [ref]);
 return values;
}

export default function AboutPage() {
 const statsRef = useRef(null);
 const values = useCountUp(statsRef);
 return <div className="estate-shell">
  <header className="estate-shell-intro">
   <p className="estate-eyebrow">О DARS CAPITAL</p>
   <h1>Мы создаём новые стандарты элитной недвижимости</h1>
   <p>DARS CAPITAL — это не просто агентство, это закрытый клуб для тех, кто ценит своё время, статус и безупречный сервис.</p>
  </header>

  <section ref={statsRef} className="estate-stats" aria-label="DARS CAPITAL в цифрах">
   {stats.map(({ label, suffix }, i) => <div key={label} data-reveal style={{ '--reveal-i': i }}><strong>{values[i]}{suffix}</strong><span>{label}</span></div>)}
  </section>

  <section className="estate-section">
   <div className="estate-split">
    <div className="estate-split-photo" data-reveal><img src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80" alt="Современный дом с ухоженной территорией" loading="lazy" decoding="async" /></div>
    <div data-reveal style={{ '--reveal-i': 1 }}>
     <p className="estate-eyebrow">НАШ ПОДХОД</p>
     <h2>Не просто объекты, а стиль жизни</h2>
     <p>Мы понимаем, что покупка элитной недвижимости — это важное жизненное решение. Поэтому мы предлагаем не просто объекты, а стиль жизни, соответствующий вашему статусу.</p>
     <p>Каждый объект в нашем каталоге проходит тщательную проверку. Мы гарантируем полную конфиденциальность, юридическую чистоту и персональное сопровождение на всех этапах сделки.</p>
     <div className="estate-pillars">
      <div><Shield size={22} aria-hidden="true" /><div><h3>Надёжность</h3><p>Полная юридическая безопасность</p></div></div>
      <div><Key size={22} aria-hidden="true" /><div><h3>Эксклюзивность</h3><p>Доступ к закрытым продажам</p></div></div>
     </div>
    </div>
   </div>
  </section>

  <section className="estate-section estate-contact" data-reveal><p className="estate-eyebrow">НАЧНЁМ С РАЗГОВОРА</p><h2>Расскажите, что вы ищете</h2><p>Консультант DARS CAPITAL подберёт объекты под ваш запрос и организует просмотры.</p><Link to="/contact" className="estate-button">Связаться с нами <ArrowUpRight size={18} /></Link></section>
 </div>;
}
