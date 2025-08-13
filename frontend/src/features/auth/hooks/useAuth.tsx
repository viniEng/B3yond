// src/features/auth/hooks/useAuth.tsx
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../../../shared/http/client';

type User = {
  id: string;
  nome: string | null;
  email: string | null;
  ativo: boolean;
  criado_em: string;
};

type AuthCtx = {
  user: User | null;
  loading: boolean;
  loginWithMisskey: () => Promise<void>;
  logout: () => Promise<void>;
};

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancel = false;
    (async () => {
      try {
        const me = await api.get<{ user: User }>('/auth/me');
        if (!cancel) setUser(me.user);
      } catch {
        if (!cancel) setUser(null);
      } finally {
        if (!cancel) setLoading(false);
      }
    })();
    return () => { cancel = true; };
  }, []);

  const loginWithMisskey = async () => {
    const r = await api.post<{ url: string; sessionId: string }>('/auth/misskey/start', {});
    // redireciona p/ MiAuth (mesma aba = cookie SameSite=Lax ok)
    window.location.assign(r.url);
  };

  const logout = async () => {
    await api.post('/auth/logout', {});
    setUser(null);
  };

  const value = useMemo(
    () => ({ user, loading, loginWithMisskey, logout }),
    [user, loading]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAuth deve estar dentro do <AuthProvider>');
  return ctx;
}
