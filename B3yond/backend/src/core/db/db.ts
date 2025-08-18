import { Pool } from 'pg';
import { env } from '../config/env';


export const pool = new Pool({
  host: env.POSTGRES_HOST,
  port: env.POSTGRES_PORT,
  user: env.POSTGRES_USER,
  password: env.POSTGRES_PASSWORD,
  database: env.POSTGRES_DB,
});

export async function ensureLoginTables() {
  await pool.query(`
  create table if not exists usuario (
    id uuid primary key default gen_random_uuid(),
    nome text not null,
    email text,
    ativo boolean not null default true,
    criado_em timestamptz not null default now()
  );

  create table if not exists conta_misskey (
    id uuid primary key default gen_random_uuid(),
    usuario_id uuid not null references usuario(id) on delete cascade,
    misskey_user_id text not null unique,
    username text not null,
    host text,
    avatar_url text,
    criado_em timestamptz not null default now()
  );

  create table if not exists convite_misskey (
    id uuid primary key default gen_random_uuid(),
    codigo text not null unique,
    url text not null,
    criado_por_usuario_id uuid,
    usos_maximos int,
    usos_atual int not null default 0,
    expira_em timestamptz,
    vinculado_email text,
    status text not null default 'emitido', -- emitido|utilizado|expirado|cancelado
    criado_em timestamptz not null default now(),
    utilizado_por_usuario_id uuid,
    utilizado_em timestamptz
  );

  create table if not exists sessao_miauth (
    id uuid primary key default gen_random_uuid(),
    session_id text not null unique,
    status text not null default 'pendente', -- pendente|consumido|expirado
    criado_em timestamptz not null default now(),
    expira_em timestamptz not null,
    misskey_user_id text,
    usuario_id uuid references usuario(id) on delete set null
  );
  `);
}
