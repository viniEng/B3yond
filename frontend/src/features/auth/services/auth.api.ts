import { api } from '../../../shared/http/client';

export type User = {
  id: string;
  nome: string;
  email: string | null;
  ativo: boolean;
  criado_em: string;
};
export type MeResponse = { user: User | null };

export async function apiMe() {
  return api<{ user: any; needsOnboarding: boolean; flags?: { isInnovation: boolean } }>(
    '/auth/me'
  );
}

export async function apiProfileOptions() {
  return api<{ setores: Array<{ id: string; nome: string; slug: string }> }>(
    '/profile/options'
  );
}

export async function apiSaveProfile(input: { nome: string; email: string; setorId: string }) {
  return api<{ user: any }>('/profile', {
    method: 'POST',
    json: true,
    body: JSON.stringify(input),
  });
}

export function logout() {
  return api<{ ok: true }>('/auth/logout', { method: 'POST' });
}

export function startMiAuth(pendingUserId?: string) {
  return api<{ url: string; sessionId: string }>('/auth/misskey/start', {
    method: 'POST',
    json: pendingUserId ? { pendingUserId } : {},
  });
}

export function signupStart(input: {
  nome: string;
  email: string;
  usernameDesejado?: string;
}) {
  return api<{
    pendingUserId: string;
    inviteCode: string;
    signupUrl: string;
  }>('/auth/signup/start', { method: 'POST', json: input });
}
