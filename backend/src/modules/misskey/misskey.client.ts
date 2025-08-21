import sequelize from '../../core/db/sequelize';

export type MisskeyUser = {
  id: string;
  username: string;
  host?: string | null;
  name?: string | null;
  avatarUrl?: string | null;
};

export type MisskeyNote = {
  id: string;
  createdAt?: string;
  text?: string | null;
  repliesCount?: number;
  reactions?: Record<string, number>;
  url?: string;
  user?: MisskeyUser;
  userId?: string;
  myReaction?: string | null;
};

function mkBaseUrl(host?: string | null) {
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
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ i: token, ...payload }),
  });

  if (res.status === 204) {
    // alguns endpoints (reactions) retornam No Content
    return {} as T;
  }

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    let data: any = null;
    try { data = JSON.parse(text); } catch {}
    const err: any = new Error(`Misskey ${endpoint} failed: ${res.status}`);
    err.status = res.status;
    err.data = data;
    err.endpoint = endpoint;
    err.urlTried = url;
    throw err;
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
  try {
    return await callMisskey(host, 'notes/reactions/create', token, { noteId, reaction });
  } catch (e: any) {
    const code = e?.data?.error?.code;
    if (code === 'ALREADY_REACTED') {
      // não trate como erro fatal => o front pode marcar como curtido
      return { ok: true, already: true };
    }
    throw e;
  }
}

export async function showNote(host: string, token: string, noteId: string) {
  // retorna note com user, reactions e myReaction (com token)
  return callMisskey<MisskeyNote>(host, 'notes/show', token, { noteId });
}

export async function listReplies(host: string, token: string, noteId: string, limit = 50) {
  return callMisskey<MisskeyNote[]>(host, 'notes/children', token, { noteId, limit });
}

export function noteUrl(host: string, noteId: string) {
  return `${mkBaseUrl(host)}/notes/${noteId}`;
}
