// src/modules/misskey/misskey.client.ts
import sequelize from '../../core/db/sequelize';

/** Alguns endpoints do Misskey retornam o usuário da nota */
export type MisskeyUser = {
  username?: string;
  name?: string | null;
  host?: string | null;
  avatarUrl?: string | null;
};

/** Shape mais completo para /notes/show, /notes/children */
export type MisskeyNote = {
  id: string;
  createdAt?: string;
  text?: string | null;
  repliesCount?: number;
  reactions?: Record<string, number>;
  myReaction?: string | null;
  user?: MisskeyUser;
  url?: string;
};

function mkBaseUrl(host?: string | null) {
  if (!host) return '';
  let h = String(host).trim();
  if (h.startsWith('http://') || h.startsWith('https://')) {
    return h.replace(/\/+$/, '');
  }
  // Heurística: host com porta/localhost tende a ser http
  const isLocal = /^localhost(:\d+)?$/i.test(h) || h.includes(':');
  return `${isLocal ? 'http' : 'https'}://${h}`;
}

/** Parse seguro: lida com 204/no-content e content-type ausente */
async function parseJsonSafe<T>(res: Response): Promise<T> {
  const cl = res.headers.get('content-length');
  if (res.status === 204 || cl === '0') {
    // alguns endpoints de reação retornam 204
    return {} as T;
  }
  const ct = res.headers.get('content-type') || '';
  if (ct.includes('application/json')) {
    return (await res.json()) as T;
  }
  const text = await res.text();
  try {
    return JSON.parse(text) as T;
  } catch {
    // devolve texto bruto como any (ex.: "ok")
    return (text as unknown) as T;
  }
}

async function callMisskey<T>(
  host: string,
  endpoint: string,
  token: string,
  payload: Record<string, any>
): Promise<T> {
  const base = mkBaseUrl(host);
  const path = endpoint.replace(/^\/?api\//, '');
  const url = `${base}/api/${path}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ i: token, ...payload }),
  });

  if (!res.ok) {
    // Tenta extrair JSON de erro do Misskey (contém .error.code)
    let data: any = null;
    try {
      data = await res.json();
    } catch {
      try {
        data = await res.text();
      } catch {
        data = null;
      }
    }
    const err: any = new Error(`Misskey ${endpoint} failed: ${res.status}`);
    err.status = res.status;
    err.data = data;
    err.endpoint = path;
    err.urlTried = url;
    throw err;
  }

  return parseJsonSafe<T>(res);
}

/** Busca host + token do usuário logado (ou null se não houver MiAuth) */
export async function getAccountAuth(userId: string) {
  const [rows]: any = await sequelize.query(
    `select host, access_token from conta_misskey where usuario_id = $1 limit 1`,
    { bind: [userId] }
  );
  const row = rows?.[0];
  if (!row?.host || !row?.access_token) return null;
  return { host: row.host as string, token: row.access_token as string };
}

/** Utilitário: extrai o id do retorno de notes/create em diferentes versões/formas */
function pickCreatedNoteId(r: any): string | null {
  const candidates = [
    r?.id,
    r?.createdNote?.id,
    r?.created?.id,
    r?.note?.id,
    r?.body?.id,
  ];
  for (const c of candidates) {
    if (typeof c === 'string' && c.trim()) return c.trim();
  }
  return null;
}

/** Normaliza o objeto "nota" do retorno de notes/create (independente do shape) */
function normalizeCreatedNote(r: any): MisskeyNote {
  const raw = r?.createdNote ?? r?.note ?? r?.created ?? r ?? {};
  const id = pickCreatedNoteId(r) ?? raw?.id;
  return { ...raw, id } as MisskeyNote;
}

/** Cria nota (texto simples, com suporte a reply e tags) — agora sempre retorna { id } */
export async function createNote(
  host: string,
  token: string,
  text: string,
  opts: {
    visibility?: 'public' | 'home' | 'followers' | 'specified';
    cw?: string | null;
    tags?: string[];
    replyId?: string | null;
  } = {}
) {
  const r = await callMisskey<any>(host, 'notes/create', token, {
    text,
    visibility: opts.visibility ?? 'public',
    cw: opts.cw ?? null,
    replyId: opts.replyId ?? null,
    tags: opts.tags ?? undefined,
  });

  const note = normalizeCreatedNote(r);
  if (!note?.id || !String(note.id).trim()) {
    // Erro rico p/ depuração, mas raríssimo após a normalização
    const err: any = new Error('missing_note_id');
    err.rawKeys = r ? Object.keys(r) : [];
    err.sample = typeof r === 'object' ? JSON.stringify(r).slice(0, 500) : String(r);
    throw err;
  }
  return note;
}

/** Reagir a uma nota (comentário ou raiz) — ex.: '❤️' ou ':thumbsup:' */
export async function reactToNote(
  host: string,
  token: string,
  noteId: string,
  reaction: string
) {
  return callMisskey(host, 'notes/reactions/create', token, { noteId, reaction });
}

/** Detalhe de uma nota (inclui user, reactions e, se autenticado, myReaction) */
export async function showNote(host: string, token: string, noteId: string) {
  return callMisskey<MisskeyNote>(host, 'notes/show', token, { noteId });
}

/** Lista respostas diretas de uma nota (1 nível) */
export async function listReplies(host: string, token: string, noteId: string, limit = 50) {
  return callMisskey<MisskeyNote[]>(host, 'notes/children', token, { noteId, limit });
}

/** URL pública de uma nota (para exibir/abrir no navegador) */
export function noteUrl(host: string, noteId: string) {
  return `${mkBaseUrl(host)}/notes/${noteId}`;
}
