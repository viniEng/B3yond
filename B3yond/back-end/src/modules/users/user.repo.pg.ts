// backend/src/modules/users/user.repo.pg.ts
import { pool } from '../../core/db/db';

export type LocalUser = {
  id: string;
  nome: string;
  email: string | null;
  ativo: boolean;
  misskeyUserId: string;
  misskeyUsername: string;
  misskeyHost: string | null;
  avatarUrl: string | null;
};

export class UsersRepoPg {
  async findByMisskeyId(misskeyUserId: string): Promise<LocalUser | undefined> {
    const row = await pool
      .query(
        `select u.id, u.nome, u.email, u.ativo,
                cm.misskey_user_id, cm.username as misskey_username, cm.host as misskey_host, cm.avatar_url
         from conta_misskey cm
         join usuario u on u.id = cm.usuario_id
         where cm.misskey_user_id = $1`,
        [misskeyUserId]
      )
      .then(r => r.rows[0]);
    if (!row) return undefined;
    return {
      id: row.id,
      nome: row.nome,
      email: row.email,
      ativo: row.ativo,
      misskeyUserId: row.misskey_user_id,
      misskeyUsername: row.misskey_username,
      misskeyHost: row.misskey_host,
      avatarUrl: row.avatar_url,
    };
  }

  async createFromMisskey(input: {
    nome: string;
    email: string | null;
    misskeyUserId: string;
    misskeyUsername: string;
    misskeyHost: string | null;
    avatarUrl: string | null;
  }): Promise<LocalUser> {
    const client = await pool.connect();
    try {
      await client.query('begin');
      const u = await client.query(
        `insert into usuario (nome, email) values ($1,$2) returning id, nome, email, ativo`,
        [input.nome, input.email]
      );
      const usuarioId = u.rows[0].id;

      await client.query(
        `insert into conta_misskey (usuario_id, misskey_user_id, username, host, avatar_url)
         values ($1,$2,$3,$4,$5)`,
        [usuarioId, input.misskeyUserId, input.misskeyUsername, input.misskeyHost, input.avatarUrl]
      );

      await client.query('commit');

      return {
        id: usuarioId,
        nome: u.rows[0].nome,
        email: u.rows[0].email,
        ativo: u.rows[0].ativo,
        misskeyUserId: input.misskeyUserId,
        misskeyUsername: input.misskeyUsername,
        misskeyHost: input.misskeyHost,
        avatarUrl: input.avatarUrl,
      };
    } catch (e) {
      await client.query('rollback');
      throw e;
    } finally {
      client.release();
    }
  }
}
