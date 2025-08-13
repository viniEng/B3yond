import { createContext, useContext, useEffect, useState } from 'react';
import * as auth from '../services/auth.api';

type Ctx = {
  user: auth.User | null | undefined; // undefined = carregando
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthCtx = createContext<Ctx | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Ctx['user']>(undefined);

  const refresh = async () => {
    try {
      const r = await auth.me();
      setUser(r.user);
    } catch {
      setUser(null);
    }
  };

  const signOut = async () => {
    await auth.logout();
    setUser(null);
  };

  useEffect(() => { void refresh(); }, []);

  return (
    <AuthCtx.Provider value={{ user, refresh, signOut }}>
      {children}
    </AuthCtx.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
