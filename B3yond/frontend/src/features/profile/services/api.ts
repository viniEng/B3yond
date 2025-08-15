import { api } from '../../../shared/http/client';

export type Setor = { id: string; nome: string; slug: string };
export type MyProfile = { id: string; nome: string; email: string | null; setor_id: string | null };

export const getProfileOptions = () =>
  api<{ setores: Setor[] }>('/profile/options');

export const getMyProfile = () =>
  api<{ profile: MyProfile | null }>('/profile');

export const saveMyProfile = (data: { nome: string; email: string; setorId?: string | null }) =>
  api<{ ok: boolean; profile: MyProfile }>('/profile', {
    method: 'POST',
    json: data,
  });
