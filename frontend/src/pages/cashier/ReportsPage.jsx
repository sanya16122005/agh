import { useState, useEffect } from 'react';
import Layout from '../../components/layout/Layout';
import { getTransactions } from '../../api/transactions';
import { Download, Calendar } from 'lucide-react';

export default function ReportsPage() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('month');

  useEffect(() => {
    getTransactions().then(r => setTransactions(r.data.data || r.data || []))
      .catch(() => {}).finally(() => setLoading(false));
  }, []);

  const totalDeposits    = transactions.filter(t => t.type === 'Deposit').reduce((s, t) => s + t.amount, 0);
  const totalWithdrawals = transactions.filter(t => t.type === 'Withdrawal').reduce((s, t) => s + Math.abs(t.amount), 0);
  const totalTransfers   = transactions.filter(t => t.type === 'Transfer').length;
  const totalPayments    = transactions.filter(t => t.type === 'Payment').reduce((s, t) => s + Math.abs(t.amount), 0);

  if (loading) return <Layout title="Отчёты"><div className="card" style={{textAlign:'center',padding:40}}>Загрузка...</div></Layout>;

  return (
    <Layout title="Отчёты">
      <div className="page__header">
        <div>
          <div className="page__title" style={{ fontFamily: "'Space Grotesk', 'Inter', sans-serif", fontSize: 22, fontWeight: 700 }}>Отчёты</div>
          <div className="page__subtitle">Сводная аналитика по операциям</div>
        </div>
        <button className="btn btn--ghost">
          <Download size={15} /> Экспорт PDF
        </button>
      </div>

      {/* Период */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24, alignItems: 'center' }}>
        <Calendar size={16} color="#6e6e73" />
        {[
          { key: 'day', label: 'Сегодня' },
          { key: 'week', label: 'Неделя' },
          { key: 'month', label: 'Месяц' },
          { key: 'year', label: 'Год' },
        ].map(p => (
          <button key={p.key} className={`btn ${period === p.key ? 'btn--primary' : 'btn--ghost'} btn--sm`} onClick={() => setPeriod(p.key)}>
            {p.label}
          </button>
        ))}
      </div>

      {/* Сводка */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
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
            <div className="stat-card__label">Переводы</div>
            <div className="stat-card__value">{totalTransfers}</div>
          </div>
          <div className="stat-card__icon">↔️</div>
        </div>
        <div className="stat-card card">
          <div className="stat-card__body">
            <div className="stat-card__label">Оплаты</div>
            <div className="stat-card__value">{totalPayments.toLocaleString('ru-RU')} ₽</div>
          </div>
          <div className="stat-card__icon">🛒</div>
        </div>
      </div>

      {/* Таблица операций */}
      <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 14 }}>Детализация операций</div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {['Дата', 'Тип', 'Описание', 'Референс', 'Сумма', 'Статус'].map(h => <th key={h}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {transactions.map(tx => (
              <tr key={tx.id}>
                <td>{tx.createdAt}</td>
                <td>
                  <span className={`badge badge--${
                    tx.type === 'Deposit' ? 'success' :
                    tx.type === 'Withdrawal' ? 'danger' :
                    tx.type === 'Transfer' ? 'primary' : 'warning'
                  }`}>
                    {tx.type === 'Deposit' ? 'Пополнение' :
                     tx.type === 'Withdrawal' ? 'Снятие' :
                     tx.type === 'Transfer' ? 'Перевод' : 'Оплата'}
                  </span>
                </td>
                <td>{tx.description}</td>
                <td style={{ fontFamily: 'monospace', fontSize: 12, color: '#6e6e73' }}>{tx.reference}</td>
                <td style={{ fontWeight: 700, color: tx.amount > 0 ? '#f97316' : '#ef4444' }}>
                  {tx.amount > 0 ? '+' : ''}{tx.amount.toLocaleString('ru-RU')} {tx.currency}
                </td>
                <td><span className="badge badge--success">Выполнено</span></td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="table-wrap__footer">
          Показано {transactions.length} операций
        </div>
      </div>
    </Layout>
  );
}
