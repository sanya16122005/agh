import { useState, useEffect } from 'react';
import Layout from '../../components/layout/Layout';
import { getClients, createDeposit, createWithdraw } from '../../api/cashier';
import { getAccounts } from '../../api/accounts';
import { createTransfer } from '../../api/transactions';
import Modal from '../../components/ui/Modal';
import { ArrowUpCircle, ArrowDownCircle, RefreshCw } from 'lucide-react';

export default function OperationsPage() {
  const [clients, setClients] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [activeOp, setActiveOp] = useState(null);
  const [success, setSuccess] = useState('');
  const [opForm, setOpForm] = useState({ clientId: '', accountId: '', amount: '', description: '', toAccountNumber: '' });

  useEffect(() => {
    Promise.all([
      getClients().then(r => r.data.data || r.data || []),
      getAccounts().then(r => r.data.data || r.data || []),
    ]).then(([cl, acc]) => {
      setClients(Array.isArray(cl) ? cl : []);
      setAccounts(Array.isArray(acc) ? acc : []);
    }).catch(() => {});
  }, []);

  const handleComplete = (type) => {
    const labels = { deposit: 'Внесение', withdraw: 'Выдача', transfer: 'Перевод' };
    const accId = opForm.accountId || accounts[0]?.id;
    const amt = Number(opForm.amount);
    let promise;
    if (type === 'deposit') {
      promise = createDeposit({ accountId: accId, amount: amt, currency: 'RUB', description: opForm.description });
    } else if (type === 'withdraw') {
      promise = createWithdraw({ accountId: accId, amount: amt, currency: 'RUB', description: opForm.description });
    } else {
      promise = createTransfer({ fromAccountId: accId, toAccountNumber: opForm.toAccountNumber, amount: amt, currency: 'RUB', description: opForm.description });
    }
    promise.then(() => {
      setActiveOp(null);
      setSuccess(`${labels[type]} успешно проведена!`);
      setOpForm({ clientId: '', accountId: '', amount: '', description: '', toAccountNumber: '' });
      setTimeout(() => setSuccess(''), 3000);
    }).catch((err) => {
      setSuccess(`Ошибка: ${err.response?.data?.message || 'Произошла ошибка'}`);
      setTimeout(() => setSuccess(''), 3000);
    });
  };

  return (
    <Layout title="Операции">
      <div className="page__header">
        <div>
          <div className="page__title" style={{ fontFamily: "'Space Grotesk', 'Inter', sans-serif", fontSize: 22, fontWeight: 700 }}>Кассовые операции</div>
          <div className="page__subtitle">Внесение, выдача и переводы средств</div>
        </div>
      </div>

      {success && (
        <div style={{ background: 'rgba(249,115,22,0.08)', color: '#f97316', borderRadius: 8, padding: '14px 20px', fontSize: 14, marginBottom: 20, borderLeft: '3px solid #f97316', fontWeight: 600 }}>
          ✓ {success}
        </div>
      )}

      {/* Кнопки операций */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, marginBottom: 32 }}>
        <div className="card card--hover" style={{ textAlign: 'center', cursor: 'pointer', padding: 32 }} onClick={() => setActiveOp('deposit')}>
          <ArrowUpCircle size={40} color="#f97316" style={{ marginBottom: 12 }} />
          <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 4 }}>Внесение</div>
          <div style={{ fontSize: 13, color: '#6e6e73' }}>Приём наличных на счёт клиента</div>
        </div>
        <div className="card card--hover" style={{ textAlign: 'center', cursor: 'pointer', padding: 32 }} onClick={() => setActiveOp('withdraw')}>
          <ArrowDownCircle size={40} color="#ef4444" style={{ marginBottom: 12 }} />
          <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 4 }}>Выдача</div>
          <div style={{ fontSize: 13, color: '#6e6e73' }}>Выдача наличных со счёта клиента</div>
        </div>
        <div className="card card--hover" style={{ textAlign: 'center', cursor: 'pointer', padding: 32 }} onClick={() => setActiveOp('transfer')}>
          <RefreshCw size={40} color="#b8860b" style={{ marginBottom: 12 }} />
          <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 4 }}>Перевод</div>
          <div style={{ fontSize: 13, color: '#6e6e73' }}>Перевод между счетами клиентов</div>
        </div>
      </div>

      {/* Недавние операции */}
      <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 14 }}>Операции за сегодня</div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {['Время', 'Тип', 'Клиент', 'Счёт', 'Сумма', 'Статус'].map(h => <th key={h}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {[
              { time: '11:03', type: 'Внесение', client: 'Иван Петров', account: '101-0001234567', amount: '+20 000 ₽', status: 'success' },
              { time: '10:45', type: 'Выдача', client: 'Анна Иванова', account: '101-0003456789', amount: '-5 000 €', status: 'success' },
              { time: '09:30', type: 'Перевод', client: 'Сергей Петров', account: '102-0002345678', amount: '1 200 $', status: 'success' },
            ].map((op, i) => (
              <tr key={i}>
                <td>{op.time}</td>
                <td>
                  <span className={`badge badge--${op.type === 'Внесение' ? 'success' : op.type === 'Выдача' ? 'danger' : 'warning'}`}>{op.type}</span>
                </td>
                <td style={{ fontWeight: 600 }}>{op.client}</td>
                <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{op.account}</td>
                <td style={{ fontWeight: 700, color: op.amount.startsWith('+') ? '#f97316' : op.amount.startsWith('-') ? '#ef4444' : '#0a0a14' }}>{op.amount}</td>
                <td><span className="badge badge--success">Выполнено</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Модалка — Внесение */}
      {activeOp === 'deposit' && (
        <Modal title="Внесение средств" onClose={() => setActiveOp(null)}
          footer={
            <>
              <button className="btn btn--ghost" onClick={() => setActiveOp(null)}>Отмена</button>
              <button className="btn btn--primary" onClick={() => handleComplete('deposit')}>Внести</button>
            </>
          }
        >
          <div className="form-group">
            <label>Клиент</label>
            <select value={opForm.clientId} onChange={(e) => setOpForm({ ...opForm, clientId: e.target.value })}>
              {clients.map(c => <option key={c.id} value={c.id}>{c.fullName}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Счёт зачисления</label>
            <select value={opForm.accountId} onChange={(e) => setOpForm({ ...opForm, accountId: e.target.value })}>
              {accounts.map(a => <option key={a.id} value={a.id}>{a.accountNumber} ({a.currency})</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Сумма</label>
            <input type="number" min="0" placeholder="0.00" value={opForm.amount} onChange={(e) => setOpForm({ ...opForm, amount: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Комментарий</label>
            <input placeholder="Основание операции" value={opForm.description} onChange={(e) => setOpForm({ ...opForm, description: e.target.value })} />
          </div>
        </Modal>
      )}

      {/* Модалка — Выдача */}
      {activeOp === 'withdraw' && (
        <Modal title="Выдача средств" onClose={() => setActiveOp(null)}
          footer={
            <>
              <button className="btn btn--ghost" onClick={() => setActiveOp(null)}>Отмена</button>
              <button className="btn btn--warning" onClick={() => handleComplete('withdraw')}>Выдать</button>
            </>
          }
        >
          <div className="form-group">
            <label>Клиент</label>
            <select value={opForm.clientId} onChange={(e) => setOpForm({ ...opForm, clientId: e.target.value })}>
              {clients.map(c => <option key={c.id} value={c.id}>{c.fullName}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Счёт списания</label>
            <select value={opForm.accountId} onChange={(e) => setOpForm({ ...opForm, accountId: e.target.value })}>
              {accounts.map(a => <option key={a.id} value={a.id}>{a.accountNumber} — {(a.balance || 0).toLocaleString('ru-RU')} {a.currency}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Сумма</label>
            <input type="number" min="0" placeholder="0.00" value={opForm.amount} onChange={(e) => setOpForm({ ...opForm, amount: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Комментарий</label>
            <input placeholder="Основание операции" value={opForm.description} onChange={(e) => setOpForm({ ...opForm, description: e.target.value })} />
          </div>
        </Modal>
      )}

      {/* Модалка — Перевод */}
      {activeOp === 'transfer' && (
        <Modal title="Перевод между счетами" onClose={() => setActiveOp(null)}
          footer={
            <>
              <button className="btn btn--ghost" onClick={() => setActiveOp(null)}>Отмена</button>
              <button className="btn btn--primary" onClick={() => handleComplete('transfer')}>Перевести</button>
            </>
          }
        >
          <div className="form-group">
            <label>Счёт отправителя</label>
            <select value={opForm.accountId} onChange={(e) => setOpForm({ ...opForm, accountId: e.target.value })}>
              {accounts.map(a => <option key={a.id} value={a.id}>{a.accountNumber} — {(a.balance || 0).toLocaleString('ru-RU')} {a.currency}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Счёт получателя</label>
            <input placeholder="Номер счёта получателя" value={opForm.toAccountNumber} onChange={(e) => setOpForm({ ...opForm, toAccountNumber: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Сумма</label>
            <input type="number" min="0" placeholder="0.00" value={opForm.amount} onChange={(e) => setOpForm({ ...opForm, amount: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Назначение</label>
            <input placeholder="Назначение перевода" value={opForm.description} onChange={(e) => setOpForm({ ...opForm, description: e.target.value })} />
          </div>
        </Modal>
      )}
    </Layout>
  );
}
