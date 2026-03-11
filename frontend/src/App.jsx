import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Публичные
import LandingPage      from './pages/public/LandingPage';
import LoginPage        from './pages/auth/LoginPage';
import RegisterPage     from './pages/auth/RegisterPage';

// Клиент
import DashboardPage    from './pages/customer/DashboardPage';
import AccountsPage     from './pages/customer/AccountsPage';
import AccountDetailPage from './pages/customer/AccountDetailPage';
import TransactionsPage from './pages/customer/TransactionsPage';
import TransferPage     from './pages/customer/TransferPage';
import ProfilePage      from './pages/customer/ProfilePage';

// Кассир
import CashierDashboard   from './pages/cashier/CashierDashboard';
import ClientsPage         from './pages/cashier/ClientsPage';
import ClientDetailPage    from './pages/cashier/ClientDetailPage';
import OperationsPage      from './pages/cashier/OperationsPage';
import ReportsPage         from './pages/cashier/ReportsPage';
import CashierFraudPage    from './pages/cashier/FraudPage';

// Админ
import AdminDashboard   from './pages/admin/AdminDashboard';
import UsersPage        from './pages/admin/UsersPage';
import AuditPage        from './pages/admin/AuditPage';
import AnalyticsPage    from './pages/admin/AnalyticsPage';
import AdminFraudPage   from './pages/admin/FraudPage';

import './styles/main.scss';

function PrivateRoute({ children, roles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/login" replace />;
  return children;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Публичные */}
          <Route path="/"      element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Клиент */}
          <Route path="/dashboard" element={
            <PrivateRoute roles={['Customer']}><DashboardPage /></PrivateRoute>
          } />
          <Route path="/accounts" element={
            <PrivateRoute roles={['Customer']}><AccountsPage /></PrivateRoute>
          } />
          <Route path="/accounts/:id" element={
            <PrivateRoute roles={['Customer']}><AccountDetailPage /></PrivateRoute>
          } />
          <Route path="/transactions" element={
            <PrivateRoute roles={['Customer']}><TransactionsPage /></PrivateRoute>
          } />
          <Route path="/transfer" element={
            <PrivateRoute roles={['Customer']}><TransferPage /></PrivateRoute>
          } />
          <Route path="/profile" element={
            <PrivateRoute roles={['Customer']}><ProfilePage /></PrivateRoute>
          } />

          {/* Кассир */}
          <Route path="/cashier" element={
            <PrivateRoute roles={['Cashier']}><CashierDashboard /></PrivateRoute>
          } />
          <Route path="/cashier/clients" element={
            <PrivateRoute roles={['Cashier']}><ClientsPage /></PrivateRoute>
          } />
          <Route path="/cashier/clients/:id" element={
            <PrivateRoute roles={['Cashier']}><ClientDetailPage /></PrivateRoute>
          } />
          <Route path="/cashier/ops" element={
            <PrivateRoute roles={['Cashier']}><OperationsPage /></PrivateRoute>
          } />
          <Route path="/cashier/reports" element={
            <PrivateRoute roles={['Cashier']}><ReportsPage /></PrivateRoute>
          } />
          <Route path="/cashier/fraud" element={
            <PrivateRoute roles={['Cashier']}><CashierFraudPage /></PrivateRoute>
          } />

          {/* Админ */}
          <Route path="/admin" element={
            <PrivateRoute roles={['Admin']}><AdminDashboard /></PrivateRoute>
          } />
          <Route path="/admin/users" element={
            <PrivateRoute roles={['Admin']}><UsersPage /></PrivateRoute>
          } />
          <Route path="/admin/audit" element={
            <PrivateRoute roles={['Admin']}><AuditPage /></PrivateRoute>
          } />
          <Route path="/admin/analytics" element={
            <PrivateRoute roles={['Admin']}><AnalyticsPage /></PrivateRoute>
          } />
          <Route path="/admin/fraud" element={
            <PrivateRoute roles={['Admin']}><AdminFraudPage /></PrivateRoute>
          } />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
