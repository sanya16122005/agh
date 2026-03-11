import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Layout from '../../components/layout/Layout';
import { getAccount } from '../../api/accounts';
import { getTransactions } from '../../api/transactions';
import {
  ArrowLeft, CreditCard, ArrowRightLeft,
  ArrowDownLeft, ArrowUpRight, ShoppingBag, Receipt, Copy, Check,
} from 'lucide-react';

const TYPE_ICON = {
  Transfer:   <ArrowRightLeft size={16} />,
  Deposit:    <ArrowDownLeft  size={16} />,
  Withdrawal: <ArrowUpRight   size={16} />,
  Payment:    <ShoppingBag    size={16} />,
};
const STATUS_TEXT = { Active: 'Активен', Frozen: 'Заморожен', Closed: 'Закрыт' };
const STATUS_MAP  = { Active: 'success', Frozen: 'warning', Closed: 'danger' };
const ACC_LABEL   = { Checking: 'Расчётный', Savings: 'Сберегательный' };
const SUB_LABEL   = { Debit: 'Дебетовый', Credit: 'Кредитный' };
const CURRENCY_SYM = { RUB: '₽', USD: '$', EUR: '€' };

function fmtDate(iso) {
  return new Date(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' });
}
function fmtDateTime(iso) {
  return new Date(iso).toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

function signedAmount(tx) {
  if (tx.type === 'Deposit') return tx.amount;
  if (tx.type === 'Withdrawal' || tx.type === 'Payment') return -tx.amount;
  if (tx.fromAccountId) return -tx.amount;
  return tx.amount;
}

export default function AccountDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [account, setAccount] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(null);

  useEffect(() => {
    Promise.all([
      getAccount(id).then(r => r.data).catch(() => null),
      getTransactions({ accountId: id }).then(r => r.data.data || r.data || []).catch(() => []),
    ]).then(([acc, tx]) => {
      setAccount(acc);
      setTransactions(Array.isArray(tx) ? tx : []);
    }).finally(() => setLoading(false));
  }, [id]);

  const copyToClipboard = (text, field) => {
    navigator.clipboard.writeText(text);
    setCopied(field);
    setTimeout(() => setCopied(null), 1500);
  };

  if (loading) {
    return (
      <Layout title="Загрузка...">
        <div className="card" style={{textAlign:'center',padding:40}}>Загрузка...</div>
      </Layout>
    );
  }

  if (!account) {
    return (
      <Layout title="Счёт не найден">
        <div className="card empty-state">
          <p>Счёт с ID «{id}» не найден.</p>
          <button className="btn btn--primary" onClick={() => navigate('/accounts')}>
            К списку счетов
          </button>
        </div>
      </Layout>
    );
  }

  const sym = CURRENCY_SYM[account.currency] || account.currency;
  const infoRows = [
    ['Статус', <span className={`badge badge--${STATUS_MAP[account.status]}`}>{STATUS_TEXT[account.status]}</span>],
    ['IBAN', (
      <span className="copyable" onClick={() => copyToClipboard(account.iban, 'iban')}>
        {account.iban} {copied === 'iban' ? <Check size={13} /> : <Copy size={13} />}
      </span>
    )],
    ['BIC', account.bic],
    ['Дата открытия', fmtDate(account.openedAt)],
    ['Последняя операция', account.lastTransactionAt ? fmtDateTime(account.lastTransactionAt) : '—'],
    ['Назначение', account.purpose || '—'],
    account.holdAmount > 0 && ['Холд', `${account.holdAmount.toLocaleString('ru-RU')} ${sym}`],
    account.interestRate > 0 && ['Процентная ставка', `${account.interestRate}% годовых`],
    ['Привязанных карт', (
      <span className="account-card__cards">
        <CreditCard size={13} /> {account.cardCount}
      </span>
    )],
  ].filter(Boolean);

  return (
    <Layout title={`Счёт ${account.accountNumber}`}>
      <button className="btn btn--ghost btn--sm" style={{ marginBottom: 20 }} onClick={() => navigate('/accounts')}>
        <ArrowLeft size={14} /> Назад к счетам
      </button>

      {/* Карточка счёта */}
      <div className={`account-card${account.accountType === 'Savings' ? ' account-card--savings' : account.subType === 'Credit' ? ' account-card--credit' : ''}`}
        style={{ maxWidth: 420, cursor: 'default', marginBottom: 28 }}
      >
        <div className="account-card__type">
          {ACC_LABEL[account.accountType] || account.accountType}
          {account.subType ? ` · ${SUB_LABEL[account.subType]}` : ''}
        </div>
        <div className="account-card__number">{account.accountNumber}</div>
        <div className="account-card__balance">
          {account.balance.toLocaleString('ru-RU')}<span>{sym}</span>
        </div>
        <div className="account-card__label">
          Доступно: {account.availableBalance.toLocaleString('ru-RU')} {sym}
        </div>
      </div>

      {/* Детали */}
      <div className="card" style={{ maxWidth: 420, marginBottom: 28 }}>
        <div className="section-title" style={{ marginBottom: 16 }}>Информация о счёте</div>
        {infoRows.map(([label, value]) => (
          <div key={label} className="profile-card__row">
            <span className="profile-card__key">{label}</span>
            <span className="profile-card__val">{value}</span>
          </div>
        ))}
      </div>

      {/* Транзакции */}
      <div className="section-title">История операций</div>
      {transactions.length === 0 ? (
        <div className="card empty-state">Операций по этому счёту пока нет</div>
      ) : (
        <div className="card card--flush">
          {transactions.map((tx) => {
            const signed = signedAmount(tx);
            const isIncome = signed > 0;
            return (
              <div key={tx.id} className={`tx-item tx-item--${isIncome ? 'income' : 'expense'}`}>
                <div className="tx-item__left">
                  <div className="tx-item__icon">{TYPE_ICON[tx.type] || <Receipt size={16} />}</div>
                  <div>
                    <div className="tx-item__desc">{tx.description}</div>
                    <div className="tx-item__meta">
                      <span className="tx-item__date">{fmtDateTime(tx.createdAt)}</span>
                      {tx.merchant && <span className="tx-item__ref">{tx.merchant.name}</span>}
                      {tx.location && <span className="tx-item__ref">{tx.location}</span>}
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
          })}
        </div>
      )}
    </Layout>
  );
}
