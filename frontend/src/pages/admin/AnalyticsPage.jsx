import { useState, useEffect } from 'react';
import Layout from '../../components/layout/Layout';
// eslint-disable-next-line no-unused-vars
import { getAnalytics } from '../../api/admin';
import { getTransactions } from '../../api/transactions';
import { getAccounts } from '../../api/accounts';
import { getClients } from '../../api/cashier';
import { Calendar } from 'lucide-react';

export default function AnalyticsPage() {
  const [period, setPeriod] = useState('month');
  const [transactions, setTransactions] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [clientCount, setClientCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getTransactions().then(r => r.data.data || r.data || []).catch(() => []),
      getAccounts().then(r => r.data.data || r.data || []).catch(() => []),
      getClients().then(r => { const d = r.data.data || r.data || []; return Array.isArray(d) ? d.length : r.data?.meta?.total || 0; }).catch(() => 0),
    ]).then(([tx, acc, cl]) => {
      setTransactions(Array.isArray(tx) ? tx : []);
      setAccounts(Array.isArray(acc) ? acc : []);
      setClientCount(typeof cl === 'number' ? cl : 0);
    }).finally(() => setLoading(false));
  }, []);

  const totalBalance     = accounts.reduce((sum, a) => sum + (a.currency === 'RUB' ? (a.balance || 0) : 0), 0);
  const totalDeposits    = transactions.filter(t => t.type === 'Deposit').reduce((s, t) => s + (t.amount || 0), 0);
  const totalWithdrawals = transactions.filter(t => t.type === 'Withdrawal').reduce((s, t) => s + Math.abs(t.amount || 0), 0);
  // eslint-disable-next-line no-unused-vars
  const totalTransfers   = transactions.filter(t => t.type === 'Transfer').length;

  // Распределение по типам операций
  const typeDist = transactions.reduce((acc, tx) => {
    acc[tx.type] = (acc[tx.type] || 0) + 1;
    return acc;
  }, {});

  // Распределение по валютам
  const currDist = accounts.reduce((acc, a) => {
    acc[a.currency] = (acc[a.currency] || 0) + (a.balance || 0);
    return acc;
  }, {});

  if (loading) return <Layout title="Аналитика"><div className="card" style={{textAlign:'center',padding:40}}>Загрузка...</div></Layout>;

  return (
    <Layout title="Аналитика">
      <div className="page__header">
        <div>
          <div className="page__title" style={{ fontFamily: "'Space Grotesk', 'Inter', sans-serif", fontSize: 22, fontWeight: 700 }}>Аналитика</div>
          <div className="page__subtitle">Сводная бизнес-аналитика банка</div>
        </div>
      </div>

      {/* Период */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24, alignItems: 'center' }}>
        <Calendar size={16} color="#6e6e73" />
        {[
          { key: 'week', label: 'Неделя' },
          { key: 'month', label: 'Месяц' },
          { key: 'quarter', label: 'Квартал' },
          { key: 'year', label: 'Год' },
        ].map(p => (
          <button key={p.key} className={`btn ${period === p.key ? 'btn--primary' : 'btn--ghost'} btn--sm`} onClick={() => setPeriod(p.key)}>
            {p.label}
          </button>
        ))}
      </div>

      {/* Ключевые показатели */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        <div className="stat-card card">
          <div className="stat-card__body">
            <div className="stat-card__label">Суммарный баланс (RUB)</div>
            <div className="stat-card__value">{totalBalance.toLocaleString('ru-RU')} ₽</div>
            <div className="stat-card__change">↑ +8.2% к прошлому периоду</div>
          </div>
          <div className="stat-card__icon">💰</div>
        </div>
        <div className="stat-card card">
          <div className="stat-card__body">
            <div className="stat-card__label">Пополнения</div>
            <div className="stat-card__value" style={{ color: '#f97316' }}>+{totalDeposits.toLocaleString('ru-RU')} ₽</div>
          </div>
          <div className="stat-card__icon">⬆️</div>
        </div>
        <div className="stat-card card">
          <div className="stat-card__body">
            <div className="stat-card__label">Снятия</div>
            <div className="stat-card__value" style={{ color: '#ef4444' }}>−{totalWithdrawals.toLocaleString('ru-RU')} ₽</div>
          </div>
          <div className="stat-card__icon">⬇️</div>
        </div>
        <div className="stat-card card">
          <div className="stat-card__body">
            <div className="stat-card__label">Клиентов</div>
            <div className="stat-card__value">{clientCount}</div>
            <div className="stat-card__change"></div>
          </div>
          <div className="stat-card__icon">👥</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
        {/* Распределение по типам */}
        <div className="card">
          <div style={{ fontWeight: 700, marginBottom: 16 }}>📊 Распределение операций по типу</div>
          {Object.entries(typeDist).map(([type, count]) => {
            const percent = transactions.length > 0 ? Math.round((count / transactions.length) * 100) : 0;
            const colors = { Deposit: '#f97316', Withdrawal: '#ef4444', Transfer: '#f97316', Payment: '#b8860b' };
            const labels = { Deposit: 'Пополнение', Withdrawal: 'Снятие', Transfer: 'Перевод', Payment: 'Оплата' };
            return (
              <div key={type} style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                  <span>{labels[type] || type}</span>
                  <span style={{ fontWeight: 600 }}>{count} ({percent}%)</span>
                </div>
                <div style={{ height: 8, background: '#f0f0f0', borderRadius: 4, overflow: 'hidden' }}>
                  <div style={{ width: `${percent}%`, height: '100%', background: colors[type] || '#6e6e73', borderRadius: 4, transition: 'width 0.3s' }} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Распределение по валютам */}
        <div className="card">
          <div style={{ fontWeight: 700, marginBottom: 16 }}>💱 Активы по валютам</div>
          {Object.entries(currDist).map(([cur, balance]) => {
            const colors = { RUB: '#f97316', USD: '#2563eb', EUR: '#b8860b' };
            const symbols = { RUB: '₽', USD: '$', EUR: '€' };
            return (
              <div key={cur} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #e2e2e2' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 16, background: `${colors[cur]}15`, color: colors[cur] }}>
                    {symbols[cur]}
                  </div>
                  <span style={{ fontWeight: 600 }}>{cur}</span>
                </div>
                <span style={{ fontWeight: 700, fontSize: 16 }}>{balance.toLocaleString('ru-RU')} {symbols[cur]}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Таблица: Топ счетов */}
      <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 14 }}>🏦 Топ счетов по балансу</div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {['Номер счёта', 'Тип', 'Валюта', 'Баланс', 'Статус'].map(h => <th key={h}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {[...accounts].sort((a, b) => (b.balance || 0) - (a.balance || 0)).map(acc => (
              <tr key={acc.id}>
                <td style={{ fontFamily: 'monospace' }}>{acc.accountNumber}</td>
                <td>{acc.accountType} {acc.subType ? `(${acc.subType})` : ''}</td>
                <td><span className="badge badge--primary">{acc.currency}</span></td>
                <td style={{ fontWeight: 700 }}>{acc.balance.toLocaleString('ru-RU')}</td>
                <td><span className={`badge badge--${acc.status === 'Active' ? 'success' : 'danger'}`}>{acc.status === 'Active' ? 'Активен' : acc.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}
