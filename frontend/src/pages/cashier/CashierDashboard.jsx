import { useState, useEffect } from 'react';
import Layout from '../../components/layout/Layout';
import { getClients } from '../../api/cashier';
import { useAuth } from '../../context/AuthContext';

export default function CashierDashboard() {
  const { user } = useAuth();
  const [session] = useState({
    id: 'sess-001', startedAt: new Date().toISOString(),
    totalDeposits: 0, totalWithdrawals: 0, txCount: 0,
    totalSystemBalance: { RUB: 0, USD: 0, EUR: 0 },
  });
  const [searchClient, setSearchClient] = useState('');
  const [clients, setClients] = useState([]);

  useEffect(() => {
    getClients().then(r => setClients(r.data.data || r.data || []))
      .catch(() => {});
  }, []);

  const filtered = clients.filter(c =>
    (c.fullName || '').toLowerCase().includes(searchClient.toLowerCase())
  );

  return (
    <Layout title="Панель кассира">
      {/* Статус сеанса */}
      <div className="session-bar">
        <div className="session-bar__info">
          <div className="session-bar__dot" />
          <div>
            <div className="session-bar__label">Активный сеанс</div>
            <div className="session-bar__value">{user?.fullName}</div>
          </div>
        </div>
        <div className="session-bar__stats">
          <div className="session-bar__stat">
            <div className="session-bar__label">Поступлений</div>
            <div className="session-bar__value" style={{ color: '#4ade80' }}>+{session.totalDeposits.toLocaleString('ru-RU')} ₽</div>
          </div>
          <div className="session-bar__stat">
            <div className="session-bar__label">Выдано</div>
            <div className="session-bar__value" style={{ color: '#f87171' }}>−{session.totalWithdrawals.toLocaleString('ru-RU')} ₽</div>
          </div>
          <div className="session-bar__stat">
            <div className="session-bar__label">Операций</div>
            <div className="session-bar__value">{session.txCount}</div>
          </div>
        </div>
        <button className="session-bar__end-btn">Завершить сеанс</button>
      </div>

      {/* Общий баланс системы */}
      <div className="stats-grid">
        {Object.entries(session.totalSystemBalance).map(([cur, val]) => (
          <div key={cur} className="stat-card card">
            <div className="stat-card__body">
              <div className="stat-card__label">Баланс системы ({cur})</div>
              <div className="stat-card__value">{val.toLocaleString('ru-RU')}</div>
            </div>
            <div className="stat-card__icon">🏦</div>
          </div>
        ))}
      </div>

      {/* Поиск клиента */}
      <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 12 }}>Поиск клиента</div>
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '14px 16px', borderBottom: '1px solid #e5e7eb' }}>
          <input
            className="form-group"
            style={{ margin: 0, padding: '9px 14px', border: '1.5px solid #e5e7eb', borderRadius: 6, width: '100%' }}
            placeholder="🔍  Поиск по имени клиента..."
            value={searchClient}
            onChange={(e) => setSearchClient(e.target.value)}
          />
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#fafafa' }}>
              {['Клиент', 'Тип', 'Телефон', 'Статус', 'Должник', 'Действия'].map(h => (
                <th key={h} style={{ padding: '10px 16px', fontSize: 12, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', borderBottom: '1px solid #e5e7eb', textAlign: 'left' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(c => (
              <tr key={c.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                <td style={{ padding: '12px 16px', fontWeight: 600 }}>{c.fullName}</td>
                <td style={{ padding: '12px 16px', color: '#6b7280' }}>{c.clientType === 'Individual' ? 'Физ. лицо' : 'Юр. лицо'}</td>
                <td style={{ padding: '12px 16px' }}>{c.phoneNumber}</td>
                <td style={{ padding: '12px 16px' }}>
                  <span className={`badge badge--${c.status === 'Active' ? 'success' : 'danger'}`}>{c.status === 'Active' ? 'Активен' : 'Заблокирован'}</span>
                </td>
                <td style={{ padding: '12px 16px' }}>
                  {c.isDebtor ? <span className="badge badge--danger">Должник</span> : <span className="badge badge--gray">Нет</span>}
                </td>
                <td style={{ padding: '12px 16px' }}>
                  <button className="btn btn--primary btn--sm">Открыть</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}
