import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import { getAccounts, createAccount } from '../../api/accounts';
import { Plus, CreditCard, Wallet, PiggyBank } from 'lucide-react';
import Modal from '../../components/ui/Modal';

const STATUS_MAP  = { Active: 'success', Frozen: 'warning', Closed: 'danger' };
const STATUS_TEXT = { Active: 'Активен', Frozen: 'Заморожен', Closed: 'Закрыт' };
const ACC_LABEL   = { Checking: 'Расчётный', Savings: 'Сберегательный' };
const SUB_LABEL   = { Debit: 'Дебетовый', Credit: 'Кредитный' };
const CURRENCY_SYM = { RUB: '₽', USD: '$', EUR: '€' };

const FILTERS = [
  { key: 'all',      label: 'Все',              icon: <Wallet size={14} /> },
  { key: 'Checking', label: 'Расчётные',        icon: <CreditCard size={14} /> },
  { key: 'Savings',  label: 'Сберегательные',   icon: <PiggyBank size={14} /> },
];

export default function AccountsPage() {
  const navigate = useNavigate();
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);
  const [filter, setFilter] = useState('all');
  const [newForm, setNewForm] = useState({ accountType: 'Checking', subType: 'Debit', currency: 'RUB', purpose: '' });

  useEffect(() => {
    getAccounts().then(r => setAccounts(r.data.data || r.data || []))
      .catch(() => {}).finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'all'
    ? accounts
    : accounts.filter((a) => a.accountType === filter);

  const totalRUB = accounts
    .filter((a) => a.currency === 'RUB' && a.status === 'Active')
    .reduce((s, a) => s + (a.balance || 0), 0);

  const handleCreate = () => {
    createAccount(newForm).then(r => {
      setAccounts(prev => [...prev, r.data]);
      setShowNew(false);
    }).catch(() => {});
  };

  if (loading) return <Layout title="Мои счета"><div className="card" style={{textAlign:'center',padding:40}}>Загрузка...</div></Layout>;

  return (
    <Layout title="Мои счета">
      {/* Шапка */}
      <div className="page__header">
        <div>
          <div className="page__title">Счета</div>
          <div className="page__subtitle">Управление вашими банковскими счетами</div>
        </div>
        <button className="btn btn--primary" onClick={() => setShowNew(true)}>
          <Plus size={15} /> Открыть счёт
        </button>
      </div>

      {/* Сводка */}
      <div className="stats-grid stats-grid--3">
        <div className="stat-card card">
          <div className="stat-card__body">
            <div className="stat-card__label">Общий баланс (RUB)</div>
            <div className="stat-card__value">{totalRUB.toLocaleString('ru-RU')} ₽</div>
          </div>
          <div className="stat-card__icon"><Wallet size={20} /></div>
        </div>
        <div className="stat-card card">
          <div className="stat-card__body">
            <div className="stat-card__label">Всего счетов</div>
            <div className="stat-card__value">{accounts.length}</div>
          </div>
          <div className="stat-card__icon"><CreditCard size={20} /></div>
        </div>
        <div className="stat-card card">
          <div className="stat-card__body">
            <div className="stat-card__label">Активных</div>
            <div className="stat-card__value">{accounts.filter((a) => a.status === 'Active').length}</div>
          </div>
          <div className="stat-card__icon"><PiggyBank size={20} /></div>
        </div>
      </div>

      {/* Фильтры */}
      <div className="filter-bar">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            className={`btn ${filter === f.key ? 'btn--primary' : 'btn--ghost'} btn--sm`}
            onClick={() => setFilter(f.key)}
          >
            {f.icon} {f.label}
          </button>
        ))}
      </div>

      {/* Карточки */}
      <div className="account-cards">
        {filtered.map((acc) => (
          <div
            key={acc.id}
            className={`account-card${acc.accountType === 'Savings' ? ' account-card--savings' : acc.subType === 'Credit' ? ' account-card--credit' : ''}`}
            onClick={() => navigate(`/accounts/${acc.id}`)}
          >
            <div className="account-card__type">
              {ACC_LABEL[acc.accountType] || acc.accountType}
              {acc.subType ? ` · ${SUB_LABEL[acc.subType]}` : ''}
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
            <div className="account-card__footer">
              <span className={`badge badge--${STATUS_MAP[acc.status]}`}>
                {STATUS_TEXT[acc.status]}
              </span>
              {acc.interestRate > 0 && (
                <span className="account-card__rate">{acc.interestRate}% годовых</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Модалка «Открыть счёт» */}
      {showNew && (
        <Modal title="Открытие нового счёта" onClose={() => setShowNew(false)}
          footer={
            <>
              <button className="btn btn--ghost" onClick={() => setShowNew(false)}>Отмена</button>
              <button className="btn btn--primary" onClick={handleCreate}>Открыть</button>
            </>
          }
        >
          <div className="form-group">
            <label>Тип счёта</label>
            <select value={newForm.accountType} onChange={(e) => setNewForm({ ...newForm, accountType: e.target.value })}>
              <option value="Checking">Расчётный (Checking)</option>
              <option value="Savings">Сберегательный (Savings)</option>
            </select>
          </div>
          <div className="form-group">
            <label>Подтип</label>
            <select value={newForm.subType} onChange={(e) => setNewForm({ ...newForm, subType: e.target.value })}>
              <option value="Debit">Дебетовый</option>
              <option value="Credit">Кредитный</option>
            </select>
          </div>
          <div className="form-group">
            <label>Валюта</label>
            <select value={newForm.currency} onChange={(e) => setNewForm({ ...newForm, currency: e.target.value })}>
              <option value="RUB">RUB — Рубль</option>
              <option value="USD">USD — Доллар</option>
              <option value="EUR">EUR — Евро</option>
            </select>
          </div>
          <div className="form-group">
            <label>Назначение (необязательно)</label>
            <input placeholder="Например: На отпуск" value={newForm.purpose} onChange={(e) => setNewForm({ ...newForm, purpose: e.target.value })} />
          </div>
        </Modal>
      )}
    </Layout>
  );
}
