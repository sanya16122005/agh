import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, CreditCard, ArrowLeftRight,
  ClipboardList, User, Users, DollarSign,
  BarChart2, ShieldAlert, LogOut, Building2
} from 'lucide-react';

const NAV = {
  Customer: [
    { to: '/dashboard',    icon: <LayoutDashboard size={15}/>, label: 'Главная'    },
    { to: '/accounts',     icon: <CreditCard size={15}/>,      label: 'Счета'      },
    { to: '/transactions', icon: <ClipboardList size={15}/>,   label: 'Транзакции' },
    { to: '/transfer',     icon: <ArrowLeftRight size={15}/>,  label: 'Переводы'   },
    { to: '/profile',      icon: <User size={15}/>,            label: 'Профиль'    },
  ],
  Cashier: [
    { to: '/cashier',         icon: <LayoutDashboard size={15}/>, label: 'Панель кассира' },
    { to: '/cashier/clients', icon: <Users size={15}/>,           label: 'Клиенты'        },
    { to: '/cashier/ops',     icon: <DollarSign size={15}/>,      label: 'Операции'       },
    { to: '/cashier/reports', icon: <BarChart2 size={15}/>,       label: 'Отчёты'         },
    { to: '/cashier/fraud',   icon: <ShieldAlert size={15}/>,     label: 'Антифрод'       },
  ],
  Admin: [
    { to: '/admin',           icon: <LayoutDashboard size={15}/>, label: 'Дашборд'       },
    { to: '/admin/users',     icon: <Users size={15}/>,           label: 'Пользователи'  },
    { to: '/admin/audit',     icon: <ClipboardList size={15}/>,   label: 'Журнал аудита' },
    { to: '/admin/analytics', icon: <BarChart2 size={15}/>,       label: 'Аналитика'     },
    { to: '/admin/fraud',     icon: <ShieldAlert size={15}/>,     label: 'Антифрод'      },
  ],
};

const ROLE_LABELS = {
  Customer: 'Личный кабинет',
  Cashier:  'Касса',
  Admin:    'Администрация',
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const links = NAV[user?.role] || [];

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <aside className="sidebar">
      <div className="sidebar__logo">
        <div className="sidebar__logo-icon">
          <Building2 size={17} />
        </div>
        Афина
      </div>

      <div className="sidebar__role">{ROLE_LABELS[user?.role]}</div>

      <nav className="sidebar__nav">
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.to.split('/').length <= 2}
            className={({ isActive }) => `sidebar__link${isActive ? ' active' : ''}`}
          >
            {l.icon}
            {l.label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar__bottom">
        <div className="sidebar__user">
          <div className="sidebar__user-avatar">{user?.avatar}</div>
          <div>
            <div className="sidebar__user-name">{user?.firstName}</div>
            <div className="sidebar__user-email">{user?.role}</div>
          </div>
        </div>
        <button className="sidebar__logout" onClick={handleLogout}>
          <LogOut size={14} /> Выйти из системы
        </button>
      </div>
    </aside>
  );
}
