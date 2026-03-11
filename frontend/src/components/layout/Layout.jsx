import { Bell } from 'lucide-react';
import Sidebar from './Sidebar';
import GlassBackground from './GlassBackground';

export default function Layout({ title, children }) {
  return (
    <div className="app-layout">
      <GlassBackground />
      <Sidebar />
      <div className="main-content">
        <header className="top-header">
          <div className="top-header__title">{title}</div>
          <div className="top-header__right">
            <button className="top-header__badge">
              <Bell size={16} />
              <span className="top-header__notif-dot" />
            </button>
          </div>
        </header>
        <main className="page">
          {children}
        </main>
      </div>
    </div>
  );
}
