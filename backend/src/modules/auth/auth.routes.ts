// src/modules/auth/auth.routes.ts
import { Router } from 'express';
import { z } from 'zod';
import sequelize from '../../core/db/sequelize';
import { MiAuthService, MisskeyUser } from './miauth.service';
import { MisskeyInviteService } from './invite.service';
import { env } from '../../core/config/env';
import { issueJwt, verifyJwt } from './jwt';

export const authRouter = Router();

const miauth = new MiAuthService();
const invite = new MisskeyInviteService();

// --------- HEALTH / ME / LOGOUT ----------
authRouter.get('/me', async (req, res) => {
  const token = (req as any).cookies?.session as string | undefined;
  if (!token) return res.status(401).json({ error: 'unauthorized' });

  const payload = verifyJwt(token);
  if (!payload?.sub) return res.status(401).json({ error: 'unauthorized' });

  const [rows]: any = await sequelize.query(
    `select u.id, u.nome, u.email, u.setor_id,
            s.slug as setor_slug, s.nome as setor_nome
       from usuario u
       left join setor s on s.id = u.setor_id
      where u.id = $1
      limit 1`,
    { bind: [payload.sub] }
  );

  const me = rows?.[0] ?? null;
  const needsOnboarding = !me || !me.nome || !me.email || !me.setor_id;

  res.json({
    user: me,
    needsOnboarding,
    // atalho útil para o front (navbar “Inovação” etc.)
    flags: { isInnovation: me?.setor_slug === 'inovacao' }
  });
});

authRouter.post('/logout', (_req, res) => {
  res.clearCookie('session');
  res.json({ ok: true });
});

// --------- FLUXO A: iniciar MiAuth "solto" (sem pendingUserId) ----------
authRouter.post('/misskey/start', async (req, res) => {
  const schema = z.object({ pendingUserId: z.string().uuid().optional() });
  const parsed = schema.safeParse(req.body);
  const pendingUserId = parsed.success ? parsed.data.pendingUserId : undefined;

  const { url, sessionId } = await miauth.createAuthUrl(pendingUserId);
  res.json({ url, sessionId });
});

// --------- CALLBACK MIAUTH ----------
authRouter.get('/misskey/callback', async (req, res) => {
  const sessionId = (req.query.session as string) || (req.query.sessionId as string);
  if (!sessionId) return res.status(400).json({ error: 'missing_session' });

  const result = await miauth.consumeSession(sessionId);
  if (!result) return res.status(400).json({ error: 'invalid_or_expired' });

  const u: MisskeyUser = result.user;
  let usuarioId: string | undefined = result.preferUsuarioId ?? undefined;

  // se não tem amarração prévia, tenta achar por conta_misskey
  if (!usuarioId) {
    const [found]: any = await sequelize.query(
      `select usuario_id from conta_misskey where misskey_user_id=$1 limit 1`,
      { bind: [u.id] }
    );
    usuarioId = found?.[0]?.usuario_id;
  }

  // se ainda não tem, cria usuario
  if (!usuarioId) {
    const [ins]: any = await sequelize.query(
      `insert into usuario (id, nome, email, ativo, criado_em)
       values (gen_random_uuid(), $1, null, true, now())
       returning id`,
      { bind: [u.name ?? u.username] }
    );
    usuarioId = ins?.[0]?.id;
  }

  const apiHostToSave =
  (u.host && u.host.trim()) || // remoto: vem com domínio
  env.MISSKEY_API_BASE_INTERNAL || // local: usamos a base interna para API
  env.MISSKEY_ORIGIN;

  await sequelize.query(
    `insert into conta_misskey (
      id, usuario_id, misskey_user_id, username, host, avatar_url, access_token, criado_em
    )
    values (
      gen_random_uuid(), $1, $2, $3, $4, $5, $6, now()
    )
    on conflict (misskey_user_id) do update
      set username      = excluded.username,
          host          = excluded.host,
          avatar_url    = excluded.avatar_url,
          usuario_id    = excluded.usuario_id,
          access_token  = excluded.access_token`,
    {
      bind: [
        usuarioId,
        u.id,
        u.username,
        apiHostToSave,               // <<< AQUI o host salvo passa a ser uma base de API válida
        u.avatarUrl ?? null,
        result.token,
      ],
    }
  );

  const jwt = issueJwt(usuarioId!);

  res.cookie('session', jwt, {
    httpOnly: true,
    sameSite: 'lax',
    secure: false,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  return res.redirect(`${env.APP_ORIGIN}/app`);
});

// --------- FLUXO B: iniciar cadastro (gera convite e retorna signupUrl) ----------
const SignupSchema = z.object({
  nome: z.string().min(1),
  email: z.string().email(),
  usernameDesejado: z.string().min(1).optional(), // opcional por enquanto
});

authRouter.post('/signup/start', async (req, res) => {
  const parsed = SignupSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'invalid_body' });

  const { nome, email } = parsed.data;

  try {
    // achar/ criar usuario por email
    const [rows]: any = await sequelize.query(
      `select id from usuario where email = $1 limit 1`,
      { bind: [email] }
    );
    let usuarioId = rows?.[0]?.id as string | undefined;

    if (!usuarioId) {
      const [ins]: any = await sequelize.query(
        `insert into usuario (id, nome, email, ativo, criado_em)
         values (gen_random_uuid(), $1, $2, true, now())
         returning id`,
        { bind: [nome, email] }
      );
      usuarioId = ins?.[0]?.id;
    }

    // gerar convite no Misskey
    const created = await invite.createInvite({
      usosMaximos: 1,
      criadoPorUsuarioId: usuarioId,
    });

    if (!Array.isArray(created) || !created.length) {
      return res.status(500).json({ error: 'invite_failed' });
    }

    const code = created[0].code;
    const signupUrl = `${env.MISSKEY_ORIGIN}/signup?invite=${encodeURIComponent(code)}`;

    return res.json({ pendingUserId: usuarioId, inviteCode: code, signupUrl });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'signup_start_failed' });
  }
});

// --------- ADMIN: convite avulso (já tinha) ----------
authRouter.post('/misskey/invite', async (req, res) => {
  const key = req.header('x-admin-key')?.trim();
  if (key !== env.ADMIN_API_KEY) return res.status(403).json({ error: 'forbidden' });

  const { usosMaximos, expiraEm, vinculadoEmail, criadoPorUsuarioId } = req.body ?? {};
  try {
    const result = await invite.createInvite({
      usosMaximos,
      expiraEm,
      vinculadoEmail,
      criadoPorUsuarioId,
    });
    res.json(result);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'invite_failed' });
  }
});
