// src/modules/misskey/misskey.client.ts
import sequelize from '../../core/db/sequelize';

type MisskeyNote = {
  id: string;
  createdAt?: string;
  text?: string | null;
  repliesCount?: number;
  reactions?: Record<string, number>;
  url?: string;
};

function mkBaseUrl(host?: string | null) {
  // se a coluna host vier como "misskey.exemplo.com", montamos https://...
  if (!host) return '';
  if (host.startsWith('http')) return host.replace(/\/+$/,'');
  return `https://${host}`;
}

async function callMisskey<T>(
  host: string,
  endpoint: string,
  token: string,
  payload: Record<string, any>
): Promise<T> {
  const url = `${mkBaseUrl(host)}/api/${endpoint.replace(/^\/?api\//, '')}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {'content-type':'application/json'},
    body: JSON.stringify({ i: token, ...payload }),
  });
  if (!res.ok) {
    const text = await res.text().catch(()=>'');
    throw new Error(`Misskey ${endpoint} failed: ${res.status} ${text}`);
  }
  return res.json() as Promise<T>;
}

/** Busca host + token do usuário logado */
export async function getAccountAuth(userId: string) {
  const [rows]: any = await sequelize.query(
    `select host, access_token from conta_misskey where usuario_id = $1 limit 1`,
    { bind: [userId] }
  );
  const row = rows?.[0];
  if (!row?.host || !row?.access_token) return null;
  return { host: row.host as string, token: row.access_token as string };
}

export async function createNote(host: string, token: string, text: string, opts: {
  visibility?: 'public'|'home'|'followers'|'specified',
  cw?: string | null,
  tags?: string[],
  replyId?: string | null,
} = {}) {
  return callMisskey<MisskeyNote>(host, 'notes/create', token, {
    text, visibility: opts.visibility ?? 'public',
    cw: opts.cw ?? null,
    replyId: opts.replyId ?? null,
    tags: opts.tags ?? undefined,
  });
}

export async function reactToNote(host: string, token: string, noteId: string, reaction: string) {
  // Ex.: reaction: '❤️'  ou ':thumbsup:'
  return callMisskey(host, 'notes/reactions/create', token, { noteId, reaction });
}

export async function showNote(host: string, token: string, noteId: string) {
  return callMisskey<MisskeyNote>(host, 'notes/show', token, { noteId });
}

export async function listReplies(host: string, token: string, noteId: string, limit = 50) {
  // replies diretas da nota raiz
  return callMisskey<MisskeyNote[]>(host, 'notes/children', token, { noteId, limit });
}

export function noteUrl(host: string, noteId: string) {
  return `${mkBaseUrl(host)}/notes/${noteId}`;
}
