
import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { api } from '../../../shared/http/client';

type User = { id: string; nome: string | null; email: string | null; ativo: boolean; criado_em: string };

type Ctx = {
  user: User | null;
  loading: boolean;
  // login via MiAuth
  loginWithMisskey: () => Promise<void>;
  // nomes “novos” e “antigos” para não quebrar nada
  logout: () => Promise<void>;
  signOut: () => Promise<void>;
  // força recarregar o /auth/me
  refresh: () => Promise<void>;
};

const Ctx = createContext<Ctx | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const me = await api.get<{ user: User }>('/auth/me');
      setUser(me.user);
      // console.log('[Auth] /auth/me =>', me.user);
    } catch (e) {
      setUser(null);
      // console.warn('[Auth] /auth/me falhou', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  const loginWithMisskey = useCallback(async () => {
    const r = await api.post<{ url: string; sessionId: string }>('/auth/misskey/start', {});
    // redireciona p/ MiAuth (mesma aba ajuda com SameSite=Lax)
    window.location.assign(r.url);
  }, []);

  const logout = useCallback(async () => {
    await api.post('/auth/logout', {});
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      loginWithMisskey,
      logout,
      signOut: logout,  // alias usado pelo AppHome
      refresh,
    }),
    [user, loading, loginWithMisskey, logout, refresh]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAuth deve estar dentro do <AuthProvider>');
  return ctx;
}
