import { useState, useEffect, useRef } from "react";

const SITE_DOMAIN = "dars-capital.kz";
const WA_NUMBER = "77077157249";
const WEBHOOK_URL =
  "https://script.google.com/macros/s/AKfycbzjXQNd5PChj87nWFzDMqF-YljsPw9ahRT5A7B85k_cn4tHYyFWEw-hjG48F6QdehBN/exec";

// The same build is served on the production host and Netlify previews.
export function isQuizDomain(location = typeof window !== "undefined" ? window.location : null) {
  if (location?.protocol !== "https:") return false;
  const host = location.hostname.toLowerCase();
  return host === SITE_DOMAIN || host.endsWith("." + SITE_DOMAIN);
}

const QUESTIONS = [
  { key: "type", q: "Что вы ищете?", sub: "Выберите тип объекта",
    opts: ["Вилла или резиденция", "Апартаменты", "Коммерческая недвижимость"] },
  { key: "district", q: "Предпочтительный район", sub: "Алматы",
    opts: ["Медеуский / предгорья", "Бостандыкский", "Центр города", "Пока не определился"] },
  { key: "budget", q: "Ориентир по бюджету", sub: "В тенге",
    opts: ["до 300 млн", "300–600 млн", "600 млн – 1 млрд", "свыше 1 млрд"] },
  { key: "goal", q: "Для чего резиденция?", sub: "Это поможет точнее подобрать",
    opts: ["Для жизни семьи", "Инвестиция", "И для жизни, и как актив"] },
  { key: "term", q: "Когда планируете?", sub: "Ориентир по срокам",
    opts: ["В ближайшие месяцы", "В течение года", "Присматриваюсь"] },
];

const C = { bg: "#F6F2EC", surface: "#FFFFFF", ink: "#16263A", navy: "#0F2A44", brass: "#A9814E", line: "#E3DCD1", muted: "#6E7580" };

const S = {
  wrap: { maxWidth: 620, margin: "0 auto", padding: "28px 20px 48px", fontFamily: "'Jost',system-ui,sans-serif", color: C.ink },
  card: { background: C.surface, border: `1px solid ${C.line}`, borderRadius: 16, padding: "28px clamp(16px, 4vw, 26px)", boxShadow: "0 18px 50px -24px rgba(15,42,68,.35)" },
  bar: { height: 2, background: C.line, borderRadius: 2, overflow: "hidden", margin: "18px 0 30px" },
  eyebrow: { fontSize: 11, letterSpacing: ".26em", textTransform: "uppercase", color: C.brass, margin: "0 0 12px" },
  h: { fontFamily: "'Cormorant Garamond',Georgia,serif", fontWeight: 600, color: C.ink, margin: 0, lineHeight: 1.12 },
  lead: { color: C.muted, margin: "14px 0 0", fontSize: 16 },
  opt: (sel) => ({ display: "flex", alignItems: "center", gap: 13, width: "100%", textAlign: "left", background: sel ? "rgba(169,129,78,.08)" : C.surface, border: `1px solid ${sel ? C.brass : C.line}`, borderRadius: 12, padding: "16px 18px", fontFamily: "inherit", fontSize: 16, color: C.ink, cursor: "pointer", marginTop: 10 }),
  input: { width: "100%", background: C.bg, border: `1px solid ${C.line}`, borderRadius: 10, padding: "14px 15px", fontFamily: "inherit", fontSize: 16, color: C.ink, boxSizing: "border-box" },
  btn: { fontFamily: "inherit", fontWeight: 500, fontSize: 15, borderRadius: 11, padding: "15px 26px", cursor: "pointer", border: "1px solid transparent" },
};

function sendLead(payload) {
  // text/plain => без CORS preflight; Apps Script читает postData.contents как JSON.
  fetch(WEBHOOK_URL, { method: "POST", body: JSON.stringify(payload), keepalive: true })
    .catch(() => { /* The visitor can still contact the agent via WhatsApp. */ });
}

export function QuizWidget({ onComplete, embedded = false }) {
  const [step, setStep] = useState(-1);
  const [answers, setAnswers] = useState({});
  const [form, setForm] = useState({ name: "", phone: "" });
  const [errors, setErrors] = useState({});
  if (!isQuizDomain()) return null;

  const Heading = embedded ? "h2" : "h1";
  const total = QUESTIONS.length + 2;
  const progress = (n) => `${Math.round((n / total) * 100)}%`;

  const choose = (key, val) => { setAnswers({ ...answers, [key]: val }); setStep(step + 1); };

  const submit = () => {
    if (!isQuizDomain()) return;
    const digits = form.phone.replace(/\D/g, "");
    const e = {};
    if (!form.name.trim()) e.name = true;
    if (digits.length < 10) e.phone = true;
    setErrors(e);
    if (Object.keys(e).length) return;
    if (typeof window.fbq === "function") {
      try { window.fbq("track", "Lead"); } catch (_) {}
    }
    sendLead({ ...answers, name: form.name.trim(), phone: form.phone.trim() });
    lsSet(DONE_KEY, String(Date.now()));
    if (typeof onComplete === "function") onComplete();
    setStep(step + 1);
  };

  const waHref = () => {
    const a = answers;
    const text =
      `Здравствуйте! Прошёл подбор на сайте DARS CAPITAL.\n\n` +
      `Тип: ${a.type || "—"}\nРайон: ${a.district || "—"}\nБюджет: ${a.budget || "—"}\n` +
      `Цель: ${a.goal || "—"}\nСрок: ${a.term || "—"}\nИмя: ${form.name}\n\nХочу персональную подборку.`;
    return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;
  };

  const bar = (n) => (
    <div style={S.bar}><div style={{ height: "100%", width: progress(n), background: C.brass, transition: "width .4s" }} /></div>
  );

  let body;
  if (step === -1) {
    body = (
      <>
        {bar(0)}
        <div style={S.card}>
          <p style={S.eyebrow}>Знакомство</p>
          <Heading style={{ ...S.h, fontSize: "clamp(27px, 6vw, 40px)" }}>Найдём недвижимость под ваши цели</Heading>
          <p style={S.lead}>Пять коротких вопросов — и консультант пришлёт персональную подборку объектов, которые действительно вам подходят.</p>
          <div style={{ marginTop: 28 }}>
            <button style={{ ...S.btn, background: C.navy, color: C.bg }} onClick={() => setStep(0)}>Начать подбор</button>
          </div>
        </div>
      </>
    );
  } else if (step < QUESTIONS.length) {
    const Q = QUESTIONS[step];
    body = (
      <>
        {bar(step + 1)}
        <div style={S.card}>
          <p style={S.eyebrow}>Вопрос {step + 1} из {QUESTIONS.length}</p>
          <Heading style={{ ...S.h, fontSize: 29 }}>{Q.q}</Heading>
          <p style={S.lead}>{Q.sub}</p>
          <div style={{ marginTop: 14 }}>
            {Q.opts.map((o) => (
              <button key={o} style={S.opt(answers[Q.key] === o)} onClick={() => choose(Q.key, o)}>{o}</button>
            ))}
          </div>
          <div style={{ marginTop: 24 }}>
            <button style={{ ...S.btn, background: "transparent", color: C.muted, borderColor: C.line }} onClick={() => setStep(step - 1)}>Назад</button>
          </div>
        </div>
      </>
    );
  } else if (step === QUESTIONS.length) {
    body = (
      <>
        {bar(QUESTIONS.length + 1)}
        <div style={S.card}>
          <p style={S.eyebrow}>Последний шаг</p>
          <Heading style={{ ...S.h, fontSize: 29 }}>Куда прислать подборку</Heading>
          <p style={S.lead}>Консультант подготовит варианты под ваш запрос и пришлёт в WhatsApp.</p>
          <div style={{ marginTop: 18 }}>
            <label htmlFor="quiz-name" style={{ fontSize: 13, color: C.muted }}>Как к вам обращаться</label>
            <input id="quiz-name" autoComplete="name" style={{ ...S.input, marginTop: 7, borderColor: errors.name ? "#C0392B" : C.line }} value={form.name} placeholder="Имя" onChange={(ev) => setForm({ ...form, name: ev.target.value })} />
          </div>
          <div style={{ marginTop: 18 }}>
            <label htmlFor="quiz-phone" style={{ fontSize: 13, color: C.muted }}>WhatsApp</label>
            <input id="quiz-phone" autoComplete="tel" type="tel" style={{ ...S.input, marginTop: 7, borderColor: errors.phone ? "#C0392B" : C.line }} value={form.phone} placeholder="+7 ___ ___ __ __" inputMode="tel" onChange={(ev) => setForm({ ...form, phone: ev.target.value })} />
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 28 }}>
            <button style={{ ...S.btn, background: "transparent", color: C.muted, borderColor: C.line }} onClick={() => setStep(step - 1)}>Назад</button>
            <div style={{ flex: 1 }} />
            <button style={{ ...S.btn, background: C.navy, color: C.bg }} onClick={submit}>Получить подборку</button>
          </div>
        </div>
      </>
    );
  } else {
    body = (
      <>
        {bar(total)}
        <div style={S.card}>
          <p style={S.eyebrow}>Готово</p>
          <Heading style={{ ...S.h, fontSize: 29 }}>{form.name}, спасибо!</Heading>
          <p style={S.lead}>Консультант вышлет Вам подборку с подходящими объектами в WhatsApp.</p>
          <a href={waHref()} target="_blank" rel="noopener noreferrer"
             style={{ ...S.btn, background: "#1FA855", color: "#fff", display: "flex", justifyContent: "center", gap: 9, textDecoration: "none", marginTop: 24 }}>
            Получить подборку в WhatsApp
          </a>
        </div>
      </>
    );
  }

  return (
    <div style={S.wrap}>
      <div style={{ textAlign: "center", marginBottom: 6 }}>
        <div style={{ fontWeight: 500, letterSpacing: ".32em", fontSize: 15, color: C.navy }}>DARS <span style={{ color: C.brass }}>CAPITAL</span></div>
        <div style={{ letterSpacing: ".3em", fontSize: 9, color: C.muted, textTransform: "uppercase" }}>Premium Real Estate</div>
      </div>
      {body}
    </div>
  );
}

const DONE_KEY = "dars_quiz_done";
const CLOSED_KEY = "dars_quiz_closed_at";
const SEEN_KEY = "dars_quiz_seen";
const DELAY_MS = 50 * 1000;              // таймер появления
const SCROLL_TRIGGER = 0.5;              // доля прокрутки

function ls(key) { try { return localStorage.getItem(key); } catch (_) { return null; } }
function lsSet(key, val) {
  try { localStorage.setItem(key, val); return true; }
  catch (_) { return false; }
}

// Respect dismissals from the previous version, even if they are older than a day.
function hasSeenQuiz() {
  return Boolean(ls(SEEN_KEY) || ls(CLOSED_KEY) || ls(DONE_KEY));
}

export default function QuizPopup() {
  const [mode, setMode] = useState("hidden"); // hidden | open | button

  const dialog = useRef(null);
  useEffect(() => {
    if (!isQuizDomain()) return;
    if (hasSeenQuiz()) { setMode("button"); return; }

    let fired = false;
    const open = () => {
      if (fired) return;
      fired = true;
      cleanup();
      // Don't interrupt a fullscreen gallery or cover an open navigation menu.
      const busy = document.querySelector('[aria-modal="true"], .estate-mobile-menu:not([hidden])');
      // Another tab may have shown the quiz while this tab was waiting.
      // If persistence is blocked, keep the quiz available on demand only.
      if (busy || hasSeenQuiz() || !lsSet(SEEN_KEY, "1")) {
        setMode("button");
        return;
      }
      setMode("open");
    };

    const timer = setTimeout(open, DELAY_MS);
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      if (h > 0 && window.scrollY / h > SCROLL_TRIGGER) open();
    };
    const onExit = (e) => { if (e.clientY <= 0 && !e.relatedTarget) open(); };

    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("mouseout", onExit);
    function cleanup() {
      clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("mouseout", onExit);
    }
    return cleanup;
  }, []);

  useEffect(() => {
    if (mode !== "open" || !dialog.current) return;
    const modal = dialog.current;
    const overflow = document.body.style.overflow;
    modal.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      modal.close();
      document.body.style.overflow = overflow;
    };
  }, [mode]);

  if (!isQuizDomain() || mode === "hidden") return null;
  const close = () => setMode("button");

  const overlay = {
    position: "fixed", inset: 0, margin: 0, width: "100%", height: "100%", maxWidth: "none", maxHeight: "none",
    background: "rgba(15,42,68,.55)", border: 0, overscrollBehavior: "contain",
    display: "flex", alignItems: "flex-start", justifyContent: "center", overflowY: "auto", padding: "24px 12px",
  };
  const modalBox = {
    position: "relative", width: "100%", maxWidth: 640, background: C.bg,
    borderRadius: 18, margin: "auto",
  };
  const closeBtn = {
    position: "absolute", top: 12, right: 12, zIndex: 2, width: 36, height: 36,
    borderRadius: "50%", border: `1px solid ${C.line}`, background: C.surface,
    color: C.muted, fontSize: 20, lineHeight: 1, cursor: "pointer",
  };
  const fab = {
    position: "fixed", left: "max(16px, env(safe-area-inset-left))", bottom: "max(24px, env(safe-area-inset-bottom))", zIndex: 40,
    fontFamily: "'Jost',system-ui,sans-serif", fontWeight: 500, fontSize: 15,
    background: C.navy, color: C.bg, border: "none", borderRadius: 30,
    padding: "14px 22px", cursor: "pointer", boxShadow: "0 10px 30px -10px rgba(15,42,68,.5)",
  };

  return (
    <>
      {mode === "open" && (
        <dialog ref={dialog} aria-label="Подбор недвижимости" onCancel={close} style={overlay} onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
          <div style={modalBox}>
            <button style={closeBtn} onClick={close} aria-label="Закрыть">×</button>
            <QuizWidget embedded />
          </div>
        </dialog>
      )}
      {mode === "button" && (
        <button style={fab} onClick={() => { lsSet(SEEN_KEY, "1"); setMode("open"); }}>Подобрать объект</button>
      )}
    </>
  );
}
