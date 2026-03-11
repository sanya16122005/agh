import { useNavigate } from 'react-router-dom';
import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Building2, ShieldCheck, TrendingUp, Zap, CreditCard,
  Globe, Users, BarChart3, Lock, ArrowRight, CheckCircle2,
  Clock, Banknote, Landmark, Star, ChevronDown,
} from 'lucide-react';
import GlassBackground from '../../components/layout/GlassBackground';

/* ── Данные ──────────────────────────────────── */

const STATS = [
  { value: '45 000+',   label: 'Активных клиентов',        icon: <Users size={18} /> },
  { value: '₽12 млрд',  label: 'Активов под управлением',   icon: <Banknote size={18} /> },
  { value: '99.97%',    label: 'Uptime системы',            icon: <BarChart3 size={18} /> },
  { value: '< 0.3 сек', label: 'Скорость переводов',        icon: <Zap size={18} /> },
];

const FEATURES = [
  {
    icon: <ShieldCheck size={24} />,
    title: 'Безопасность банковского класса',
    desc: 'Сквозное шифрование AES-256, двухфакторная аутентификация и SOC-мониторинг 24/7.',
    tag: 'PCI DSS',
  },
  {
    icon: <TrendingUp size={24} />,
    title: 'Доходность до 7% годовых',
    desc: 'Сберегательные счета с ежемесячной капитализацией. Без скрытых комиссий.',
    tag: 'Высокий %',
  },
  {
    icon: <Zap size={24} />,
    title: 'Мгновенные переводы',
    desc: 'Переводы через СБП в другие банки — до 100 000 ₽/мес без комиссии.',
    tag: 'СБП',
  },
  {
    icon: <CreditCard size={24} />,
    title: 'Мультивалютные карты',
    desc: 'Дебетовые и виртуальные карты в RUB, USD, EUR. Apple Pay и Google Pay.',
    tag: 'Visa · Мир',
  },
  {
    icon: <Globe size={24} />,
    title: 'API и Open Banking',
    desc: 'REST API для интеграции с бухгалтерскими системами и ERP.',
    tag: 'REST API',
  },
  {
    icon: <Lock size={24} />,
    title: 'Антифрод ML',
    desc: 'ML анализирует каждую транзакцию по 120+ параметрам за 50 мс.',
    tag: 'ML / AI',
  },
];

const TARIFFS = [
  {
    name: 'Стартовый',
    type: 'Базовый',
    rate: '0',
    rateSuffix: '₽/мес',
    color: 'slate',
    features: [
      { text: 'Переводы — 0 ₽', included: true },
      { text: 'СБП до 100 000 ₽/мес', included: true },
      { text: 'Виртуальная карта', included: true },
      { text: 'Кешбэк', included: false },
      { text: 'Овердрафт', included: false },
    ],
    cta: 'Открыть бесплатно',
  },
  {
    name: 'Премиальный',
    type: 'Рекомендуемый',
    rate: '7',
    rateSuffix: '% годовых',
    color: 'emerald',
    featured: true,
    badge: 'Популярный',
    features: [
      { text: 'Капитализация ежемесячно', included: true },
      { text: 'Приоритетная поддержка 24/7', included: true },
      { text: 'Кешбэк 2 %', included: true },
      { text: 'Карта «Мир» Премиум', included: true },
      { text: 'Страхование до 1.4 млн ₽', included: true },
    ],
    cta: 'Открыть счёт',
  },
  {
    name: 'Бизнес',
    type: 'Корпоративный',
    rate: '0',
    rateSuffix: '₽/мес',
    color: 'dark',
    features: [
      { text: 'Овердрафт 500 000 ₽', included: true },
      { text: 'Интеграция 1С / ERP', included: true },
      { text: 'Персональный менеджер', included: true },
      { text: 'Зарплатный проект', included: true },
      { text: 'Инкассация', included: false },
    ],
    cta: 'Оставить заявку',
  },
];

/* ── Компонент ───────────────────────────────── */

export default function LandingPage() {
  const navigate = useNavigate();
  const [navState, setNavState] = useState('intro');
  const [showScroll, setShowScroll] = useState(false);
  const lastScroll = useRef(0);

  // Nav hide/show + scroll-tab
  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        if (y > 300) {
          setNavState(y > lastScroll.current ? 'hidden' : 'visible');
        } else {
          setNavState('visible');
        }
        setShowScroll(y < 200);
        lastScroll.current = y;
        ticking = false;
      });
    };
    const timer = setTimeout(() => setShowScroll(true), 1200);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); clearTimeout(timer); };
  }, []);

  // Intersection Observer: reveal
  useEffect(() => {
    const els = document.querySelectorAll('.reveal');
    if (!els.length) return;
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('revealed'); observer.unobserve(e.target); }
      }),
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const smoothScroll = useCallback((e) => {
    const href = e.currentTarget.getAttribute('href');
    if (!href?.startsWith('#')) return;
    const target = document.getElementById(href.slice(1));
    if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth' }); }
  }, []);

  return (
    <div className="landing-page">
      <GlassBackground />

      {/* ── NAV ──────────────────────────── */}
      <nav className={`landing-nav landing-nav--${navState}`}>
        <div className="landing-container landing-nav__inner">
          <div className="landing-nav__logo">
            <div className="landing-nav__logo-icon"><Building2 size={16} color="#fff" /></div>
            Афина
          </div>
          <div className="landing-nav__links">
            <a href="#features" onClick={smoothScroll}>Возможности</a>
            <a href="#tariffs" onClick={smoothScroll}>Тарифы</a>
            <a href="#contacts" onClick={smoothScroll}>Контакты</a>
          </div>
          <button className="landing-nav__btn" onClick={() => navigate('/login')}>
            Войти
          </button>
        </div>
      </nav>

      {/* ── HERO ──────────────────────────── */}
      <section className="landing-hero">
        <div className="landing-hero__sphere-scene">
          <div className="landing-hero__sphere landing-hero__sphere--main">
            <div className="landing-hero__sphere-inner" />
          </div>
          <div className="landing-hero__sphere landing-hero__sphere--secondary">
            <div className="landing-hero__sphere-inner" />
          </div>
          <div className="landing-hero__sphere landing-hero__sphere--small">
            <div className="landing-hero__sphere-inner" />
          </div>
          <div className="landing-hero__ring landing-hero__ring--1" />
          <div className="landing-hero__ring landing-hero__ring--2" />
        </div>

        <div className="landing-container landing-hero__content">
          <span className="landing-hero__tag">
            <Landmark size={12} /> Лицензия ЦБ РФ · Система АСВ
          </span>
          <h1 className="landing-hero__title">
            Цифровой банк<br /><span>нового поколения</span>
          </h1>
          <p className="landing-hero__sub">
            Расчётные, сберегательные и кредитные счета.
            До 7 % годовых, мгновенные переводы и API для бизнеса.
          </p>
          <div className="landing-hero__actions">
            <button className="landing-btn landing-btn--primary landing-btn--glow" onClick={() => navigate('/register')}>
              Открыть счёт <ArrowRight size={15} />
            </button>
            <button className="landing-btn landing-btn--outline" onClick={() => navigate('/login')}>
              Войти в интернет-банк
            </button>
          </div>
          <div className="landing-hero__trust">
            <span className="landing-hero__trust-item"><ShieldCheck size={14} /> PCI DSS Level 1</span>
            <span className="landing-hero__trust-item"><Lock size={14} /> AES-256 шифрование</span>
            <span className="landing-hero__trust-item"><Star size={14} /> 4.9 — App Store</span>
          </div>
        </div>

        <a
          href="#stats"
          onClick={smoothScroll}
          className={`landing-hero__scroll-tab${showScroll ? ' landing-hero__scroll-tab--visible' : ' landing-hero__scroll-tab--gone'}`}
        >
          <ChevronDown size={14} />
          <span className="landing-hero__scroll-tab-text">Листайте</span>
        </a>
      </section>

      {/* ── STATS ────────────────────────── */}
      <section className="landing-stats reveal" id="stats">
        <div className="landing-container">
          <div className="landing-stats__grid">
            {STATS.map((s) => (
              <div className="landing-stats__item" key={s.label}>
                <div className="landing-stats__icon">{s.icon}</div>
                <div className="landing-stats__value">{s.value}</div>
                <div className="landing-stats__label">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ─────────────────────── */}
      <section className="landing-features reveal" id="features">
        <div className="landing-container">
          <div className="landing-section-header">
            <span className="landing-section-header__tag">Возможности</span>
            <h2>Технологии, которым<br />доверяют</h2>
            <p>Современный стек, банковская надёжность и открытые API.</p>
          </div>
          <div className="landing-features__grid">
            {FEATURES.map((f) => (
              <div className="landing-feature-card reveal" key={f.title}>
                <div className="landing-feature-card__head">
                  <div className="landing-feature-card__icon">{f.icon}</div>
                  <span className="landing-feature-card__tag">{f.tag}</span>
                </div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TARIFFS ──────────────────────── */}
      <section className="landing-tariffs reveal" id="tariffs">
        <div className="landing-container">
          <div className="landing-section-header">
            <span className="landing-section-header__tag">Тарифы</span>
            <h2>Прозрачные условия</h2>
            <p>Без скрытых комиссий — выберите план под свои задачи.</p>
          </div>
          <div className="landing-tariffs__grid">
            {TARIFFS.map((t) => (
              <div className={`landing-tariff-card landing-tariff-card--${t.color}${t.featured ? ' landing-tariff-card--featured' : ''}`} key={t.name}>
                {t.badge && (
                  <div className="landing-tariff-card__badge"><Star size={10} /> {t.badge}</div>
                )}
                <div className="landing-tariff-card__header">
                  <div className="landing-tariff-card__name">{t.name}</div>
                  <div className="landing-tariff-card__type">{t.type}</div>
                </div>
                <div className="landing-tariff-card__price">
                  <span className="landing-tariff-card__rate">{t.rate}</span>
                  <span className="landing-tariff-card__suffix">{t.rateSuffix}</span>
                </div>
                <ul className="landing-tariff-card__list">
                  {t.features.map((ft, j) => (
                    <li key={j} className={ft.included ? '' : 'not-included'}>
                      {ft.included ? <CheckCircle2 size={14} className="check-icon" /> : <Clock size={14} className="clock-icon" />}
                      {ft.text}
                    </li>
                  ))}
                </ul>
                <button
                  className={`landing-btn ${t.featured ? 'landing-btn--primary landing-btn--glow' : 'landing-btn--outline'} landing-tariff-card__cta`}
                  onClick={() => navigate('/login')}
                >
                  {t.cta} <ArrowRight size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────── */}
      <section className="landing-cta reveal">
        <div className="landing-cta__glow" />
        <div className="landing-container landing-cta__inner">
          <h2>Готовы начать?</h2>
          <p>Откройте счёт за 5 минут. Вклады застрахованы на сумму до 1 400 000 ₽.</p>
          <div className="landing-cta__actions">
            <button className="landing-btn landing-btn--primary landing-btn--glow" onClick={() => navigate('/register')}>
              Открыть счёт <ArrowRight size={15} />
            </button>
            <button className="landing-btn landing-btn--ghost" onClick={() => navigate('/login')}>
              Войти в интернет-банк
            </button>
          </div>
        </div>
      </section>

      {/* ── FOOTER ───────────────────────── */}
      <footer className="landing-footer reveal" id="contacts">
        <div className="landing-container">
          <div className="landing-footer__grid">
            <div>
              <div className="landing-footer__logo">
                <div className="landing-nav__logo-icon"><Building2 size={14} color="#fff" /></div>
                Афина
              </div>
              <p className="landing-footer__desc">ПАО «Банк Афина». Лицензия ЦБ РФ №1234. Участник системы АСВ.</p>
              <div className="landing-footer__badges">
                <span>PCI DSS</span>
                <span>ISO 27001</span>
              </div>
            </div>
            <div>
              <div className="landing-footer__heading">Продукты</div>
              <div className="landing-footer__link">Расчётный счёт</div>
              <div className="landing-footer__link">Сберегательный счёт</div>
              <div className="landing-footer__link">Кредитный счёт</div>
              <div className="landing-footer__link">API для бизнеса</div>
            </div>
            <div>
              <div className="landing-footer__heading">Контакты</div>
              <div className="landing-footer__contact">8 (800) 555-35-35 <span>бесплатно</span></div>
              <div className="landing-footer__contact">support@afina.ru</div>
              <div className="landing-footer__contact">Москва, ул. Финансовая, 1</div>
            </div>
          </div>
          <div className="landing-footer__bottom">
            <span>© 2026 ПАО «Банк Афина»</span>
            <div className="landing-footer__legal">
              <a href="#!">Политика конфиденциальности</a>
              <a href="#!">Условия использования</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
