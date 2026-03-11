import { useState, useEffect } from 'react';
import Layout from '../../components/layout/Layout';
import { getAuditLog, getAnalytics } from '../../api/admin';
import { getFraudAlerts } from '../../api/admin';

const ANOMALY_LABELS = { HighAmount: 'Крупная сумма', HighFrequency: 'Высокая частота', RareGeolocation: 'Редкая геолокация' };

export default function AdminDashboard() {
  const [audit, setAudit] = useState([]);
  const [fraudAlerts, setFraudAlerts] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getAuditLog().then(r => r.data.data || r.data || []).catch(() => []),
      getFraudAlerts().then(r => r.data.data || r.data || []).catch(() => []),
      getAnalytics().then(r => r.data).catch(() => null),
    ]).then(([a, f, an]) => {
      setAudit(Array.isArray(a) ? a : []);
      setFraudAlerts(Array.isArray(f) ? f : []);
      setAnalytics(an);
    }).finally(() => setLoading(false));
  }, []);

  const pending = fraudAlerts.filter(a => a.status === 'PendingReview');

  if (loading) return <Layout title="Панель администратора"><div className="card" style={{textAlign:'center',padding:40}}>Загрузка...</div></Layout>;

  return (
    <Layout title="Панель администратора">
      {/* Статистика */}
      <div className="stats-grid">
        {[
          { label: 'Всего пользователей', value: analytics?.totalClients?.toString() || '—',  icon: '👥', change: '' },
          { label: 'Активных счетов',     value: analytics?.totalAccounts?.toString() || '—', icon: '💳', change: '' },
          { label: 'Транзакций',          value: analytics?.operationsStats?.totalTransactionsCount?.toString() || '—', icon: '📋', change: '' },
          { label: 'Алертов на проверке', value: String(pending.length), icon: '🛡', change: pending.length > 0 ? 'Требуют внимания' : '' },
        ].map(s => (
          <div key={s.label} className="stat-card card">
            <div className="stat-card__body">
              <div className="stat-card__label">{s.label}</div>
              <div className="stat-card__value">{s.value}</div>
              {s.change && <div className="stat-card__change">{s.change}</div>}
            </div>
            <div className="stat-card__icon">{s.icon}</div>
          </div>
        ))}
      </div>

      {/* Антифрод алерты */}
      <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 14 }}>🛡 Подозрительные операции</div>
      {fraudAlerts.map(alert => (
        <div key={alert.alertId} className={`fraud-alert${alert.riskScore < 0.8 ? ' fraud-alert--warning' : ''}${alert.status === 'Resolved' ? ' fraud-alert--resolved' : ''}`}>
          <div className="fraud-alert__left">
            <div className={`fraud-alert__risk${alert.riskScore < 0.8 ? ' fraud-alert__risk--warning' : ''}`}>
              {Math.round(alert.riskScore * 100)}%
            </div>
            <div>
              <div className="fraud-alert__desc">{alert.ownerFullName} — {alert.amount.toLocaleString('ru-RU')} {alert.currency}</div>
              <div className="fraud-alert__meta">{ANOMALY_LABELS[alert.anomalyType]} · {alert.accountNumber} · {new Date(alert.createdAt).toLocaleString('ru-RU')}</div>
            </div>
          </div>
          <div className="fraud-alert__actions">
            <span className={`badge badge--${alert.status === 'PendingReview' ? 'warning' : 'success'}`}>
              {alert.status === 'PendingReview' ? 'На проверке' : 'Решено'}
            </span>
            {alert.status === 'PendingReview' ? (
              <>
                <button className="btn btn--success btn--sm">✓ Легитимно</button>
                <button className="btn btn--danger btn--sm">✗ Заблокировать</button>
              </>
            ) : (
              <button className="btn btn--ghost btn--sm">↩ Отменить</button>
            )}
          </div>
        </div>
      ))}

      {/* Последние события аудита */}
      <div style={{ fontWeight: 700, fontSize: 16, margin: '24px 0 14px' }}>📋 Последние события</div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {['Время', 'Пользователь', 'Роль', 'Действие', 'Объект', 'IP', 'Результат'].map(h => <th key={h}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {audit.map(a => (
              <tr key={a.id}>
                <td>{new Date(a.timestamp).toLocaleString('ru-RU')}</td>
                <td style={{ fontWeight: 600 }}>{a.userFullName}</td>
                <td><span className="badge badge--blue">{a.role}</span></td>
                <td>{a.actionType}</td>
                <td style={{ fontSize: 12, color: '#6b7280' }}>{a.targetObject}</td>
                <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{a.ipAddress}</td>
                <td><span className="badge badge--success">{a.result}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}
