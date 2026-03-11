import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Building2, ArrowRight, ArrowLeft, Eye, EyeOff, ShieldCheck, Zap, Lock } from 'lucide-react';
import GlassBackground from '../../components/layout/GlassBackground';

const HINTS = [
  { role: 'Клиент',        email: 'ivan.petrov@example.com', pass: 'MySecurePass123!'      },
  { role: 'Кассир',        email: 'cashier@afina.ru',        pass: 'CashierSecurePass123!' },
  { role: 'Администратор', email: 'admin@afina.ru',          pass: 'AdminSecurePass123!'   },
];

const REDIRECT = {
  Customer: '/dashboard',
  Cashier:  '/cashier',
  Admin:    '/admin',
};

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm]     = useState({ email: '', password: '' });
  const [error, setError]   = useState('');
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const { ok, role, error: loginError } = await login(form.email, form.password);
    if (ok) {
      navigate(REDIRECT[role]);
    } else {
      setError(loginError || 'Неверный email или пароль');
      setLoading(false);
    }
  };

  const fillHint = (h) => {
    setError('');
    setForm({ email: h.email, password: h.pass });
  };

  return (
    <div className="auth-page">
      <GlassBackground />
      <Link to="/" className="auth-page__back"><ArrowLeft size={18} /> На главную</Link>

      {/* ── Левая панель — бренд ── */}
      <div className="auth-page__brand">
        <div className="auth-page__brand-content">
          <div className="auth-page__brand-logo">
            <div className="auth-page__brand-logo-icon">
              <Building2 size={22} color="#fff" />
            </div>
            Афина
          </div>
          <h1 className="auth-page__brand-title">
            Добро пожаловать<br />в <span>цифровой банк</span>
          </h1>
          <p className="auth-page__brand-sub">
            Управляйте финансами, переводами и счетами в&nbsp;одном
            безопасном пространстве — 24/7, без визита в&nbsp;отделение.
          </p>

          <div className="auth-page__brand-features">
            <div className="auth-page__brand-feature">
              <ShieldCheck size={18} /> Защита по стандарту PCI DSS
            </div>
            <div className="auth-page__brand-feature">
              <Zap size={18} /> Мгновенные переводы по СБП
            </div>
            <div className="auth-page__brand-feature">
              <Lock size={18} /> Двухфакторная аутентификация
            </div>
          </div>
        </div>
      </div>

      {/* ── Правая панель — форма ── */}
      <div className="auth-page__form-side">
        <div className="auth-page__card">
          <div className="auth-page__header">
            <h2>Вход в систему</h2>
            <p>Введите данные вашего аккаунта</p>
          </div>

          {error && <div className="auth-page__error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                placeholder="example@afina.ru"
                value={form.email}
                onChange={(e) => { setError(''); setForm({ ...form, email: e.target.value }); }}
                required
                autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label>Пароль</label>
              <div className="auth-page__pwd-wrap">
                <input
                  type={showPwd ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => { setError(''); setForm({ ...form, password: e.target.value }); }}
                  required
                  autoComplete="current-password"
                />
                <button type="button" className="auth-page__pwd-toggle" onClick={() => setShowPwd(!showPwd)}>
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn--primary btn--full btn--lg"
              style={{ marginTop: 8 }}
              disabled={loading}
            >
              {loading ? 'Вход...' : <>Войти в систему <ArrowRight size={16} /></>}
            </button>
          </form>

          <div className="auth-page__switch">
            Нет аккаунта? <Link to="/register">Зарегистрироваться</Link>
          </div>

          {/* Подсказки */}
          <div className="auth-page__hint">
            <div className="auth-page__hint-title">Тестовые аккаунты</div>
            {HINTS.map((h) => (
              <div key={h.role} className="auth-page__hint-row">
                <div><b>{h.role}</b> — {h.email}</div>
                <button className="auth-page__fill-btn" onClick={() => fillHint(h)}>
                  Заполнить
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
