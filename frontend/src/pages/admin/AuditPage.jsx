import { useState, useEffect } from 'react';
import Layout from '../../components/layout/Layout';
import { getAuditLog } from '../../api/admin';
import { Search, Download } from 'lucide-react';

const ACTION_BADGE = {
  Deposit: 'success',
  Withdrawal: 'danger',
  Transfer: 'primary',
  BlockUser: 'danger',
  UnblockUser: 'success',
  Login: 'gray',
};

export default function AuditPage() {
  const [audit, setAudit] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  useEffect(() => {
    getAuditLog().then(r => setAudit(r.data.data || r.data || []))
      .catch(() => {}).finally(() => setLoading(false));
  }, []);

  const filtered = audit.filter(a => {
    const matchSearch = (a.userFullName || '').toLowerCase().includes(search.toLowerCase()) ||
                        (a.actionType || '').toLowerCase().includes(search.toLowerCase()) ||
                        (a.targetObject || '').toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === 'all' || a.role === roleFilter;
    return matchSearch && matchRole;
  });

  if (loading) return <Layout title="Журнал аудита"><div className="card" style={{textAlign:'center',padding:40}}>Загрузка...</div></Layout>;

  return (
    <Layout title="Журнал аудита">
      <div className="page__header">
        <div>
          <div className="page__title" style={{ fontFamily: "'Space Grotesk', 'Inter', sans-serif", fontSize: 22, fontWeight: 700 }}>Журнал аудита</div>
          <div className="page__subtitle">Полная история действий в системе</div>
        </div>
        <button className="btn btn--ghost">
          <Download size={15} /> Экспорт
        </button>
      </div>

      {/* Статистика */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <div className="stat-card card">
          <div className="stat-card__body">
            <div className="stat-card__label">Всего записей</div>
            <div className="stat-card__value">{audit.length}</div>
          </div>
          <div className="stat-card__icon">📋</div>
        </div>
        <div className="stat-card card">
          <div className="stat-card__body">
            <div className="stat-card__label">Успешных</div>
            <div className="stat-card__value" style={{ color: '#f97316' }}>{audit.filter(a => a.result === 'Success').length}</div>
          </div>
          <div className="stat-card__icon">✅</div>
        </div>
        <div className="stat-card card">
          <div className="stat-card__body">
            <div className="stat-card__label">Ошибок</div>
            <div className="stat-card__value" style={{ color: '#ef4444' }}>{audit.filter(a => a.result !== 'Success').length}</div>
          </div>
          <div className="stat-card__icon">❌</div>
        </div>
      </div>

      {/* Фильтры */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16, alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
          <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#aaa' }} />
          <input
            style={{ width: '100%', padding: '9px 14px 9px 36px', border: '1.5px solid #e2e2e2', borderRadius: 4, fontSize: 14, fontFamily: 'inherit' }}
            placeholder="Поиск по пользователю, действию, объекту..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {[
          { key: 'all', label: 'Все роли' },
          { key: 'Admin', label: 'Админ' },
          { key: 'Cashier', label: 'Кассир' },
          { key: 'Customer', label: 'Клиент' },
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
              {['Время', 'Пользователь', 'Роль', 'Действие', 'Объект', 'Детали', 'IP', 'Результат'].map(h => <th key={h}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {filtered.map(a => (
              <tr key={a.id}>
                <td style={{ whiteSpace: 'nowrap' }}>{new Date(a.timestamp).toLocaleString('ru-RU')}</td>
                <td style={{ fontWeight: 600 }}>{a.userFullName}</td>
                <td>
                  <span className={`badge badge--${a.role === 'Admin' ? 'dark' : a.role === 'Cashier' ? 'primary' : 'gray'}`}>
                    {a.role}
                  </span>
                </td>
                <td>
                  <span className={`badge badge--${ACTION_BADGE[a.actionType] || 'gray'}`}>
                    {a.actionType}
                  </span>
                </td>
                <td style={{ fontSize: 12, color: '#6e6e73' }}>{a.targetObject}</td>
                <td style={{ fontSize: 12, color: '#6e6e73' }}>{a.details}</td>
                <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{a.ipAddress}</td>
                <td>
                  <span className={`badge badge--${a.result === 'Success' ? 'success' : 'danger'}`}>
                    {a.result === 'Success' ? 'Успех' : 'Ошибка'}
                  </span>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={8} style={{ textAlign: 'center', color: '#6e6e73', padding: 32 }}>Записи не найдены</td></tr>
            )}
          </tbody>
        </table>
        <div className="table-wrap__footer">
          Показано {filtered.length} из {audit.length} записей
        </div>
      </div>
    </Layout>
  );
}
