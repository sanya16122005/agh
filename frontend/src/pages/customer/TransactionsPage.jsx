import { useState, useEffect } from 'react';
import Layout from '../../components/layout/Layout';
import { getTransactions } from '../../api/transactions';
import {
  Search, Download, ArrowRightLeft,
  ArrowDownLeft, ArrowUpRight, ShoppingBag, Receipt,
} from 'lucide-react';

const TYPE_ICON = {
  Transfer:   <ArrowRightLeft size={16} />,
  Deposit:    <ArrowDownLeft  size={16} />,
  Withdrawal: <ArrowUpRight   size={16} />,
  Payment:    <ShoppingBag    size={16} />,
};
const TYPES = [
  { key: 'Все',        label: 'Все' },
  { key: 'Transfer',   label: 'Переводы' },
  { key: 'Deposit',    label: 'Пополнения' },
  { key: 'Withdrawal', label: 'Снятия' },
  { key: 'Payment',    label: 'Оплаты' },
];
const STATUS_LABEL = { Completed: 'Выполнено', Pending: 'В обработке', Failed: 'Ошибка' };
const STATUS_BADGE = { Completed: 'success', Pending: 'warning', Failed: 'danger' };
const CURRENCY_SYM = { RUB: '₽', USD: '$', EUR: '€' };

function fmtDateTime(iso) {
  return new Date(iso).toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

function signedAmount(tx) {
  if (tx.type === 'Deposit') return tx.amount;
  if (tx.type === 'Withdrawal' || tx.type === 'Payment') return -tx.amount;
  if (tx.fromAccountId) return -tx.amount;
  return tx.amount;
}

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('Все');

  useEffect(() => {
    getTransactions().then(r => setTransactions(r.data.data || r.data || []))
      .catch(() => {}).finally(() => setLoading(false));
  }, []);

  const filtered = transactions.filter((tx) => {
    const q = search.toLowerCase();
    const matchSearch =
      tx.description.toLowerCase().includes(q) ||
      tx.reference.toLowerCase().includes(q) ||
      (tx.merchant?.name || '').toLowerCase().includes(q);
    const matchType = typeFilter === 'Все' || tx.type === typeFilter;
    return matchSearch && matchType;
  });

  const totalIncome  = filtered.reduce((s, t) => { const a = signedAmount(t); return a > 0 ? s + a : s; }, 0);
  const totalExpense = filtered.reduce((s, t) => { const a = signedAmount(t); return a < 0 ? s + a : s; }, 0);

  if (loading) return <Layout title="Транзакции"><div className="card" style={{textAlign:'center',padding:40}}>Загрузка...</div></Layout>;

  return (
    <Layout title="Транзакции">
      <div className="page__header">
        <div>
          <div className="page__title">Транзакции</div>
          <div className="page__subtitle">История всех операций по вашим счетам</div>
        </div>
        <button className="btn btn--ghost">
          <Download size={15} /> Экспорт
        </button>
      </div>

      {/* Сводка */}
      <div className="stats-grid stats-grid--3">
        <div className="stat-card card">
          <div className="stat-card__body">
            <div className="stat-card__label">Всего операций</div>
            <div className="stat-card__value">{filtered.length}</div>
          </div>
          <div className="stat-card__icon"><Receipt size={20} /></div>
        </div>
        <div className="stat-card card">
          <div className="stat-card__body">
            <div className="stat-card__label">Поступления</div>
            <div className="stat-card__value stat-card__value--success">+{totalIncome.toLocaleString('ru-RU')} ₽</div>
          </div>
          <div className="stat-card__icon"><ArrowDownLeft size={20} /></div>
        </div>
        <div className="stat-card card">
          <div className="stat-card__body">
            <div className="stat-card__label">Расходы</div>
            <div className="stat-card__value stat-card__value--danger">{totalExpense.toLocaleString('ru-RU')} ₽</div>
          </div>
          <div className="stat-card__icon"><ArrowUpRight size={20} /></div>
        </div>
      </div>

      {/* Фильтры */}
      <div className="filter-bar">
        <div className="filter-bar__search">
          <Search size={15} className="filter-bar__search-icon" />
          <input
            placeholder="Поиск по описанию, референсу..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {TYPES.map((t) => (
          <button
            key={t.key}
            className={`btn ${typeFilter === t.key ? 'btn--primary' : 'btn--ghost'} btn--sm`}
            onClick={() => setTypeFilter(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Список */}
      <div className="card card--flush">
        {filtered.length === 0 ? (
          <div className="empty-state">Транзакции не найдены</div>
        ) : (
          filtered.map((tx) => {
            const signed = signedAmount(tx);
            const isIncome = signed > 0;
            const sym = CURRENCY_SYM[tx.currency] || tx.currency;
            return (
              <div key={tx.id} className={`tx-item tx-item--${isIncome ? 'income' : 'expense'}`}>
                <div className="tx-item__left">
                  <div className="tx-item__icon">{TYPE_ICON[tx.type] || <Receipt size={16} />}</div>
                  <div>
                    <div className="tx-item__desc">{tx.description}</div>
                    <div className="tx-item__meta">
                      <span className="tx-item__date">{fmtDateTime(tx.createdAt)}</span>
                      {tx.merchant && <span className="tx-item__ref">{tx.merchant.name}</span>}
                      {tx.cardLastDigits && <span className="tx-item__ref">•••• {tx.cardLastDigits}</span>}
                      <span className={`badge badge--${STATUS_BADGE[tx.status]}`}>
                        {STATUS_LABEL[tx.status] || tx.status}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="tx-item__right">
                  <div className="tx-item__amount">
                    {isIncome ? '+' : ''}{signed.toLocaleString('ru-RU')} {sym}
                  </div>
                  {tx.balanceAfter != null && (
                    <div className="tx-item__balance">
                      Баланс: {tx.balanceAfter.toLocaleString('ru-RU')} {sym}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </Layout>
  );
}
