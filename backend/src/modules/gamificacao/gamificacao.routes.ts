// src/modules/gamificacao/gamificacao.routes.ts
import { Router } from "express";
import { z } from "zod";
import sequelize from "../../core/db/sequelize";
import { verifyJwt } from "../auth/jwt";

export const gamificacaoRouter = Router();

function uidFromCookie(req: any): string | null {
  const token = req.cookies?.session as string | undefined;
  const payload = token ? verifyJwt(token) : null;
  return payload?.sub ?? null;
}

/** helper: checa se uma tabela existe (pra "iniciativa" ser opcional) */
async function tableExists(name: string): Promise<boolean> {
  const [rows]: any = await sequelize.query(
    `select to_regclass($1) as t`, { bind: [`public.${name}`] }
  );
  return !!rows?.[0]?.t;
}

/* -----------------------------------------------------------
 * GET /gamificacao/me/achievements
 * Conquistas pessoais básicas (primeira ideia, iniciativa, comentário, like)
 * ----------------------------------------------------------- */
gamificacaoRouter.get("/me/achievements", async (req, res) => {
  const userId = uidFromCookie(req);
  if (!userId) return res.status(401).json({ error: "unauthorized" });

  const hasIniciativa = await tableExists("iniciativa");

  const [[ideaRow]]: any = await sequelize.query(
    `select min(criado_em) as unlocked_at from ideia where autor_usuario_id=$1`,
    { bind: [userId] }
  );
  const [[commentRow]]: any = await sequelize.query(
    `select min(criado_em) as unlocked_at from ideia_comentario where autor_usuario_id=$1`,
    { bind: [userId] }
  );

  // primeira iniciativa é opcional (se a tabela existir)
  let initUnlockedAt: Date | null = null;
  if (hasIniciativa) {
    const [[initRow]]: any = await sequelize.query(
      `select min(criado_em) as unlocked_at from iniciativa where autor_usuario_id=$1`,
      { bind: [userId] }
    );
    initUnlockedAt = initRow?.unlocked_at ?? null;
  }

  // primeiro like (ideia ou comentário) vem da tabela local de reações
  const [[likeRow]]: any = await sequelize.query(
    `select min(criado_em) as unlocked_at from ideia_reacao where autor_usuario_id=$1`,
    { bind: [userId] }
  );

  const achievements = [
    {
      id: "first_idea",
      title: "Primeira ideia!",
      description: "Você publicou sua primeira ideia no fórum 🎉",
      unlockedAt: ideaRow?.unlocked_at ?? null,
      icon: "🏆",
    },
    {
      id: "first_comment",
      title: "Primeiro comentário",
      description: "Você comentou em uma ideia pela primeira vez 💬",
      unlockedAt: commentRow?.unlocked_at ?? null,
      icon: "💬",
    },
  ];

  if (hasIniciativa) {
    achievements.push({
      id: "first_initiative",
      title: "Primeira iniciativa",
      description: "Você submeteu sua primeira iniciativa 🚀",
      unlockedAt: initUnlockedAt ?? null,
      icon: "🚀",
    });
  }

  achievements.push({
    id: "first_like",
    title: "Primeiro like",
    description: "Você curtiu uma ideia/comentário pela primeira vez ❤️",
    unlockedAt: likeRow?.unlocked_at ?? null,
    icon: "❤️",
  });

  res.json({ achievements });
});

/* -----------------------------------------------------------
 * GET /gamificacao/top-ideas?limit=6&weightComment=2
 * Retorna ideias mais relevantes (likes + comentários*W)
 * ----------------------------------------------------------- */
gamificacaoRouter.get("/top-ideas", async (req, res) => {
  const Params = z.object({
    limit: z.coerce.number().min(1).max(50).optional().default(6),
    weightComment: z.coerce.number().min(1).max(10).optional().default(2),
  });
  const p = Params.parse(req.query);

  const [rows]: any = await sequelize.query(
    `
    with curtidas as (
      select ideia_id, count(*)::int as likes
        from ideia_reacao
       group by ideia_id
    ),
    comentarios as (
      select ideia_id, count(*)::int as comments
        from ideia_comentario
       group by ideia_id
    )
    select
      i.id,
      i.titulo,
      i.descricao,
      coalesce(cu.likes, 0) as likes,
      coalesce(co.comments, 0) as comments,
      (coalesce(cu.likes, 0) + coalesce(co.comments, 0) * $1)::int as score,
      u.nome as autor_nome,
      cm.username as autor_username,
      cm.avatar_url as autor_avatar_url
    from ideia i
    left join curtidas   cu on cu.ideia_id = i.id
    left join comentarios co on co.ideia_id = i.id
    join usuario u on u.id = i.autor_usuario_id
    left join conta_misskey cm on cm.usuario_id = u.id
    order by score desc, i.criado_em desc
    limit $2
    `,
    { bind: [p.weightComment, p.limit] }
  );

  res.json({
    items: rows.map((r: any) => ({
      id: r.id,
      title: r.titulo,
      description: r.descricao || "",
      stats: { likes: r.likes, comments: r.comments, score: r.score },
      author: {
        name: r.autor_nome || null,
        username: r.autor_username || null,
        avatarUrl: r.autor_avatar_url || null,
      },
    })),
  });
});

/* -----------------------------------------------------------
 * GET /gamificacao/ranking?limit=5
 * Ranking por contribuições (ideias + iniciativas + comentários)
 * ----------------------------------------------------------- */
gamificacaoRouter.get("/ranking", async (req, res) => {
  const userId = uidFromCookie(req);
  if (!userId) return res.status(401).json({ error: "unauthorized" });

  const Params = z.object({
    limit: z.coerce.number().min(1).max(100).optional().default(5),
  });
  const p = Params.parse(req.query);

  const hasIniciativa = await tableExists("iniciativa");

  // monta a parte de iniciativas dinamicamente
  const iniciativasCTE = hasIniciativa
    ? `, iniciativas as (
         select autor_usuario_id as uid, count(*)::int as iniciativas
           from iniciativa
          group by autor_usuario_id
       )`
    : "";

  const iniciativasJoin = hasIniciativa
    ? `left join iniciativas ni on ni.uid = u.id`
    : "";

  const iniciativasSelect = hasIniciativa ? `coalesce(ni.iniciativas, 0)` : `0`;

  const [top]: any = await sequelize.query(
    `
    with
      ideias as (
        select autor_usuario_id as uid, count(*)::int as ideias
          from ideia
         group by autor_usuario_id
      ),
      comentarios as (
        select autor_usuario_id as uid, count(*)::int as comentarios
          from ideia_comentario
         group by autor_usuario_id
      )
      ${iniciativasCTE},
      contrib as (
        select
          u.id as user_id,
          coalesce(i.ideias, 0) as ideias,
          ${iniciativasSelect} as iniciativas,
          coalesce(c.comentarios, 0) as comentarios,
          (coalesce(i.ideias,0) + ${iniciativasSelect} + coalesce(c.comentarios,0))::int as pontos,
          u.nome,
          cm.username,
          cm.avatar_url
        from usuario u
        left join ideias i on i.uid = u.id
        left join comentarios c on c.uid = u.id
        ${iniciativasJoin}
        left join conta_misskey cm on cm.usuario_id = u.id
      ),
      ranked as (
        select
          *,
          rank() over (order by pontos desc, nome asc) as pos
        from contrib
      )
    select *
      from ranked
     order by pos asc
     limit $1
    `,
    { bind: [p.limit] }
  );

  const [[me]]: any = await sequelize.query(
    `
    with
      ideias as (
        select autor_usuario_id as uid, count(*)::int as ideias
          from ideia
         group by autor_usuario_id
      ),
      comentarios as (
        select autor_usuario_id as uid, count(*)::int as comentarios
          from ideia_comentario
         group by autor_usuario_id
      )
      ${iniciativasCTE},
      contrib as (
        select
          u.id as user_id,
          coalesce(i.ideias, 0) as ideias,
          ${iniciativasSelect} as iniciativas,
          coalesce(c.comentarios, 0) as comentarios,
          (coalesce(i.ideias,0) + ${iniciativasSelect} + coalesce(c.comentarios,0))::int as pontos,
          u.nome
        from usuario u
        left join ideias i on i.uid = u.id
        left join comentarios c on c.uid = u.id
        ${iniciativasJoin}
      ),
      ranked as (
        select
          *,
          rank() over (order by pontos desc, nome asc) as pos
        from contrib
      )
    -- AQUI É A MUDANÇA: usar a COLUNA 'iniciativas' já presente em 'ranked'
    select pos, pontos, ideias, iniciativas, comentarios
      from ranked
     where user_id = $1
     limit 1
    `,
    { bind: [userId] }
  );

  res.json({
    ranking: top.map((r: any) => ({
      userId: r.user_id,
      name: r.nome,
      username: r.username,
      avatarUrl: r.avatar_url,
      points: r.pontos,
      breakdown: {
        ideas: r.ideias,
        initiatives: r.iniciativas,
        comments: r.comentarios,
      },
      position: r.pos,
    })),
    me: me
      ? {
          position: me.pos,
          points: me.pontos,
          breakdown: {
            ideas: me.ideias,
            initiatives: me.iniciativas,
            comments: me.comentarios,
          },
        }
      : null,
  });
});
