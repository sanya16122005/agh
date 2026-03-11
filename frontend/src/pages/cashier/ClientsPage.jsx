import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import { getClients, createClient } from '../../api/cashier';
import { Search, Plus } from 'lucide-react';
import Modal from '../../components/ui/Modal';

export default function ClientsPage() {
  const navigate = useNavigate();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [showNew, setShowNew] = useState(false);
  const [newForm, setNewForm] = useState({ clientType: 'Individual', firstName: '', lastName: '', phoneNumber: '', email: '' });

  useEffect(() => {
    getClients().then(r => setClients(r.data.data || r.data || []))
      .catch(() => {}).finally(() => setLoading(false));
  }, []);

  const filtered = clients.filter((c) => {
    const matchSearch = (c.fullName || '').toLowerCase().includes(search.toLowerCase()) ||
                        (c.phoneNumber || '').includes(search) ||
                        (c.email || '').toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === 'all' || c.clientType === typeFilter;
    return matchSearch && matchType;
  });

  const handleCreate = () => {
    const data = newForm.clientType === 'Individual'
      ? { clientType: 'Individual', firstName: newForm.firstName, lastName: newForm.lastName, phoneNumber: newForm.phoneNumber, email: newForm.email }
      : { clientType: 'Legal', companyName: newForm.firstName, phoneNumber: newForm.phoneNumber, email: newForm.email };
    createClient(data).then(r => {
      setClients(prev => [...prev, r.data]);
      setShowNew(false);
    }).catch(() => {});
  };

  if (loading) return <Layout title="Клиенты"><div className="card" style={{textAlign:'center',padding:40}}>Загрузка...</div></Layout>;

  return (
    <Layout title="Клиенты">
      <div className="page__header">
        <div>
          <div className="page__title" style={{ fontFamily: "'Space Grotesk', 'Inter', sans-serif", fontSize: 22, fontWeight: 700 }}>Клиенты</div>
          <div className="page__subtitle">Управление клиентской базой</div>
        </div>
        <button className="btn btn--primary" onClick={() => setShowNew(true)}>
          <Plus size={15} /> Новый клиент
        </button>
      </div>

      {/* Статистика */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        <div className="stat-card card">
          <div className="stat-card__body">
            <div className="stat-card__label">Всего клиентов</div>
            <div className="stat-card__value">{clients.length}</div>
          </div>
          <div className="stat-card__icon">👥</div>
        </div>
        <div className="stat-card card">
          <div className="stat-card__body">
            <div className="stat-card__label">Физические лица</div>
            <div className="stat-card__value">{clients.filter(c => c.clientType === 'Individual').length}</div>
          </div>
          <div className="stat-card__icon">👤</div>
        </div>
        <div className="stat-card card">
          <div className="stat-card__body">
            <div className="stat-card__label">Юридические лица</div>
            <div className="stat-card__value">{clients.filter(c => c.clientType === 'Legal').length}</div>
          </div>
          <div className="stat-card__icon">🏢</div>
        </div>
        <div className="stat-card card">
          <div className="stat-card__body">
            <div className="stat-card__label">Должники</div>
            <div className="stat-card__value" style={{ color: '#ef4444' }}>{clients.filter(c => c.isDebtor).length}</div>
          </div>
          <div className="stat-card__icon">⚠️</div>
        </div>
      </div>

      {/* Фильтры */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16, alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
          <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#aaa' }} />
          <input
            style={{ width: '100%', padding: '9px 14px 9px 36px', border: '1.5px solid #e2e2e2', borderRadius: 4, fontSize: 14, fontFamily: 'inherit' }}
            placeholder="Поиск по имени, телефону, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {[
          { key: 'all', label: 'Все' },
          { key: 'Individual', label: 'Физ. лица' },
          { key: 'Legal', label: 'Юр. лица' },
        ].map((f) => (
          <button key={f.key} className={`btn ${typeFilter === f.key ? 'btn--primary' : 'btn--ghost'} btn--sm`} onClick={() => setTypeFilter(f.key)}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Таблица */}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {['Клиент', 'Тип', 'Телефон', 'Email', 'Статус', 'Должник', 'Действия'].map(h => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr key={c.id}>
                <td style={{ fontWeight: 600 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'rgba(249,115,22,0.08)', color: '#f97316', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 12, flexShrink: 0 }}>
                      {c.fullName.charAt(0)}
                    </div>
                    {c.fullName}
                  </div>
                </td>
                <td>{c.clientType === 'Individual' ? 'Физ. лицо' : 'Юр. лицо'}</td>
                <td>{c.phoneNumber}</td>
                <td style={{ color: '#6e6e73' }}>{c.email}</td>
                <td>
                  <span className={`badge badge--${c.status === 'Active' ? 'success' : 'danger'}`}>
                    {c.status === 'Active' ? 'Активен' : 'Заблокирован'}
                  </span>
                </td>
                <td>
                  {c.isDebtor
                    ? <span className="badge badge--danger">Должник</span>
                    : <span className="badge badge--gray">Нет</span>}
                </td>
                <td>
                  <button className="btn btn--primary btn--sm" onClick={() => navigate(`/cashier/clients/${c.id}`)}>
                    Открыть
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={7} style={{ textAlign: 'center', color: '#6e6e73', padding: 32 }}>Клиенты не найдены</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Модалка нового клиента */}
      {showNew && (
        <Modal title="Регистрация клиента" onClose={() => setShowNew(false)}
          footer={
            <>
              <button className="btn btn--ghost" onClick={() => setShowNew(false)}>Отмена</button>
              <button className="btn btn--primary" onClick={handleCreate}>Зарегистрировать</button>
            </>
          }
        >
          <div className="form-group">
            <label>Тип клиента</label>
            <select value={newForm.clientType} onChange={(e) => setNewForm({ ...newForm, clientType: e.target.value })}>
              <option value="Individual">Физическое лицо</option>
              <option value="Legal">Юридическое лицо</option>
            </select>
          </div>
          <div className="form-group">
            <label>ФИО / Наименование</label>
            <input placeholder="Иванов Иван Иванович" value={newForm.firstName} onChange={(e) => setNewForm({ ...newForm, firstName: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Телефон</label>
            <input placeholder="+7 (900) 123-45-67" value={newForm.phoneNumber} onChange={(e) => setNewForm({ ...newForm, phoneNumber: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input type="email" placeholder="email@example.com" value={newForm.email} onChange={(e) => setNewForm({ ...newForm, email: e.target.value })} />
          </div>
        </Modal>
      )}
    </Layout>
  );
}
