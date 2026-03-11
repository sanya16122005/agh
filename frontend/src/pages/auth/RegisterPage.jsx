import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Building2, ArrowRight, ArrowLeft, Eye, EyeOff,
  ShieldCheck, Zap, Lock, UserPlus, Info,
} from 'lucide-react';
import GlassBackground from '../../components/layout/GlassBackground';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    dateOfBirth: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError]       = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading]   = useState(false);
  const [showPwd, setShowPwd]   = useState(false);

  const set = (field) => (e) => {
    setError('');
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const validate = () => {
    const errs = {};
    if (!form.firstName.trim()) errs.firstName = ['Введите имя'];
    if (!form.lastName.trim()) errs.lastName = ['Введите фамилию'];
    if (!form.email.trim()) errs.email = ['Введите email'];
    if (!form.phoneNumber.trim()) errs.phoneNumber = ['Введите номер телефона'];
    if (!form.dateOfBirth) errs.dateOfBirth = ['Укажите дату рождения'];

    if (form.password.length < 8)
      errs.password = ['Пароль должен быть не менее 8 символов'];
    else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])/.test(form.password))
      errs.password = ['Пароль должен содержать заглавную, строчную букву, цифру и спецсимвол'];

    if (form.password !== form.confirmPassword)
      errs.confirmPassword = ['Пароли не совпадают'];

    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});

    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setLoading(true);

    const { ok, errors: regErrors } = await register({
      firstName: form.firstName,
      lastName: form.lastName,
      email: form.email,
      phoneNumber: form.phoneNumber,
      dateOfBirth: form.dateOfBirth,
      password: form.password,
      confirmPassword: form.confirmPassword,
    });

    if (ok) {
      navigate('/dashboard');
    } else if (regErrors) {
      setFieldErrors(regErrors);
      setLoading(false);
    } else {
      setError('Ошибка регистрации');
      setLoading(false);
    }
  };

  const fieldErr = (name) =>
    fieldErrors[name] ? (
      <div className="form-group__error">{fieldErrors[name][0]}</div>
    ) : null;

  return (
    <div className="auth-page auth-page--register">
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
            Откройте счёт<br />за <span>5 минут</span>
          </h1>
          <p className="auth-page__brand-sub">
            Без визита в отделение. Мгновенный доступ к расчётному,
            сберегательному и кредитному счетам с первого дня.
          </p>

          <div className="auth-page__brand-features">
            <div className="auth-page__brand-feature">
              <ShieldCheck size={18} /> Защита вкладов до 1,4 млн ₽
            </div>
            <div className="auth-page__brand-feature">
              <Zap size={18} /> Мгновенная выдача виртуальной карты
            </div>
            <div className="auth-page__brand-feature">
              <Lock size={18} /> Шифрование данных AES-256
            </div>
          </div>
        </div>
      </div>

      {/* ── Правая панель — форма ── */}
      <div className="auth-page__form-side">
        <div className="auth-page__card">
          <div className="auth-page__header">
            <h2><UserPlus size={22} /> Регистрация</h2>
            <p>Заполните данные для создания аккаунта</p>
          </div>

          {error && <div className="auth-page__error">{error}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="auth-page__row">
              <div className="form-group">
                <label>Имя</label>
                <input
                  type="text"
                  placeholder="Иван"
                  value={form.firstName}
                  onChange={set('firstName')}
                  required
                />
                {fieldErr('firstName')}
              </div>
              <div className="form-group">
                <label>Фамилия</label>
                <input
                  type="text"
                  placeholder="Петров"
                  value={form.lastName}
                  onChange={set('lastName')}
                  required
                />
                {fieldErr('lastName')}
              </div>
            </div>

            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                placeholder="example@afina.ru"
                value={form.email}
                onChange={set('email')}
                required
                autoComplete="email"
              />
              {fieldErr('email')}
            </div>

            <div className="auth-page__row">
              <div className="form-group">
                <label>Телефон</label>
                <input
                  type="tel"
                  placeholder="+7 (900) 123-45-67"
                  value={form.phoneNumber}
                  onChange={set('phoneNumber')}
                  required
                />
                {fieldErr('phoneNumber')}
              </div>
              <div className="form-group">
                <label>Дата рождения</label>
                <input
                  type="date"
                  value={form.dateOfBirth}
                  onChange={set('dateOfBirth')}
                  required
                />
                {fieldErr('dateOfBirth')}
              </div>
            </div>

            <div className="form-group">
              <label>Пароль</label>
              <div className="auth-page__pwd-wrap">
                <input
                  type={showPwd ? 'text' : 'password'}
                  placeholder="Не менее 8 символов"
                  value={form.password}
                  onChange={set('password')}
                  required
                  minLength={8}
                  autoComplete="new-password"
                />
                <button type="button" className="auth-page__pwd-toggle" onClick={() => setShowPwd(!showPwd)}>
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {fieldErr('password')}
              <div className="auth-page__pwd-reqs">
                <Info size={13} />
                <span>Заглавная, строчная буква, цифра и спецсимвол (!@#$%^&*)</span>
              </div>
            </div>

            <div className="form-group">
              <label>Подтверждение пароля</label>
              <input
                type="password"
                placeholder="Повторите пароль"
                value={form.confirmPassword}
                onChange={set('confirmPassword')}
                required
                minLength={8}
                autoComplete="new-password"
              />
              {fieldErr('confirmPassword')}
            </div>

            <button
              type="submit"
              className="btn btn--primary btn--full btn--lg"
              style={{ marginTop: 8 }}
              disabled={loading}
            >
              {loading ? 'Создание...' : <>Создать аккаунт <ArrowRight size={16} /></>}
            </button>
          </form>

          <div className="auth-page__switch">
            Уже есть аккаунт? <Link to="/login">Войти</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
