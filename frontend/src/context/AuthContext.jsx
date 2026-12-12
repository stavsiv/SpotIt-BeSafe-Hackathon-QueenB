import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api/auth';
import { ApiError } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  // אחרי התחברות (לא אחרי רענון) מציעים לשנות כינוי, כדי שאפשר יהיה להחליף אותו בכל כניסה.
  const [welcome, setWelcome] = useState(false);

  useEffect(() => {
    authApi.me().then(setUser).catch(() => setUser(null)).finally(() => setReady(true));
  }, []);

  const login = useCallback(async (email, password) => { const u = await authApi.login(email, password); setWelcome(u.role === 'student'); setUser(u); return u; }, []);
  const register = useCallback(async fields => { const u = await authApi.register(fields); setUser(u); return u; }, []);
  const logout = useCallback(async () => { try { await authApi.logout(); } finally { setUser(null); setWelcome(false); } }, []);
  const consumeWelcome = useCallback(() => setWelcome(false), []);
  const setNickname = useCallback(async n => { const u = await authApi.setNickname(n); setUser(u); return u; }, []);
  const setAvatar = useCallback(async a => { const u = await authApi.setAvatar(a); setUser(u); return u; }, []);
  // כשבקשה מחזירה 401 (העוגייה פגה), מנתקים את המשתמש/ת באתר.
  const handleAuthError = useCallback(e => { if (e instanceof ApiError && e.status === 401) setUser(null); }, []);

  const value = useMemo(() => ({ user, ready, welcome, consumeWelcome, login, register, logout, setNickname, setAvatar, handleAuthError }),
    [user, ready, welcome, consumeWelcome, login, register, logout, setNickname, setAvatar, handleAuthError]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
