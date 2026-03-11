import { useState, useEffect } from 'react';
import Layout from '../../components/layout/Layout';
import { getFraudAlerts, resolveAlert } from '../../api/cashier';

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
      // Fallback: still update locally
      setAlerts(prev =>
        prev.map(a => a.alertId === alertId ? { ...a, status: resolution } : a)
      );
    });
  };

  const pending = alerts.filter(a => a.status === 'PendingReview').length;

  if (loading) return <Layout title="Антифрод"><div className="card" style={{textAlign:'center',padding:40}}>Загрузка...</div></Layout>;

  return (
    <Layout title="Антифрод">
      <div className="page__header">
        <div>
          <div className="page__title" style={{ fontFamily: "'Space Grotesk', 'Inter', sans-serif", fontSize: 22, fontWeight: 700 }}>Антифрод мониторинг</div>
          <div className="page__subtitle">Подозрительные операции, требующие проверки</div>
        </div>
      </div>

      {/* Статистика */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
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
            <div className="stat-card__value" style={{ color: '#f97316' }}>{alerts.length - pending}</div>
          </div>
          <div className="stat-card__icon">✅</div>
        </div>
      </div>

      {/* Фильтры */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {[
          { key: 'all', label: 'Все' },
          { key: 'PendingReview', label: 'На проверке' },
          { key: 'Resolved', label: 'Решено' },
        ].map(f => (
          <button key={f.key} className={`btn ${filter === f.key ? 'btn--primary' : 'btn--ghost'} btn--sm`} onClick={() => setFilter(f.key)}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Список алертов */}
      {filtered.map(alert => (
        <div key={alert.alertId} className={`fraud-alert${alert.riskScore < 0.8 ? ' fraud-alert--warning' : ''}${alert.status === 'Resolved' ? ' fraud-alert--resolved' : ''}`}>
          <div className="fraud-alert__left">
            <div className={`fraud-alert__risk${alert.riskScore < 0.8 ? ' fraud-alert__risk--warning' : ''}`}>
              {Math.round(alert.riskScore * 100)}%
            </div>
            <div>
              <div className="fraud-alert__desc">
                {alert.ownerFullName} — {alert.amount.toLocaleString('ru-RU')} {alert.currency}
              </div>
              <div className="fraud-alert__meta">
                {ANOMALY_LABELS[alert.anomalyType]} · {alert.accountNumber} · {new Date(alert.createdAt).toLocaleString('ru-RU')}
              </div>
            </div>
          </div>
          <div className="fraud-alert__actions">
            <span className={`badge badge--${alert.status === 'PendingReview' ? 'warning' : 'success'}`}>
              {alert.status === 'PendingReview' ? 'На проверке' : 'Решено'}
            </span>
            {alert.status === 'PendingReview' && (
              <>
                <button className="btn btn--success btn--sm" onClick={() => handleResolve(alert.alertId, 'Resolved')}>
                  ✓ Легитимно
                </button>
                <button className="btn btn--danger btn--sm" onClick={() => handleResolve(alert.alertId, 'Resolved')}>
                  ✗ Заблокировать
                </button>
              </>
            )}
          </div>
        </div>
      ))}

      {filtered.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: 40, color: '#6e6e73' }}>
          Нет алертов для отображения
        </div>
      )}
    </Layout>
  );
}
