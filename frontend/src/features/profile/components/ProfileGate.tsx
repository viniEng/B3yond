import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/hooks/useAuth';
import { getProfile } from '../services/api';

export default function ProfileGate({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const [checking, setChecking] = useState(true);
  const nav = useNavigate();
  const loc = useLocation();

  useEffect(() => {
    let alive = true;
    (async () => {
      if (loading) return;
      if (!user) return; // RequireAuth cuida disso
      const prof = await getProfile().catch(() => null);
      const incomplete = !prof || !prof.nome || !prof.email || !prof.setorId;
      if (!alive) return;
      setChecking(false);
      // se estiver incompleto e não estamos na tela de perfil, redireciona
      if (incomplete && loc.pathname !== '/profile') {
        nav('/profile', { replace: true });
      }
    })();
    return () => { alive = false; };
  }, [user, loading, nav, loc.pathname]);

  if (checking) return null;
  return <>{children}</>;
}
