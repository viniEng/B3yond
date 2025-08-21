import { Router } from 'express';
import { z } from 'zod';
import sequelize from '../../core/db/sequelize';
import { verifyJwt } from '../auth/jwt';

export const iniciativasRouter = Router();

const CreateSchema = z.object({
  titulo: z.string().min(1),
  descricao: z.string().optional().default(''),
  objetivo: z.string().optional().default(''),
  justificativa: z.string().optional().default(''),
  stakeholders: z.string().optional().default(''),
  prazo: z.string().optional().default(''),
  orcamento: z.string().optional().default(''),
  kpis: z.string().optional().default(''),
  inspiracoes: z.string().optional().default(''),
  categoria: z.string().optional().default(''),
});

// middlewarezinho simples de auth por cookie
function getUserIdFromCookie(req: any): string | null {
  const token = req.cookies?.session as string | undefined;
  const payload = token ? verifyJwt(token) : null;
  return payload?.sub ?? null;
}

// POST /iniciativas  (criar)
iniciativasRouter.post('/', async (req, res) => {
  const userId = getUserIdFromCookie(req);
  if (!userId) return res.status(401).json({ error: 'unauthorized' });

  const parsed = CreateSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'invalid_body' });

  const b = parsed.data;

  const [rows]: any = await sequelize.query(
    `
    insert into iniciativa
      (id, titulo, descricao, autor_usuario_id, status, criado_em, atualizado_em,
       objetivo, justificativa, stakeholders, prazo, orcamento, kpis, inspiracoes, categoria)
    values
      (gen_random_uuid(), $1, $2, $3, 'nova', now(), now(),
       $4, $5, $6, $7, $8, $9, $10, $11)
    returning id
    `,
    {
      bind: [
        b.titulo, b.descricao, userId,
        b.objetivo, b.justificativa, b.stakeholders, b.prazo, b.orcamento,
        b.kpis, b.inspiracoes, b.categoria,
      ],
    }
  );

  return res.status(201).json({ id: rows?.[0]?.id });
});

iniciativasRouter.patch('/:id([0-9a-fA-F-]{36})/status', async (req, res) => {
  const userId = getUserIdFromCookie(req);
  if (!userId) return res.status(401).json({ error: 'unauthorized' });

  const schema = z.object({
    status: z.enum(['em_triagem','em_andamento','concluida','arquivada','rascunho'])
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'invalid_body' });

  const id = String(req.params.id);

  const [rows]: any = await sequelize.query(
    `update iniciativa
       set status=$1, atualizado_em=now()
     where id=$2 and autor_usuario_id=$3
     returning id`,
    { bind: [parsed.data.status, id, userId] }
  );

  if (!rows?.length) return res.status(404).json({ error: 'not_found_or_forbidden' });
  return res.json({ ok: true });
});


// GET /iniciativas/mine  (lista do autor)

iniciativasRouter.get('/mine', async (req, res) => {
  const userId = getUserIdFromCookie(req);
  if (!userId) return res.status(401).json({ error: 'unauthorized' });

  const q = (req.query.q as string | undefined)?.trim();
  const statuses = ((req.query.statuses as string | undefined)?.split(',') || [])
    .filter(Boolean);
  const categories = ((req.query.categories as string | undefined)?.split(',') || [])
    .filter(Boolean);
  const from = (req.query.from as string | undefined)?.trim();
  const to = (req.query.to as string | undefined)?.trim();
  const page = Math.max(1, parseInt((req.query.page as string) || '1', 10));
  const pageSize = Math.min(50, Math.max(1, parseInt((req.query.pageSize as string) || '20', 10)));
  const offset = (page - 1) * pageSize;

  // monta WHERE dinâmico
  const where: string[] = ['i.autor_usuario_id = $1'];
  const bind: any[] = [userId];

  if (q) {
    where.push(`(i.titulo ILIKE $${bind.length + 1} OR i.descricao ILIKE $${bind.length + 1}
                 OR i.objetivo ILIKE $${bind.length + 1} OR i.justificativa ILIKE $${bind.length + 1})`);
    bind.push(`%${q}%`);
  }
  if (statuses.length) {
    where.push(`i.status = ANY($${bind.length + 1})`);
    bind.push(statuses);
  }
  if (categories.length) {
    where.push(`i.categoria = ANY($${bind.length + 1})`);
    bind.push(categories);
  }
  if (from) {
    where.push(`i.criado_em >= $${bind.length + 1}`);
    bind.push(new Date(from));
  }
  if (to) {
    // inclui o dia todo
    where.push(`i.criado_em <= $${bind.length + 1}`);
    bind.push(new Date(to));
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const [rows]: any = await sequelize.query(
    `
    SELECT
      i.id,
      i.titulo,
      i.descricao,
      i.status,
      i.categoria,
      i.criado_em,
      u.nome AS autor_nome,
      cm.username AS autor_username,
      cm.host AS autor_host,
      cm.avatar_url AS autor_avatar_url
    FROM iniciativa i
    JOIN usuario u ON u.id = i.autor_usuario_id
    LEFT JOIN conta_misskey cm ON cm.usuario_id = u.id
    ${whereSql}
    ORDER BY i.criado_em DESC
    LIMIT $${bind.length + 1} OFFSET $${bind.length + 2};
    `,
    { bind: [...bind, pageSize, offset] }
  );

  // total (para paginação)
  const [countRows]: any = await sequelize.query(
    `SELECT COUNT(*)::int AS total FROM iniciativa i ${whereSql};`,
    { bind }
  );

  res.json({
    items: (rows || []).map((r: any) => ({
      id: r.id,
      title: r.titulo,
      description: r.descricao || '',
      status: r.status,
      category: r.categoria || null,
      createdAt: r.criado_em,
      author: {
        name: r.autor_nome,
        username: r.autor_username,
        host: r.autor_host,
        avatarUrl: r.autor_avatar_url,
      },
    })),
    total: countRows?.[0]?.total ?? 0,
    page,
    pageSize,
  });
});


// GET /iniciativas  (feed geral com filtros)
iniciativasRouter.get('/', async (req, res) => {
  const userId = getUserIdFromCookie(req);
  if (!userId) return res.status(401).json({ error: 'unauthorized' });

  const q = (req.query.q as string | undefined)?.trim();
  const statuses = ((req.query.statuses as string | undefined)?.split(',') || []).filter(Boolean);
  const categories = ((req.query.categories as string | undefined)?.split(',') || []).filter(Boolean);
  const from = (req.query.from as string | undefined)?.trim();
  const to = (req.query.to as string | undefined)?.trim();
  const page = Math.max(1, parseInt((req.query.page as string) || '1', 10));
  const pageSize = Math.min(50, Math.max(1, parseInt((req.query.pageSize as string) || '20', 10)));
  const offset = (page - 1) * pageSize;

  // Visibilidade mínima: ver tudo que NÃO é rascunho; ver seus próprios rascunhos
  const where: string[] = [`(i.status <> 'rascunho' OR i.autor_usuario_id = $1)`];
  const bind: any[] = [userId];

  if (q) {
    where.push(`(i.titulo ILIKE $${bind.length + 1} OR i.descricao ILIKE $${bind.length + 1}
                 OR i.objetivo ILIKE $${bind.length + 1} OR i.justificativa ILIKE $${bind.length + 1})`);
    bind.push(`%${q}%`);
  }
  if (statuses.length) {
    where.push(`i.status = ANY($${bind.length + 1})`);
    bind.push(statuses);
  }
  if (categories.length) {
    where.push(`i.categoria = ANY($${bind.length + 1})`);
    bind.push(categories);
  }
  if (from) {
    where.push(`i.criado_em >= $${bind.length + 1}`);
    bind.push(new Date(from));
  }
  if (to) {
    where.push(`i.criado_em <= $${bind.length + 1}`);
    bind.push(new Date(to));
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const [rows]: any = await sequelize.query(
    `
    SELECT
      i.id,
      i.titulo,
      i.descricao,
      i.status,
      i.categoria,
      i.criado_em,
      u.nome AS autor_nome,
      cm.username AS autor_username,
      cm.host AS autor_host,
      cm.avatar_url AS autor_avatar_url
    FROM iniciativa i
    JOIN usuario u ON u.id = i.autor_usuario_id
    LEFT JOIN conta_misskey cm ON cm.usuario_id = u.id
    ${whereSql}
    ORDER BY i.criado_em DESC
    LIMIT $${bind.length + 1} OFFSET $${bind.length + 2};
    `,
    { bind: [...bind, pageSize, offset] }
  );

  const [countRows]: any = await sequelize.query(
    `SELECT COUNT(*)::int AS total FROM iniciativa i
     JOIN usuario u ON u.id = i.autor_usuario_id
     LEFT JOIN conta_misskey cm ON cm.usuario_id = u.id
     ${whereSql};`,
    { bind }
  );

  res.json({
    items: (rows || []).map((r: any) => ({
      id: r.id,
      title: r.titulo,
      description: r.descricao || '',
      status: r.status,
      category: r.categoria || null,
      createdAt: r.criado_em,
      author: {
        name: r.autor_nome,
        username: r.autor_username,
        host: r.autor_host,
        avatarUrl: r.autor_avatar_url,
      },
    })),
    total: countRows?.[0]?.total ?? 0,
    page,
    pageSize,
  });
});


const SELECT_COLS = `
  id, titulo, descricao, autor_usuario_id, status, criado_em, atualizado_em,
  objetivo, justificativa, stakeholders, prazo, orcamento, kpis, inspiracoes, categoria
`;

iniciativasRouter.get('/:id([0-9a-fA-F-]{36})', async (req, res) => {
  const userId = getUserIdFromCookie(req);
  if (!userId) return res.status(401).json({ error: 'unauthorized' });

  const id = String(req.params.id);
  try {
    const [rows]: any = await sequelize.query(
      `select ${SELECT_COLS} from iniciativa where id=$1 limit 1`,
      { bind: [id] }
    );
    const item = rows?.[0];
    if (!item) return res.status(404).json({ error: 'not_found' });

    // protege rascunhos de terceiros
    if (item.status === 'rascunho' && item.autor_usuario_id !== userId) {
      return res.status(404).json({ error: 'not_found' });
    }

    return res.json({
      item: {
        id: item.id,
        title: item.titulo,
        description: item.descricao ?? '',
        status: item.status,
        category: item.categoria ?? null,
        createdAt: item.criado_em,
        objetivo: item.objetivo ?? '',
        justificativa: item.justificativa ?? '',
        stakeholders: item.stakeholders ?? '',
        prazo: item.prazo ?? '',
        orcamento: item.orcamento ?? '',
        kpis: item.kpis ?? '',
        inspiracoes: item.inspiracoes ?? '',
      },
    });
  } catch (err) {
    console.error('[iniciativas GET/:id] failed', err);
    return res.status(500).json({ error: 'db_error' });
  }
});
