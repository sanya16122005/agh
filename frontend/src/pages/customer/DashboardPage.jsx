import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import { getAccounts } from '../../api/accounts';
import { getTransactions } from '../../api/transactions';
import { useAuth } from '../../context/AuthContext';
import {
  Wallet, CreditCard, ArrowUpRight, ArrowDownLeft,
  ShoppingBag, Receipt, ArrowRightLeft, TrendingUp,
} from 'lucide-react';

const TYPE_ICON = {
  Transfer:   <ArrowRightLeft size={16} />,
  Deposit:    <ArrowDownLeft  size={16} />,
  Withdrawal: <ArrowUpRight   size={16} />,
  Payment:    <ShoppingBag    size={16} />,
};
const CURRENCY_SYM = { RUB: '₽', USD: '$', EUR: '€' };
const ACC_LABEL    = { Checking: 'Расчётный', Savings: 'Сберегательный' };
const SUB_LABEL    = { Debit: 'Дебетовый', Credit: 'Кредитный' };

function fmtDate(iso) {
  return new Date(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' });
}

/** Signed display-amount for a raw transaction */
function signedAmount(tx) {
  if (tx.type === 'Deposit') return tx.amount;
  if (tx.type === 'Withdrawal' || tx.type === 'Payment') return -tx.amount;
  // Transfer — outgoing if fromAccountId is present
  if (tx.fromAccountId) return -tx.amount;
  return tx.amount;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getAccounts().then(r => r.data.data || r.data || []),
      getTransactions().then(r => r.data.data || r.data || []),
    ]).then(([acc, tx]) => {
      setAccounts(Array.isArray(acc) ? acc : []);
      setTransactions(Array.isArray(tx) ? tx : []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const summary = {
    totalBalanceRUB: accounts.filter(a => a.currency === 'RUB').reduce((s, a) => s + (a.balance || 0), 0),
    totalBalanceUSD: accounts.filter(a => a.currency === 'USD').reduce((s, a) => s + (a.balance || 0), 0),
    totalBalanceEUR: accounts.filter(a => a.currency === 'EUR').reduce((s, a) => s + (a.balance || 0), 0),
    activeAccountsCount: accounts.filter(a => a.status === 'Active').length,
  };

  if (loading) return <Layout title="Главная"><div className="card" style={{textAlign:'center',padding:40}}>Загрузка...</div></Layout>;

  return (
    <Layout title="Главная">
      {/* Приветствие */}
      <div className="dash-greeting">
        <h2 className="dash-greeting__title">Добро пожаловать, {user?.firstName}!</h2>
        <p className="dash-greeting__date">
          {new Date().toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' })}
        </p>
      </div>

      {/* Сводка */}
      <div className="stats-grid stats-grid--4">
        <div className="stat-card card">
          <div className="stat-card__body">
            <div className="stat-card__label">Баланс RUB</div>
            <div className="stat-card__value">{summary.totalBalanceRUB.toLocaleString('ru-RU')} ₽</div>
          </div>
          <div className="stat-card__icon"><Wallet size={20} /></div>
        </div>
        <div className="stat-card card">
          <div className="stat-card__body">
            <div className="stat-card__label">Баланс USD</div>
            <div className="stat-card__value">${summary.totalBalanceUSD.toLocaleString('en-US')}</div>
          </div>
          <div className="stat-card__icon"><TrendingUp size={20} /></div>
        </div>
        <div className="stat-card card">
          <div className="stat-card__body">
            <div className="stat-card__label">Баланс EUR</div>
            <div className="stat-card__value">€{summary.totalBalanceEUR.toLocaleString('de-DE')}</div>
          </div>
          <div className="stat-card__icon"><TrendingUp size={20} /></div>
        </div>
        <div className="stat-card card">
          <div className="stat-card__body">
            <div className="stat-card__label">Активных счетов</div>
            <div className="stat-card__value">{summary.activeAccountsCount}</div>
          </div>
          <div className="stat-card__icon"><CreditCard size={20} /></div>
        </div>
      </div>

      {/* Карточки счетов */}
      <div className="section-title">Мои счета</div>
      <div className="account-cards">
        {accounts.map((acc) => (
          <div
            key={acc.id}
            className={`account-card${acc.accountType === 'Savings' ? ' account-card--savings' : acc.subType === 'Credit' ? ' account-card--credit' : ''}`}
            onClick={() => navigate(`/accounts/${acc.id}`)}
          >
            <div className="account-card__type">
              {ACC_LABEL[acc.accountType] || acc.accountType}
              {acc.subType ? ` · ${SUB_LABEL[acc.subType] || acc.subType}` : ''}
            </div>
            <div className="account-card__number">{acc.accountNumber}</div>
            <div className="account-card__balance">
              {acc.balance.toLocaleString('ru-RU')}
              <span>{CURRENCY_SYM[acc.currency] || acc.currency}</span>
            </div>
            <div className="account-card__row">
              <span className="account-card__label">
                Доступно: {acc.availableBalance.toLocaleString('ru-RU')} {CURRENCY_SYM[acc.currency]}
              </span>
              {acc.cardCount > 0 && (
                <span className="account-card__cards">
                  <CreditCard size={13} /> {acc.cardCount}
                </span>
              )}
            </div>
            <div className="account-card__actions">
              <button className="account-card__btn" onClick={(e) => { e.stopPropagation(); navigate('/transfer'); }}>
                Перевести
              </button>
              <button className="account-card__btn" onClick={(e) => { e.stopPropagation(); navigate(`/accounts/${acc.id}`); }}>
                Детали
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Последние операции */}
      <div className="section-title">Последние операции</div>
      <div className="card card--flush">
        {transactions.slice(0, 5).map((tx) => {
          const signed = signedAmount(tx);
          const isIncome = signed > 0;
          return (
            <div key={tx.id} className={`tx-item tx-item--${isIncome ? 'income' : 'expense'}`}>
              <div className="tx-item__left">
                <div className="tx-item__icon">{TYPE_ICON[tx.type] || <Receipt size={16} />}</div>
                <div>
                  <div className="tx-item__desc">{tx.description}</div>
                  <div className="tx-item__meta">
                    <span className="tx-item__date">{fmtDate(tx.createdAt)}</span>
                    {tx.merchant && <span className="tx-item__ref">{tx.merchant.name}</span>}
                  </div>
                </div>
              </div>
              <div className="tx-item__right">
                <div className="tx-item__amount">
                  {isIncome ? '+' : ''}{signed.toLocaleString('ru-RU')} {CURRENCY_SYM[tx.currency]}
                </div>
                {tx.balanceAfter != null && (
                  <div className="tx-item__balance">
                    Баланс: {tx.balanceAfter.toLocaleString('ru-RU')} {CURRENCY_SYM[tx.currency]}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </Layout>
  );
}
