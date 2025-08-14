import { api } from '../../../shared/http/client';

export type Profile = {
  id: string;
  nome: string;
  email: string | null;
  setorId: string | null;
};

export type Sector = { id: string; nome: string; slug: string };

export async function getProfile(): Promise<Profile | null> {
  const r = await api.get<{ profile: Profile | null }>('/profile');
  return r.profile;
}

export async function saveProfile(input: {
  nome: string;
  email: string;
  setorId: string | null;
}): Promise<Profile> {
  const r = await api.post<{ profile: Profile }>('/profile', input);
  return r.profile;
}

export async function getOptions(): Promise<{ sectors: Sector[] }> {
  // backend retorna { sectors: Sector[] }
  return await api.get<{ sectors: Sector[] }>('/profile/options');
}
