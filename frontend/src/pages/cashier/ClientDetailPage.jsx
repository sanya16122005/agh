import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Layout from '../../components/layout/Layout';
import { getClient, createDeposit, createWithdraw } from '../../api/cashier';
import { ArrowLeft } from 'lucide-react';
import Modal from '../../components/ui/Modal';

const TYPE_ICONS = { Transfer: '↔️', Deposit: '⬆️', Withdrawal: '⬇️', Payment: '🛒' };

export default function ClientDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [client, setClient] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDeposit, setShowDeposit] = useState(false);
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [depForm, setDepForm] = useState({ accountId: '', amount: '', description: '' });
  const [wdForm, setWdForm] = useState({ accountId: '', amount: '', description: '' });

  useEffect(() => {
    getClient(id).then(r => {
      const data = r.data;
      setClient(data);
      setAccounts(data.accounts || []);
      // Transactions may need separate fetch but the client detail API may include them
      setTransactions([]);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  const handleDeposit = () => {
    createDeposit({ accountId: depForm.accountId || accounts[0]?.id, amount: Number(depForm.amount), currency: 'RUB', description: depForm.description })
      .then(() => { setShowDeposit(false); window.location.reload(); })
      .catch(() => {});
  };

  const handleWithdraw = () => {
    createWithdraw({ accountId: wdForm.accountId || accounts[0]?.id, amount: Number(wdForm.amount), currency: 'RUB', description: wdForm.description })
      .then(() => { setShowWithdraw(false); window.location.reload(); })
      .catch(() => {});
  };

  if (loading) return <Layout title="Загрузка..."><div className="card" style={{textAlign:'center',padding:40}}>Загрузка...</div></Layout>;

  if (!client) {
    return (
      <Layout title="Клиент не найден">
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <p>Клиент с ID «{id}» не найден.</p>
          <button className="btn btn--primary" style={{ marginTop: 16 }} onClick={() => navigate('/cashier/clients')}>
            К списку клиентов
          </button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title={client.fullName}>
      <button className="btn btn--ghost btn--sm" style={{ marginBottom: 20 }} onClick={() => navigate('/cashier/clients')}>
        <ArrowLeft size={14} /> Назад к клиентам
      </button>

      {/* Карточка клиента */}
      <div className="profile-card" style={{ maxWidth: '100%', marginBottom: 24 }}>
        <div className="profile-card__header">
          <div className="profile-card__avatar">{client.fullName.charAt(0)}</div>
          <div>
            <div className="profile-card__name">{client.fullName}</div>
            <div className="profile-card__meta">
              {client.clientType === 'Individual' ? 'Физическое лицо' : 'Юридическое лицо'} ·{' '}
              <span className={`badge badge--${client.status === 'Active' ? 'success' : 'danger'}`}>
                {client.status === 'Active' ? 'Активен' : 'Заблокирован'}
              </span>
              {client.isDebtor && <span className="badge badge--danger" style={{ marginLeft: 6 }}>Должник</span>}
            </div>
          </div>
        </div>
        {[
          ['Телефон', client.phoneNumber],
          ['Email', client.email],
          ['ID', client.id],
        ].map(([label, value]) => (
          <div key={label} className="profile-card__row">
            <span className="profile-card__key">{label}</span>
            <span className="profile-card__val">{value}</span>
          </div>
        ))}
      </div>

      {/* Действия */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 24 }}>
        <button className="btn btn--primary" onClick={() => setShowDeposit(true)}>⬆️ Внести средства</button>
        <button className="btn btn--warning" onClick={() => setShowWithdraw(true)}>⬇️ Выдать средства</button>
        <button className="btn btn--ghost">📄 Открыть счёт</button>
        {client.status === 'Active'
          ? <button className="btn btn--danger">🔒 Заблокировать</button>
          : <button className="btn btn--success">🔓 Разблокировать</button>}
      </div>

      {/* Счета клиента */}
      <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 12 }}>Счета клиента</div>
      <div className="account-cards" style={{ marginBottom: 28 }}>
        {accounts.map((acc) => (
          <div key={acc.id} className={`account-card${acc.accountType === 'Savings' ? ' account-card--savings' : acc.subType === 'Credit' ? ' account-card--credit' : ''}`}>
            <div className="account-card__type">{acc.accountType} · {acc.subType || 'Savings'}</div>
            <div className="account-card__number">{acc.accountNumber}</div>
            <div className="account-card__balance">{acc.balance.toLocaleString('ru-RU')}<span>{acc.currency}</span></div>
            <div className="account-card__label">Доступно: {acc.availableBalance?.toLocaleString('ru-RU')} {acc.currency}</div>
          </div>
        ))}
      </div>

      {/* Транзакции клиента */}
      <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 12 }}>Последние операции</div>
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {transactions.slice(0, 5).map((tx) => (
          <div key={tx.id} className={`tx-item tx-item--${tx.amount > 0 ? 'income' : 'expense'}`}>
            <div className="tx-item__left">
              <div className="tx-item__icon">{TYPE_ICONS[tx.type] || '💱'}</div>
              <div>
                <div className="tx-item__desc">{tx.description}</div>
                <div className="tx-item__meta">
                  <span className="tx-item__date">{tx.createdAt}</span>
                  <span className="tx-item__ref">{tx.reference}</span>
                </div>
              </div>
            </div>
            <div className="tx-item__right">
              <div className="tx-item__amount">
                {tx.amount > 0 ? '+' : ''}{tx.amount.toLocaleString('ru-RU')} {tx.currency}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Модалка внесения */}
      {showDeposit && (
        <Modal title="Внесение средств" onClose={() => setShowDeposit(false)}
          footer={
            <>
              <button className="btn btn--ghost" onClick={() => setShowDeposit(false)}>Отмена</button>
              <button className="btn btn--primary" onClick={handleDeposit}>Внести</button>
            </>
          }
        >
          <div className="form-group">
            <label>Счёт зачисления</label>
            <select value={depForm.accountId} onChange={(e) => setDepForm({ ...depForm, accountId: e.target.value })}>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>{a.accountNumber} ({a.currency})</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Сумма</label>
            <input type="number" min="0" placeholder="0.00" value={depForm.amount} onChange={(e) => setDepForm({ ...depForm, amount: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Комментарий</label>
            <input placeholder="Основание операции" value={depForm.description} onChange={(e) => setDepForm({ ...depForm, description: e.target.value })} />
          </div>
        </Modal>
      )}

      {/* Модалка выдачи */}
      {showWithdraw && (
        <Modal title="Выдача средств" onClose={() => setShowWithdraw(false)}
          footer={
            <>
              <button className="btn btn--ghost" onClick={() => setShowWithdraw(false)}>Отмена</button>
              <button className="btn btn--warning" onClick={handleWithdraw}>Выдать</button>
            </>
          }
        >
          <div className="form-group">
            <label>Счёт списания</label>
            <select value={wdForm.accountId} onChange={(e) => setWdForm({ ...wdForm, accountId: e.target.value })}>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>{a.accountNumber} — {(a.balance || 0).toLocaleString('ru-RU')} {a.currency}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Сумма</label>
            <input type="number" min="0" placeholder="0.00" value={wdForm.amount} onChange={(e) => setWdForm({ ...wdForm, amount: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Комментарий</label>
            <input placeholder="Основание операции" value={wdForm.description} onChange={(e) => setWdForm({ ...wdForm, description: e.target.value })} />
          </div>
        </Modal>
      )}
    </Layout>
  );
}
