// src/features/profile/hooks/useProfile.ts
import { useEffect, useState } from 'react';
import { api } from '../../../shared/http/client';

type Profile = {
  id: string;
  nome: string | null;
  email: string | null;
  setorId: string | null;
  complete: boolean;
};

export function useProfile() {
  const [data, setData] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancel = false;
    (async () => {
      try {
        const res = await api.get<Profile>('/profile');
        if (!cancel) setData(res);
      } catch {
        if (!cancel) setData(null);
      } finally {
        if (!cancel) setLoading(false);
      }
    })();
    return () => { cancel = true; };
  }, []);

  return { data, loading };
}
