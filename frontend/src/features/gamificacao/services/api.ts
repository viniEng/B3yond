// features/gamificacao/services/api.ts
import { api } from "../../../shared/http/client";

/** ========= Conquistas ========= */
export type Achievement = {
  key: string;
  title: string;
  description: string;
  achieved: boolean;
  achievedAt: string | null;
  progress?: { current: number; target: number } | null;
  icon?: string | null;
};

type RawAchievement = {
  id?: string;
  key?: string;
  title?: string;
  description?: string;
  unlockedAt?: string | null;
  achievedAt?: string | null;
  achieved?: boolean;
  progress?: { current: number; target: number } | null;
  icon?: string | null;
};

function normalize(raw: RawAchievement, idx: number): Achievement {
  const achievedAt = (raw.unlockedAt ?? raw.achievedAt ?? null) as string | null;
  const achieved =
    typeof raw.achieved === "boolean" ? raw.achieved : Boolean(achievedAt);

  return {
    key: String(raw.id ?? raw.key ?? `achv_${idx}`),
    title: raw.title ?? "",
    description: raw.description ?? "",
    achieved,
    achievedAt,
    progress: raw.progress ?? null,
    icon: raw.icon ?? null,
  };
}

export async function obterMinhasConquistas(): Promise<Achievement[]> {
  const res = await api.get<any>("/gamification/me/achievements");
  const list: RawAchievement[] = Array.isArray(res)
    ? res
    : res?.achievements ?? res?.items ?? [];
  return (Array.isArray(list) ? list : []).map(normalize);
}

/** ========= Ideias mais relevantes ========= */
export type TopIdea = {
  id: string;
  title: string;
  description: string;
  author: {
    name: string | null;
    username: string | null;
    avatarUrl: string | null;
  };
  stats: { likes: number; comments: number; score: number };
};

export async function listarTopIdeias(limit = 6, weightComment = 2) {
  const qs = new URLSearchParams({
    limit: String(limit),
    weightComment: String(weightComment), // <-- nome que o back espera
  });
  const r = await api.get<{ items: TopIdea[] }>(
    `/gamification/top-ideas?${qs.toString()}`
  );
  return r.items ?? [];
}

/** ========= Ranking por contribuições ========= */
export type RankingItem = {
  userId: string;
  name: string | null;
  username: string | null;
  avatarUrl: string | null;
  points: number;
  breakdown: { ideas: number; initiatives: number; comments: number };
  position: number;
};

export type RankingResponse = {
  ranking: RankingItem[];
  me: {
    position: number;
    points: number;
    breakdown: { ideas: number; initiatives: number; comments: number };
  } | null;
};

export async function listarRankingContribuicoes(limit = 5): Promise<RankingResponse> {
  return api.get<RankingResponse>(`/gamification/ranking?limit=${limit}`);
}
