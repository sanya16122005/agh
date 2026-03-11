import { useState, useEffect } from 'react';
import Layout from '../../components/layout/Layout';
import { getAccounts } from '../../api/accounts';
import { createTransfer, getTransactions } from '../../api/transactions';
import { ArrowLeftRight, CheckCircle, Info, Clock } from 'lucide-react';

const CURRENCY_SYM = { RUB: '₽', USD: '$', EUR: '€' };
const ACC_LABEL    = { Checking: 'Расчётный', Savings: 'Сберегательный' };

function fmtDate(iso) {
  return new Date(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
}

export default function TransferPage() {
  const [accounts, setAccounts] = useState([]);
  const [recentTransfers, setRecentTransfers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    fromAccountId: '',
    toAccountNumber: '',
    amount: '',
    description: '',
  });
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      getAccounts().then(r => r.data.data || r.data || []),
      getTransactions({ type: 'Transfer' }).then(r => r.data.data || r.data || []).catch(() => []),
    ]).then(([acc, tx]) => {
      const accs = Array.isArray(acc) ? acc : [];
      setAccounts(accs);
      if (accs.length > 0 && !form.fromAccountId) {
        setForm(prev => ({ ...prev, fromAccountId: accs[0].id }));
      }
      setRecentTransfers(Array.isArray(tx) ? tx.slice(0, 3) : []);
    }).catch(() => {}).finally(() => setLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (field) => (e) => {
    setForm({ ...form, [field]: e.target.value });
    setError('');
    setSuccess(false);
  };

  const selectedFrom = accounts.find((a) => a.id === form.fromAccountId);
  const sym = CURRENCY_SYM[selectedFrom?.currency] || '₽';

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.toAccountNumber) { setError('Укажите номер счёта получателя'); return; }
    const amt = Number(form.amount);
    if (!amt || amt <= 0) { setError('Укажите корректную сумму'); return; }
    if (selectedFrom && amt > selectedFrom.availableBalance) { setError('Недостаточно средств'); return; }

    createTransfer({
      fromAccountId: form.fromAccountId,
      toAccountNumber: form.toAccountNumber,
      amount: amt,
      currency: selectedFrom?.currency || 'RUB',
      description: form.description,
    }).then(() => {
      setSuccess(true);
      setForm({ ...form, toAccountNumber: '', amount: '', description: '' });
    }).catch((err) => {
      setError(err.response?.data?.message || 'Ошибка перевода');
    });
  };

  if (loading) return <Layout title="Переводы"><div className="card" style={{textAlign:'center',padding:40}}>Загрузка...</div></Layout>;

  return (
    <Layout title="Переводы">
      <div className="page__header">
        <div>
          <div className="page__title">Переводы</div>
          <div className="page__subtitle">Мгновенные переводы между счетами</div>
        </div>
      </div>

      <div className="transfer-grid">
        {/* Форма */}
        <div className="card card--accent">
          <div className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
            <ArrowLeftRight size={18} /> Новый перевод
          </div>

          {error && <div className="alert alert--danger">{error}</div>}
          {success && (
            <div className="alert alert--success">
              <CheckCircle size={16} /> Перевод успешно выполнен!
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Счёт списания</label>
              <select value={form.fromAccountId} onChange={handleChange('fromAccountId')}>
                {accounts.filter((a) => a.status === 'Active').map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.accountNumber} — {a.balance.toLocaleString('ru-RU')} {CURRENCY_SYM[a.currency]}
                    {' '}({ACC_LABEL[a.accountType]})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Счёт / номер карты получателя</label>
              <input
                placeholder="Введите номер счёта"
                value={form.toAccountNumber}
                onChange={handleChange('toAccountNumber')}
              />
            </div>

            <div className="form-group">
              <label>Сумма ({sym})</label>
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                value={form.amount}
                onChange={handleChange('amount')}
              />
              {selectedFrom && (
                <div className="form-group__hint">
                  Доступно: {selectedFrom.availableBalance.toLocaleString('ru-RU')} {sym}
                </div>
              )}
            </div>

            <div className="form-group">
              <label>Назначение платежа (необязательно)</label>
              <input
                placeholder="Например: Возврат долга"
                value={form.description}
                onChange={handleChange('description')}
              />
            </div>

            <button type="submit" className="btn btn--primary btn--full btn--lg" style={{ marginTop: 8 }}>
              Перевести
            </button>
          </form>
        </div>

        {/* Правая панель */}
        <div className="transfer-info">
          <div className="card">
            <div className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 14 }}>
              <Info size={16} /> Информация
            </div>
            <ul className="info-list">
              <li>Переводы внутри банка — мгновенные и бесплатные</li>
              <li>Переводы в другие банки — комиссия 1%</li>
              <li>Максимальная сумма одного перевода — 500 000 ₽</li>
              <li>Суточный лимит — 1 000 000 ₽</li>
            </ul>
          </div>

          <div className="card">
            <div className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 14 }}>
              <Clock size={16} /> Последние переводы
            </div>
            {recentTransfers.length === 0 ? (
              <div className="empty-state">Переводов пока нет</div>
            ) : (
              recentTransfers.map((tx) => (
                <div key={tx.id} className="recent-transfer">
                  <div>
                    <div className="recent-transfer__desc">{tx.description}</div>
                    <div className="recent-transfer__meta">
                      {tx.toAccount?.accountNumber} · {fmtDate(tx.createdAt)}
                    </div>
                  </div>
                  <div className="recent-transfer__amount">
                    {tx.amount.toLocaleString('ru-RU')} {CURRENCY_SYM[tx.currency]}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
