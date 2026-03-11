import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { authAPI } from '../api/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('afina_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('token'));

  useEffect(() => {
    if (user) {
      localStorage.setItem('afina_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('afina_user');
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
    }
  }, [user]);

  // ── Login ────────────────────────────
  const login = useCallback(async (email, password) => {
    try {
      const { data } = await authAPI.login({ email, password });

      localStorage.setItem('token', data.token);
      localStorage.setItem('refreshToken', data.refreshToken);
      setToken(data.token);

      const u = {
        ...data.user,
        avatar: `${(data.user.firstName || '')[0] || ''}${(data.user.lastName || '')[0] || ''}`,
      };
      setUser(u);
      return { ok: true, role: u.role, user: u };
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.error || 'Неверный email или пароль';
      return { ok: false, error: msg };
    }
  }, []);

  // ── Register ─────────────────────────
  const register = useCallback(async ({ firstName, lastName, email, phoneNumber, dateOfBirth, password, confirmPassword }) => {
    try {
      const { data } = await authAPI.register({
        firstName, lastName, email, phoneNumber, dateOfBirth,
        password, confirmPassword: confirmPassword || password,
      });

      // Auto-login after register
      const loginResult = await login(email, password);
      if (loginResult.ok) return loginResult;

      return {
        ok: true,
        role: data.role || 'Customer',
        user: {
          id: data.userId,
          email: data.email,
          firstName: data.firstName,
          lastName: data.lastName,
          role: data.role || 'Customer',
          avatar: `${(data.firstName || '')[0] || ''}${(data.lastName || '')[0] || ''}`,
        }
      };
    } catch (err) {
      const resp = err.response?.data;
      if (resp?.errors) {
        return { ok: false, errors: resp.errors };
      }
      return { ok: false, errors: { general: [resp?.message || 'Ошибка регистрации'] } };
    }
  }, [login]);

  // ── Logout ───────────────────────────
  const logout = useCallback(async () => {
    const refreshToken = localStorage.getItem('refreshToken');
    try {
      if (refreshToken) await authAPI.logout({ refreshToken });
    } catch { /* ignore */ }

    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('afina_user');
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
