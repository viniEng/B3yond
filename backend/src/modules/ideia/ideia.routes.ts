// src/modules/ideas/ideia.routes.ts
import { Router } from 'express';
import { z } from 'zod';
import sequelize from '../../core/db/sequelize';
import { verifyJwt } from '../auth/jwt';
import { env } from '../../core/config/env';
import {
  createNote,
  getAccountAuth,
  listReplies,
  noteUrl,
  reactToNote,
  showNote,
} from '../misskey/misskey.client';

export const ideiasRouter = Router();

/** ---- Tipos auxiliares para a lista/itens ---- */
type ReactionsMap = Record<string, number>;

export interface IdeaListItem {
  id: string;
  title: string;
  description: string;
  category: string | null;
  createdAt: string; // ou Date, se preferir
  misskey: {
    noteId: string | null;
    url: string | null;
  };
  author: {
    name: string | null;
    username: string | null;
    host: string | null;
    avatarUrl: string | null;
  };
  stats?: {
    replies: number;
    reactions: ReactionsMap;
  };
}

function uidFromCookie(req: any): string | null {
  const token = req.cookies?.session as string | undefined;
  const payload = token ? verifyJwt(token) : null;
  return payload?.sub ?? null;
}

/* -----------------------------
 * POST /ideias  (criar ideia)
 * ----------------------------- */
const CreateSchema = z.object({
  titulo: z.string().min(1),
  descricao: z.string().optional().default(''),
  categoria: z.string().optional().default(''),
});

async function ensureIdeaMirrored(ideiaId: string) {
    // 1) Lê a ideia
    const [rows]: any = await sequelize.query(
      `select i.id, i.titulo, i.descricao, i.categoria,
              i.misskey_nota_raiz_id, i.misskey_url, i.autor_usuario_id
         from ideia i
        where i.id = $1
        limit 1`,
      { bind: [ideiaId] }
    );
    const idea = rows?.[0];
    if (!idea) throw new Error('not_found');
  
    // 2) Já está espelhada?
    if (idea.misskey_nota_raiz_id) {
      return {
        noteId: String(idea.misskey_nota_raiz_id),
        url: idea.misskey_url ? String(idea.misskey_url) : null,
      };
    }
  
    // 3) Credenciais do AUTOR
    const [acctRows]: any = await sequelize.query(
      `select host, access_token
         from conta_misskey
        where usuario_id = $1
        limit 1`,
      { bind: [idea.autor_usuario_id] }
    );
    const acct = acctRows?.[0];
    if (!acct?.access_token) {
      const err: any = new Error('author_no_token');
      err.code = 'author_no_token';
      throw err;
    }
  
    // 4) Bases
    const apiBase =
      (acct.host && String(acct.host).trim()) ||
      env.MISSKEY_API_BASE_INTERNAL ||
      env.MISSKEY_ORIGIN;
  
    const publicBase = env.MISSKEY_PUBLIC_ORIGIN || env.MISSKEY_ORIGIN;
  
    // 5) Publica a nota raiz
    const text = `**${idea.titulo}**\n\n${idea.descricao || ''}`;
  
    let created: { id: string };
    try {
      created = await createNote(apiBase, acct.access_token, text, {
        visibility: 'public',
        tags: idea.categoria ? [idea.categoria] : undefined,
      });
    } catch (e: any) {
      console.error('[ensureIdeaMirrored] createNote failed', {
        msg: e?.message,
        status: e?.response?.status,
        data: e?.response?.data,
        apiBase,
      });
      throw e;
    }
  
    // 6) Valida id antes de atualizar
    const noteId = created?.id;
    if (!noteId || typeof noteId !== 'string') {
      throw new Error('missing_note_id');
    }
    const url = noteUrl(publicBase, noteId);
  
    await sequelize.query(
      `update ideia
          set misskey_nota_raiz_id = :noteId,
              misskey_url          = :url,
              atualizado_em        = now()
        where id = :id`,
      { replacements: { id: String(ideiaId), noteId, url } }
    );
  
    return { noteId, url };
  }
  

ideiasRouter.post('/', async (req, res) => {
  const userId = uidFromCookie(req);
  if (!userId) return res.status(401).json({ error: 'unauthorized' });

  const parsed = CreateSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'invalid_body' });
  const b = parsed.data;

  // tenta espelhar no Misskey (se o usuário tiver token)
  let misskeyId: string | null = null;
  let misskeyLink: string | null = null;

  const publicBase = env.MISSKEY_PUBLIC_ORIGIN || env.MISSKEY_ORIGIN;

  try {
    const acct = await getAccountAuth(userId);
    if (acct) {
      // formato simples: título em negrito + descrição.
      const text = `**${b.titulo}**\n\n${b.descricao ?? ''}`;
      const note = await createNote(acct.host, acct.token, text, {
        visibility: 'public',
        tags: b.categoria ? [b.categoria] : undefined,
      });
      misskeyId = note.id;
      misskeyLink = noteUrl(publicBase, note.id);
    }
  } catch (e) {
    // espelho no Misskey falhou -> seguimos só com o registro local
    console.warn('[ideias] Misskey espelho falhou:', (e as Error).message);
  }

  const [rows]: any = await sequelize.query(
    `
    insert into ideia
      (id, titulo, descricao, categoria, autor_usuario_id,
       misskey_nota_raiz_id, misskey_url, criado_em, atualizado_em)
    values
      (gen_random_uuid(), $1, $2, $3, $4, $5, $6, now(), now())
    returning id
    `,
    { bind: [b.titulo, b.descricao || null, b.categoria || null, userId, misskeyId, misskeyLink] }
  );

  return res.status(201).json({ id: rows?.[0]?.id, mirrored: !!misskeyId });
});

/* ------------------------------------------
 * GET /ideias  (feed geral com filtros)
 * ------------------------------------------ */
const ListSchema = z.object({
  q: z.string().optional(),
  categories: z.string().optional(), // csv
  from: z.string().optional(),       // YYYY-MM-DD
  to: z.string().optional(),         // YYYY-MM-DD
  page: z.coerce.number().min(1).optional(),
  pageSize: z.coerce.number().min(1).max(50).optional(),
  includeStats: z.coerce.boolean().optional(), // se true, puxa counters do Misskey
});

ideiasRouter.get('/', async (req, res) => {
  const userId = uidFromCookie(req);
  if (!userId) return res.status(401).json({ error: 'unauthorized' });

  const p = ListSchema.parse({
    q: req.query.q,
    categories: req.query.categories,
    from: req.query.from,
    to: req.query.to,
    page: req.query.page,
    pageSize: req.query.pageSize,
    includeStats: req.query.includeStats,
  });

  const categories = (p.categories?.split(',') || []).filter(Boolean);
  const page = p.page ?? 1;
  const pageSize = p.pageSize ?? 10;
  const offset = (page - 1) * pageSize;

  const where: string[] = ['1=1']; // feed geral público
  const bind: any[] = [];

  if (p.q?.trim()) {
    where.push(`(i.titulo ILIKE $${bind.length + 1} OR i.descricao ILIKE $${bind.length + 1})`);
    bind.push(`%${p.q}%`);
  }
  if (categories.length) {
    where.push(`i.categoria = ANY($${bind.length + 1})`);
    bind.push(categories);
  }
  if (p.from) {
    where.push(`i.criado_em >= $${bind.length + 1}`);
    bind.push(new Date(p.from));
  }
  if (p.to) {
    where.push(`i.criado_em <= $${bind.length + 1}`);
    bind.push(new Date(p.to));
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const [rows]: any = await sequelize.query(
    `
    SELECT
      i.id, i.titulo, i.descricao, i.categoria,
      i.criado_em,
      i.misskey_nota_raiz_id, i.misskey_url,
      u.nome AS autor_nome,
      cm.username AS autor_username,
      cm.host AS autor_host,
      cm.avatar_url AS autor_avatar_url
    FROM ideia i
    JOIN usuario u ON u.id = i.autor_usuario_id
    LEFT JOIN conta_misskey cm ON cm.usuario_id = u.id
    ${whereSql}
    ORDER BY i.criado_em DESC
    LIMIT $${bind.length + 1} OFFSET $${bind.length + 2}
    `,
    { bind: [...bind, pageSize, offset] }
  );

  const [countRows]: any = await sequelize.query(
    `SELECT COUNT(*)::int AS total FROM ideia i ${whereSql};`,
    { bind }
  );

  let itemsBase: IdeaListItem[] = (rows || []).map((r: any): IdeaListItem => ({
    id: r.id,
    title: r.titulo,
    description: r.descricao || '',
    category: r.categoria || null,
    createdAt: r.criado_em,
    misskey: {
      noteId: r.misskey_nota_raiz_id || null,
      url: r.misskey_url || null,
    },
    author: {
      name: r.autor_nome || null,
      username: r.autor_username || null,
      host: r.autor_host || null,
      avatarUrl: r.autor_avatar_url || null,
    },
  }));

  // opcionalmente agrega contadores pegando do Misskey (cuidado com N chamadas)
  if (p.includeStats) {
    // pega credenciais do próprio usuário logado para fazer as consultas
    const acct = await getAccountAuth(userId);
    if (acct) {
      itemsBase = await Promise.all(
        itemsBase.map(async (it): Promise<IdeaListItem> => {
          if (!it.misskey.noteId) return it;
          try {
            const n = await showNote(acct.host, acct.token, it.misskey.noteId);
            return {
              ...it,
              stats: {
                replies: n.repliesCount ?? 0,
                reactions: (n.reactions ?? {}) as ReactionsMap,
              },
            };
          } catch {
            return it;
          }
        })
      );
    }
  }

  res.json({
    items: itemsBase,
    total: countRows?.[0]?.total ?? 0,
    page,
    pageSize,
  });
});

/* ---------------------------------------------
 * GET /ideias/:id   (detalhe de uma ideia)
 * --------------------------------------------- */
ideiasRouter.get('/:id([0-9a-fA-F-]{36})', async (req, res) => {
  const userId = uidFromCookie(req);
  if (!userId) return res.status(401).json({ error: 'unauthorized' });

  const id = String(req.params.id);

  const [rows]: any = await sequelize.query(
    `
    SELECT
      i.*,
      u.nome AS autor_nome,
      cm.username AS autor_username,
      cm.host AS autor_host,
      cm.avatar_url AS autor_avatar_url
    FROM ideia i
    JOIN usuario u ON u.id = i.autor_usuario_id
    LEFT JOIN conta_misskey cm ON cm.usuario_id = u.id
    WHERE i.id=$1
    LIMIT 1
    `,
    { bind: [id] }
  );
  const r = rows?.[0];
  if (!r) return res.status(404).json({ error: 'not_found' });

  const item: IdeaListItem = {
    id: r.id,
    title: r.titulo,
    description: r.descricao || '',
    category: r.categoria || null,
    createdAt: r.criado_em,
    misskey: { noteId: r.misskey_nota_raiz_id || null, url: r.misskey_url || null },
    author: {
      name: r.autor_nome || null,
      username: r.autor_username || null,
      host: r.autor_host || null,
      avatarUrl: r.autor_avatar_url || null,
    },
  };

  // adiciona stats do Misskey (se possível)
  const acct = await getAccountAuth(userId);
  if (acct && item.misskey.noteId) {
    try {
      const n = await showNote(acct.host, acct.token, item.misskey.noteId);
      item.stats = {
        replies: n.repliesCount ?? 0,
        reactions: (n.reactions ?? {}) as ReactionsMap,
      };
    } catch {}
  }

  return res.json({ item });
});

/* ---------------------------------------------------
 * POST /ideias/:id/comments   (comentar ou responder)
 * body: { text: string, replyToNoteId?: string }
 * --------------------------------------------------- */
const CommentSchema = z.object({
    text: z.string().min(1),
    replyToNoteId: z.string().optional(),
  });
  
  ideiasRouter.post('/:id([0-9a-fA-F-]{36})/comments', async (req, res) => {
    const userId = uidFromCookie(req);
    if (!userId) return res.status(401).json({ error: 'unauthorized' });
  
    const p = CommentSchema.safeParse(req.body);
    if (!p.success) return res.status(400).json({ error: 'invalid_body' });
  
    // pega nota raiz
    const [rows]: any = await sequelize.query(
      `select id, misskey_nota_raiz_id from ideia where id=$1 limit 1`,
      { bind: [String(req.params.id)] }
    );
    const idea = rows?.[0];
    if (!idea) return res.status(404).json({ error: 'not_found' });
  
    // destino da reply: raiz da ideia OU o comentário recebido
    let noteId: string | null = idea?.misskey_nota_raiz_id ?? null;
    if (p.data.replyToNoteId) noteId = p.data.replyToNoteId;
  
    if (!noteId) {
      try {
        const m = await ensureIdeaMirrored(String(req.params.id));
        noteId = p.data.replyToNoteId ?? m.noteId;
      } catch (e: any) {
        if (e?.code === 'author_no_token') return res.status(403).json({ error: 'author_no_token' });
        if (e?.message === 'not_found') return res.status(404).json({ error: 'not_found' });
        console.error('[ideias comments ensureMirror] failed', e);
        return res.status(500).json({ error: 'mirror_failed' });
      }
    }
  
    const acct = await getAccountAuth(userId);
    if (!acct) return res.status(403).json({ error: 'no_misskey_account' });
  
    const note = await createNote(acct.host, acct.token, p.data.text, {
      visibility: 'public',
      replyId: noteId!,
    });
  
    // log opcional para gamificação
    try {
      await sequelize.query(
        `insert into ideia_comentario (id, ideia_id, autor_usuario_id, misskey_nota_id, criado_em)
         values (gen_random_uuid(), $1, $2, $3, now())`,
        { bind: [String(req.params.id), userId, note.id] }
      );
    } catch {}
  
    return res.status(201).json({ commentId: note.id });
  });


const ReplySchema = z.object({ text: z.string().min(1) });

ideiasRouter.post('/:id([0-9a-fA-F-]{36})/comments/:noteId/reply', async (req, res) => {
    const userId = uidFromCookie(req);
    if (!userId) return res.status(401).json({ error: 'unauthorized' });
  
    const p = ReplySchema.safeParse(req.body);
    if (!p.success) return res.status(400).json({ error: 'invalid_body' });
  
    const acct = await getAccountAuth(userId);
    if (!acct) return res.status(403).json({ error: 'no_misskey_account' });
  
    // garante que a ideia existe (opcional)
    const [rows]: any = await sequelize.query(`select 1 from ideia where id=$1`, { bind: [String(req.params.id)] });
    if (!rows?.length) return res.status(404).json({ error: 'not_found' });
  
    const note = await createNote(acct.host, acct.token, p.data.text, {
      visibility: 'public',
      replyId: String(req.params.noteId),
    });
  
    // opcional: log de gamificação
    try {
      await sequelize.query(
        `insert into ideia_comentario (id, ideia_id, autor_usuario_id, misskey_nota_id, criado_em)
         values (gen_random_uuid(), $1, $2, $3, now())`,
        { bind: [String(req.params.id), userId, note.id] }
      );
    } catch {}
  
    return res.status(201).json({ commentId: note.id });
  });

/* ----------------------------------------------------
 * POST /ideias/:id/reactions   (reagir à ideia/coment.)
 * body: { reaction: string, targetNoteId?: string }
 * ---------------------------------------------------- */
const ReactionSchema = z.object({
    reaction: z.string().min(1),
    targetNoteId: z.string().optional(),
  });
  
  ideiasRouter.post('/:id([0-9a-fA-F-]{36})/reactions', async (req, res) => {
    const userId = uidFromCookie(req);
    if (!userId) return res.status(401).json({ error: 'unauthorized' });
  
    const p = ReactionSchema.safeParse(req.body);
    if (!p.success) return res.status(400).json({ error: 'invalid_body' });
  
    // pega a nota raiz caso não venha target (reação na ideia)
    const [rows]: any = await sequelize.query(
      `select misskey_nota_raiz_id from ideia where id=$1 limit 1`,
      { bind: [String(req.params.id)] }
    );
    const idea = rows?.[0];
    if (!idea) return res.status(404).json({ error: 'not_found' });
  
    const target = p.data.targetNoteId || idea.misskey_nota_raiz_id;
    if (!target) {
      // tenta espelhar a ideia, se necessário
      try {
        const m = await ensureIdeaMirrored(String(req.params.id));
        if (!p.data.targetNoteId) {
          // agora temos a raiz para reagir
          const acct0 = await getAccountAuth(userId);
          if (!acct0) return res.status(403).json({ error: 'no_misskey_account' });
          await reactToNote(acct0.host, acct0.token, m.noteId, p.data.reaction);
          return res.status(204).send();
        }
      } catch (e: any) {
        if (e?.code === 'author_no_token') return res.status(403).json({ error: 'author_no_token' });
        if (e?.message === 'not_found') return res.status(404).json({ error: 'not_found' });
        console.error('[ideias reactions ensureMirror] failed', e);
        return res.status(500).json({ error: 'mirror_failed' });
      }
    }
  
    const acct = await getAccountAuth(userId);
    if (!acct) return res.status(403).json({ error: 'no_misskey_account' });
  
    try {
      await reactToNote(acct.host, acct.token, p.data.targetNoteId || idea.misskey_nota_raiz_id, p.data.reaction);
      return res.status(204).send();
    } catch (e: any) {
      // caso o cliente do Misskey não trate ainda:
      const code = e?.data?.error?.code || e?.code;
      if (code === 'ALREADY_REACTED') return res.status(204).send(); // idempotente
      console.error('[reactions] failed', e);
      return res.status(500).json({ error: 'reaction_failed' });
    }
  });

/* -------------------------------------------------------
 * GET /ideias/:id/comments   (lista + autor + replies 1N)
 * ------------------------------------------------------- */
ideiasRouter.get('/:id([0-9a-fA-F-]{36})/comments', async (req, res) => {
    const userId = uidFromCookie(req);
    if (!userId) return res.status(401).json({ error: 'unauthorized' });
  
    const [rows]: any = await sequelize.query(
      `select misskey_nota_raiz_id from ideia where id=$1 limit 1`,
      { bind: [String(req.params.id)] }
    );
    const idea = rows?.[0];
    if (!idea) return res.status(404).json({ error: 'not_found' });
    if (!idea.misskey_nota_raiz_id) return res.json({ items: [] });
  
    const acct = await getAccountAuth(userId);
    if (!acct) return res.status(403).json({ error: 'no_misskey_account' });
  
    // helper para enriquecer com autor/reactions/myReaction
    const enrich = async (noteId: string) => {
      const n = await showNote(acct.host, acct.token, noteId);
      return {
        id: n.id,
        text: n.text ?? '',
        createdAt: n.createdAt ?? null,
        author: {
          name: n.user?.name ?? n.user?.username ?? null,
          username: n.user?.username ?? null,
          host: n.user?.host ?? null,
          avatarUrl: n.user?.avatarUrl ?? null,
        },
        stats: {
          reactions: n.reactions ?? {},
          myReaction: n.myReaction ?? null,
        },
      };
    };
  
    // 1) comentários diretos na ideia
    const parents = await listReplies(acct.host, acct.token, idea.misskey_nota_raiz_id, 50);
  
    // 2) enriquece pais e busca 1 nível de filhos
    const items = await Promise.all(
      parents.map(async (p: any) => {
        const parent = await enrich(p.id);
        const children = await listReplies(acct.host, acct.token, p.id, 50);
        const replies = await Promise.all(children.map((c: any) => enrich(c.id)));
        return { ...parent, replies };
      })
    );
  
    return res.json({ items });
  });
