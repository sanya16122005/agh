import { useState, useEffect } from 'react';
import Layout from '../../components/layout/Layout';
import { getFraudAlerts, resolveAlert } from '../../api/admin';

const ANOMALY_LABELS = {
  HighAmount: 'Крупная сумма',
  HighFrequency: 'Высокая частота',
  RareGeolocation: 'Редкая геолокация',
};

export default function FraudPage() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    getFraudAlerts().then(r => setAlerts(r.data.data || r.data || []))
      .catch(() => {}).finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'all'
    ? alerts
    : alerts.filter(a => a.status === filter);

  const handleResolve = (alertId, resolution) => {
    resolveAlert(alertId, { decision: resolution }).then(() => {
      setAlerts(prev =>
        prev.map(a => a.alertId === alertId ? { ...a, status: resolution } : a)
      );
    }).catch(() => {
      setAlerts(prev =>
        prev.map(a => a.alertId === alertId ? { ...a, status: resolution } : a)
      );
    });
  };

  const pending  = alerts.filter(a => a.status === 'PendingReview').length;
  const resolved = alerts.filter(a => a.status === 'Resolved').length;
  const avgRisk  = alerts.length > 0 ? (alerts.reduce((s, a) => s + (a.riskScore || 0), 0) / alerts.length * 100).toFixed(0) : 0;

  if (loading) return <Layout title="Антифрод"><div className="card" style={{textAlign:'center',padding:40}}>Загрузка...</div></Layout>;

  return (
    <Layout title="Антифрод">
      <div className="page__header">
        <div>
          <div className="page__title" style={{ fontFamily: "'Space Grotesk', 'Inter', sans-serif", fontSize: 22, fontWeight: 700 }}>Система антифрод-мониторинга</div>
          <div className="page__subtitle">Центр управления безопасностью транзакций</div>
        </div>
      </div>

      {/* Статистика */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        <div className="stat-card card">
          <div className="stat-card__body">
            <div className="stat-card__label">Всего алертов</div>
            <div className="stat-card__value">{alerts.length}</div>
          </div>
          <div className="stat-card__icon">🛡</div>
        </div>
        <div className="stat-card card">
          <div className="stat-card__body">
            <div className="stat-card__label">На проверке</div>
            <div className="stat-card__value" style={{ color: '#b8860b' }}>{pending}</div>
          </div>
          <div className="stat-card__icon">⏳</div>
        </div>
        <div className="stat-card card">
          <div className="stat-card__body">
            <div className="stat-card__label">Решено</div>
            <div className="stat-card__value" style={{ color: '#f97316' }}>{resolved}</div>
          </div>
          <div className="stat-card__icon">✅</div>
        </div>
        <div className="stat-card card">
          <div className="stat-card__body">
            <div className="stat-card__label">Средний риск</div>
            <div className="stat-card__value">{avgRisk}%</div>
          </div>
          <div className="stat-card__icon">📊</div>
        </div>
      </div>

      {/* Фильтры */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {[
          { key: 'all', label: 'Все алерты' },
          { key: 'PendingReview', label: 'На проверке' },
          { key: 'Resolved', label: 'Решённые' },
        ].map(f => (
          <button key={f.key} className={`btn ${filter === f.key ? 'btn--primary' : 'btn--ghost'} btn--sm`} onClick={() => setFilter(f.key)}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Таблица */}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {['Риск', 'ID транзакции', 'Тип аномалии', 'Клиент', 'Счёт', 'Сумма', 'Дата', 'Статус', 'Действия'].map(h => <th key={h}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {filtered.map(alert => (
              <tr key={alert.alertId}>
                <td>
                  <span style={{
                    fontWeight: 700,
                    fontSize: 15,
                    color: alert.riskScore >= 0.8 ? '#ef4444' : '#b8860b',
                  }}>
                    {Math.round(alert.riskScore * 100)}%
                  </span>
                </td>
                <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{alert.transactionId}</td>
                <td>
                  <span className={`badge badge--${alert.riskScore >= 0.8 ? 'danger' : 'warning'}`}>
                    {ANOMALY_LABELS[alert.anomalyType]}
                  </span>
                </td>
                <td style={{ fontWeight: 600 }}>{alert.ownerFullName}</td>
                <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{alert.accountNumber}</td>
                <td style={{ fontWeight: 700 }}>{alert.amount.toLocaleString('ru-RU')} {alert.currency}</td>
                <td style={{ whiteSpace: 'nowrap' }}>{new Date(alert.createdAt).toLocaleString('ru-RU')}</td>
                <td>
                  <span className={`badge badge--${alert.status === 'PendingReview' ? 'warning' : 'success'}`}>
                    {alert.status === 'PendingReview' ? 'На проверке' : 'Решено'}
                  </span>
                </td>
                <td>
                  {alert.status === 'PendingReview' ? (
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn--success btn--sm" onClick={() => handleResolve(alert.alertId, 'Resolved')}>
                        ✓ ОК
                      </button>
                      <button className="btn btn--danger btn--sm" onClick={() => handleResolve(alert.alertId, 'Resolved')}>
                        ✗ Блок
                      </button>
                    </div>
                  ) : (
                    <button className="btn btn--ghost btn--sm" onClick={() => handleResolve(alert.alertId, 'PendingReview')}>
                      ↩ Отменить
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={9} style={{ textAlign: 'center', color: '#6e6e73', padding: 32 }}>Нет алертов</td></tr>
            )}
          </tbody>
        </table>
        <div className="table-wrap__footer">
          Показано {filtered.length} из {alerts.length} алертов
        </div>
      </div>
    </Layout>
  );
}
