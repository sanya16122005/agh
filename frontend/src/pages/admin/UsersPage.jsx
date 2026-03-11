import { useState, useEffect } from 'react';
import Layout from '../../components/layout/Layout';
import { getUsers, changeUserStatus } from '../../api/admin';
import { Search, Shield, ShieldOff } from 'lucide-react';
import Modal from '../../components/ui/Modal';

const ROLE_LABELS = { Customer: 'Клиент', Cashier: 'Кассир', Admin: 'Администратор' };

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    getUsers().then(r => setUsers(r.data.data || r.data || []))
      .catch(() => {}).finally(() => setLoading(false));
  }, []);

  const filtered = users.filter(u => {
    const matchSearch = (u.fullName || `${u.firstName || ''} ${u.lastName || ''}`).toLowerCase().includes(search.toLowerCase()) ||
                        (u.email || '').toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === 'all' || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const toggleBlock = (userId) => {
    const user = users.find(u => u.id === userId);
    const action = user?.status === 'Active' ? 'Block' : 'Unblock';
    changeUserStatus(userId, { action }).then(() => {
      setUsers(prev => prev.map(u =>
        u.id === userId ? { ...u, status: u.status === 'Active' ? 'Blocked' : 'Active' } : u
      ));
    }).catch(() => {});
  };

  if (loading) return <Layout title="Пользователи"><div className="card" style={{textAlign:'center',padding:40}}>Загрузка...</div></Layout>;

  return (
    <Layout title="Пользователи">
      <div className="page__header">
        <div>
          <div className="page__title" style={{ fontFamily: "'Space Grotesk', 'Inter', sans-serif", fontSize: 22, fontWeight: 700 }}>Пользователи</div>
          <div className="page__subtitle">Управление пользователями системы</div>
        </div>
      </div>

      {/* Статистика */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        <div className="stat-card card">
          <div className="stat-card__body">
            <div className="stat-card__label">Всего пользователей</div>
            <div className="stat-card__value">{users.length}</div>
          </div>
          <div className="stat-card__icon">👥</div>
        </div>
        <div className="stat-card card">
          <div className="stat-card__body">
            <div className="stat-card__label">Клиенты</div>
            <div className="stat-card__value">{users.filter(u => u.role === 'Customer').length}</div>
          </div>
          <div className="stat-card__icon">👤</div>
        </div>
        <div className="stat-card card">
          <div className="stat-card__body">
            <div className="stat-card__label">Сотрудники</div>
            <div className="stat-card__value">{users.filter(u => u.role !== 'Customer').length}</div>
          </div>
          <div className="stat-card__icon">🏛</div>
        </div>
        <div className="stat-card card">
          <div className="stat-card__body">
            <div className="stat-card__label">Заблокированные</div>
            <div className="stat-card__value" style={{ color: '#ef4444' }}>{users.filter(u => u.status === 'Blocked').length}</div>
          </div>
          <div className="stat-card__icon">🚫</div>
        </div>
      </div>

      {/* Фильтры */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16, alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
          <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#aaa' }} />
          <input
            style={{ width: '100%', padding: '9px 14px 9px 36px', border: '1.5px solid #e2e2e2', borderRadius: 4, fontSize: 14, fontFamily: 'inherit' }}
            placeholder="Поиск по имени или email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {[
          { key: 'all', label: 'Все' },
          { key: 'Customer', label: 'Клиенты' },
          { key: 'Cashier', label: 'Кассиры' },
          { key: 'Admin', label: 'Админы' },
        ].map(f => (
          <button key={f.key} className={`btn ${roleFilter === f.key ? 'btn--primary' : 'btn--ghost'} btn--sm`} onClick={() => setRoleFilter(f.key)}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Таблица */}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {['Пользователь', 'Email', 'Роль', 'Телефон', 'Статус', 'Действия'].map(h => <th key={h}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {filtered.map(u => {
              const fullName = u.fullName || `${u.firstName || ''} ${u.lastName || ''}`.trim();
              const avatar = u.avatar || fullName?.charAt(0) || '?';
              return (
              <tr key={u.id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#0a0a14', color: '#f97316', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 12, flexShrink: 0 }}>
                      {avatar}
                    </div>
                    <span style={{ fontWeight: 600 }}>{fullName}</span>
                  </div>
                </td>
                <td style={{ color: '#6e6e73' }}>{u.email}</td>
                <td><span className={`badge badge--${u.role === 'Admin' ? 'dark' : u.role === 'Cashier' ? 'primary' : 'gray'}`}>{ROLE_LABELS[u.role]}</span></td>
                <td>{u.phoneNumber}</td>
                <td>
                  <span className={`badge badge--${u.status === 'Active' ? 'success' : 'danger'}`}>
                    {u.status === 'Active' ? 'Активен' : 'Заблокирован'}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn--ghost btn--sm" onClick={() => setSelectedUser(u)}>Детали</button>
                    <button
                      className={`btn btn--sm ${u.status === 'Active' ? 'btn--danger' : 'btn--success'}`}
                      onClick={() => toggleBlock(u.id)}
                    >
                      {u.status === 'Active' ? <><ShieldOff size={13} /> Блок</> : <><Shield size={13} /> Разблок</>}
                    </button>
                  </div>
                </td>
              </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr><td colSpan={6} style={{ textAlign: 'center', color: '#6e6e73', padding: 32 }}>Пользователи не найдены</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Модалка деталей */}
      {selectedUser && (
        <Modal title="Информация о пользователе" onClose={() => setSelectedUser(null)}
          footer={<button className="btn btn--ghost" onClick={() => setSelectedUser(null)}>Закрыть</button>}
        >
          <div className="profile-card" style={{ border: 'none', boxShadow: 'none', padding: 0 }}>
            <div className="profile-card__header">
              <div className="profile-card__avatar">{selectedUser.avatar || (selectedUser.fullName || selectedUser.firstName || '?').charAt(0)}</div>
              <div>
                <div className="profile-card__name">{selectedUser.fullName || `${selectedUser.firstName || ''} ${selectedUser.lastName || ''}`}</div>
                <div className="profile-card__meta">{selectedUser.email}</div>
              </div>
            </div>
            {[
              ['Роль', ROLE_LABELS[selectedUser.role]],
              ['Телефон', selectedUser.phoneNumber],
              ['Статус', selectedUser.status === 'Active' ? 'Активен' : 'Заблокирован'],
              ['ID', selectedUser.id],
            ].map(([k, v]) => (
              <div key={k} className="profile-card__row">
                <span className="profile-card__key">{k}</span>
                <span className="profile-card__val">{v}</span>
              </div>
            ))}
          </div>
        </Modal>
      )}
    </Layout>
  );
}
