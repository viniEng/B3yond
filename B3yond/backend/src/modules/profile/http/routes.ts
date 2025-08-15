import { Router } from 'express';
import { verifyJwt } from '../../auth/jwt';
import sequelize from '../../../core/db/sequelize';

export const profileRouter = Router();

function authUserId(req: any): string | null {
  const token = req.cookies?.session as string | undefined;
  const payload = token ? verifyJwt(token) : null;
  return payload?.sub ?? null;
}

// Opções para o formulário (setores)
profileRouter.get('/options', async (_req, res) => {
  const [rows]: any = await sequelize.query(
    'select id, nome, slug from setor order by nome asc'
  );
  res.json({ setores: rows ?? [] });
});

// Ler meu perfil
profileRouter.get('/', async (req, res) => {
  const uid = authUserId(req);
  if (!uid) return res.status(401).json({ error: 'unauthorized' });

  const [rows]: any = await sequelize.query(
    'select id, nome, email, setor_id from usuario where id=$1 limit 1',
    { bind: [uid] }
  );
  res.json({ profile: rows?.[0] ?? null });
});

// Atualizar meu perfil
profileRouter.post('/', async (req, res) => {
  const uid = authUserId(req);
  if (!uid) return res.status(401).json({ error: 'unauthorized' });

  const { nome, email, setorId } = req.body ?? {};
  if (!nome || !email) return res.status(400).json({ error: 'invalid_body' });

  try {
    await sequelize.query(
      `update usuario
         set nome=$2, email=$3, setor_id=$4
       where id=$1`,
      { bind: [uid, nome, email, setorId ?? null] }
    );

    const [rows]: any = await sequelize.query(
      'select id, nome, email, setor_id from usuario where id=$1 limit 1',
      { bind: [uid] }
    );
    res.json({ ok: true, profile: rows?.[0] ?? null });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'update_failed' });
  }
});
