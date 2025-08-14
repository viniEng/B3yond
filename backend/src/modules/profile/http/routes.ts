// src/modules/profile/profile.routes.ts
import { Router } from 'express';
import { z } from 'zod';
import sequelize from '../../../core/db/sequelize';
import { verifyJwt } from '../../auth/jwt';

export const profileRouter = Router();

/** Lê o userId do cookie "session" (JWT). */
function getUserIdFromReq(req: any): string | null {
  const token: string | undefined = req?.cookies?.session;
  if (!token) return null;
  const payload = verifyJwt(token);
  return payload?.sub ?? null;
}

/** GET /profile  -> { profile }  */
profileRouter.get('/profile', async (req, res) => {
  const userId = getUserIdFromReq(req);
  if (!userId) return res.status(401).json({ error: 'unauthorized' });

  const [rows]: any = await sequelize.query(
    `select id, nome, email, setor_id
       from usuario
      where id = $1
      limit 1`,
    { bind: [userId] }
  );

  const row = rows?.[0] ?? null;
  const profile = row
    ? {
        id: row.id as string,
        nome: row.nome as string,
        email: (row.email ?? null) as string | null,
        setorId: (row.setor_id ?? null) as string | null,
      }
    : null;

  res.json({ profile });
});

/** GET /profile/options  -> { sectors: {id,nome,slug}[] } */
profileRouter.get('/profile/options', async (_req, res) => {
  const [rows]: any = await sequelize.query(
    `select id, nome, slug
       from setor
      order by nome asc`
  );
  res.json({ sectors: rows ?? [] });
});

/** POST /profile  { nome, email, setorId } -> { profile } */
const SaveSchema = z.object({
  nome: z.string().min(1),
  email: z.string().email(),
  setorId: z.string().uuid().nullable().optional(),
});

profileRouter.post('/profile', async (req, res) => {
  const userId = getUserIdFromReq(req);
  if (!userId) return res.status(401).json({ error: 'unauthorized' });

  const parsed = SaveSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'invalid_body' });

  const { nome, email, setorId } = parsed.data;

  // (Opcional) valida se setor existe quando informado
  if (setorId) {
    const [sRows]: any = await sequelize.query(
      `select id from setor where id = $1 limit 1`,
      { bind: [setorId] }
    );
    if (!sRows?.[0]) return res.status(400).json({ error: 'invalid_sector' });
  }

  const [rows]: any = await sequelize.query(
    `update usuario
        set nome = $1,
            email = $2,
            setor_id = $3
      where id = $4
      returning id, nome, email, setor_id`,
    { bind: [nome.trim(), email.trim(), setorId ?? null, userId] }
  );

  const row = rows?.[0];
  const profile = {
    id: row.id as string,
    nome: row.nome as string,
    email: (row.email ?? null) as string | null,
    setorId: (row.setor_id ?? null) as string | null,
  };

  res.json({ profile });
});
