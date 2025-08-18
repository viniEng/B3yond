// src/features/profile/components/ProfileGate.tsx
import { ReactNode, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useProfile } from '../hooks/useProfile';

export default function ProfileGate({ children }: { children: ReactNode }) {
  const { data, loading } = useProfile();
  const nav = useNavigate();
  const loc = useLocation();

  useEffect(() => {
    if (!loading && data && !data.complete && loc.pathname !== '/profile') {
      nav('/profile', { replace: true });
    }
  }, [loading, data, loc.pathname, nav]);

  if (loading) return <div>Carregando perfil...</div>;
  if (!data) return <div>Não foi possível carregar seu perfil.</div>;

  return <>{children}</>;
}
