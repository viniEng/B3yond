// src/modules/auth/miauth.service.ts
import axios from 'axios';
import { randomUUID } from 'crypto';
import sequelize from '../../core/db/sequelize';
import { env } from '../../core/config/env';

export type MisskeyUser = {
  id: string;
  username: string;
  host?: string | null;
  name?: string | null;
  avatarUrl?: string | null;
};

export class MiAuthService {
  async createAuthUrl(usuarioId?: string) {
    const sessionId = randomUUID().replace(/-/g, '');
    const callback = `${env.API_ORIGIN}/auth/misskey/callback`;

    // Lê do .env e garante UMA string "a,b,c"
    const permsCsv = String(env.MIAPP_PERMISSIONS || '')
      .split(/[,\s]+/)
      .filter(Boolean)
      .join(',');

    const url =
      `${env.MISSKEY_ORIGIN}/miauth/${sessionId}` +
      `?name=${encodeURIComponent(env.MIAPP_NAME)}` +
      (env.MIAPP_ICON ? `&icon=${encodeURIComponent(env.MIAPP_ICON)}` : '') +
      `&callback=${encodeURIComponent(callback)}` +
      (permsCsv ? `&permission=${encodeURIComponent(permsCsv)}` : '');

    console.log('[MiAuth] permission CSV =>', permsCsv);
    console.log('[MiAuth] URL =>', url);

    const exp = new Date(Date.now() + 10 * 60 * 1000);
    await sequelize.query(
      `insert into sessao_miauth (session_id, status, expira_em, usuario_id)
       values ($1, 'pendente', $2, $3)`,
      { bind: [sessionId, exp, usuarioId ?? null] }
    );

    return { url, sessionId };
  }

  async consumeSession(sessionId: string): Promise<{
    token: string;
    user: MisskeyUser;
    preferUsuarioId?: string | null;
  } | null> {
    const [rows]: any = await sequelize.query(
      `select session_id, status, expira_em, usuario_id
         from sessao_miauth
        where session_id=$1
        limit 1`,
      { bind: [sessionId] }
    );
    const row = rows?.[0];
    if (!row) return null;
    if (row.status !== 'pendente') return null;
    if (new Date(row.expira_em).getTime() < Date.now()) {
      await sequelize.query(
        `update sessao_miauth set status='expirado' where session_id=$1`,
        { bind: [sessionId] }
      );
      return null;
    }

    // usa endpoint interno p/ falar com o Misskey
    const endpoint = `${env.MISSKEY_API_BASE_INTERNAL}/api/miauth/${sessionId}/check`;
    const res = await axios.post(endpoint, {}, { timeout: 10_000 }).then(r => r.data).catch(() => null);
    if (!res?.ok) return null;

    await sequelize.query(
      `update sessao_miauth
          set status='consumido',
              misskey_user_id=$2
        where session_id=$1`,
      { bind: [sessionId, res.user?.id ?? null] }
    );

    return {
      token: res.token,
      user: res.user as MisskeyUser,
      preferUsuarioId: row.usuario_id ?? null,
    };
  }
}
