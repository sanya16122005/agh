import { useState } from 'react';
import Layout from '../../components/layout/Layout';
import { useAuth } from '../../context/AuthContext';
import Modal from '../../components/ui/Modal';
import { Edit3, Shield, MapPin, Bell } from 'lucide-react';

const ROLE_LABEL = { Customer: 'Клиент', Cashier: 'Кассир', Admin: 'Администратор' };

function fmtDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
}

export default function ProfilePage() {
  const { user } = useAuth();
  const [showEdit, setShowEdit] = useState(false);
  const [form, setForm] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    phoneNumber: user?.phoneNumber || '',
  });

  if (!user) return null;

  const addr = user.address;
  const settings = user.settings;

  return (
    <Layout title="Профиль">
      <div className="page__header">
        <div>
          <div className="page__title">Профиль</div>
          <div className="page__subtitle">Персональные данные и настройки</div>
        </div>
        <button className="btn btn--ghost" onClick={() => setShowEdit(true)}>
          <Edit3 size={15} /> Редактировать
        </button>
      </div>

      {/* Основная информация */}
      <div className="profile-card">
        <div className="profile-card__header">
          <div className="profile-card__avatar">{user.avatar}</div>
          <div>
            <div className="profile-card__name">{user.fullName}</div>
            <div className="profile-card__meta">{user.email} · {ROLE_LABEL[user.role] || user.role}</div>
          </div>
        </div>

        {[
          ['Email', user.email],
          ['Телефон', user.phoneNumber],
          ['Дата рождения', fmtDate(user.dateOfBirth)],
          ['Роль', ROLE_LABEL[user.role] || user.role],
          ['Дата регистрации', fmtDate(user.createdAt)],
          ['Последний вход', fmtDate(user.lastLoginAt)],
          ['ID пользователя', user.id],
        ].map(([label, value]) => (
          <div key={label} className="profile-card__row">
            <span className="profile-card__key">{label}</span>
            <span className="profile-card__val">{value}</span>
          </div>
        ))}
      </div>

      <div className="profile-panels">
        {/* Адрес */}
        {addr && (
          <div className="card">
            <div className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 16 }}>
              <MapPin size={16} /> Адрес
            </div>
            {[
              ['Страна', addr.country],
              ['Город', addr.city],
              ['Улица', `${addr.street}, д. ${addr.building}${addr.apartment ? `, кв. ${addr.apartment}` : ''}`],
              ['Индекс', addr.postalCode],
            ].map(([label, value]) => (
              <div key={label} className="profile-card__row">
                <span className="profile-card__key">{label}</span>
                <span className="profile-card__val">{value}</span>
              </div>
            ))}
          </div>
        )}

        {/* Безопасность */}
        <div className="card">
          <div className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 16 }}>
            <Shield size={16} /> Безопасность
          </div>
          <div className="profile-card__row">
            <span className="profile-card__key">Пароль</span>
            <span className="profile-card__val">
              ••••••••••
              <button className="btn btn--ghost btn--sm" style={{ marginLeft: 12 }}>Изменить</button>
            </span>
          </div>
          <div className="profile-card__row">
            <span className="profile-card__key">2FA</span>
            <span className="profile-card__val">
              <span className="badge badge--warning">Не активна</span>
              <button className="btn btn--ghost btn--sm" style={{ marginLeft: 12 }}>Включить</button>
            </span>
          </div>
        </div>

        {/* Уведомления */}
        {settings?.notifications && (
          <div className="card">
            <div className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 16 }}>
              <Bell size={16} /> Уведомления
            </div>
            {[
              ['Email', settings.notifications.email],
              ['Push', settings.notifications.push],
              ['SMS', settings.notifications.sms],
            ].map(([label, enabled]) => (
              <div key={label} className="profile-card__row">
                <span className="profile-card__key">{label}</span>
                <span className="profile-card__val">
                  <span className={`badge badge--${enabled ? 'success' : 'danger'}`}>
                    {enabled ? 'Вкл' : 'Выкл'}
                  </span>
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Модалка редактирования */}
      {showEdit && (
        <Modal
          title="Редактировать профиль"
          onClose={() => setShowEdit(false)}
          footer={
            <>
              <button className="btn btn--ghost" onClick={() => setShowEdit(false)}>Отмена</button>
              <button className="btn btn--primary" onClick={() => setShowEdit(false)}>Сохранить</button>
            </>
          }
        >
          <div className="form-group">
            <label>Имя</label>
            <input value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Фамилия</label>
            <input value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Телефон</label>
            <input value={form.phoneNumber} onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })} />
          </div>
        </Modal>
      )}
    </Layout>
  );
}
