import { api } from "../../../shared/http/client";

/** Shape usado no app (o que seus componentes esperam) */
export type Achievement = {
  key: string;
  title: string;
  description: string;
  achieved: boolean;
  achievedAt: string | null;
  progress?: { current: number; target: number } | null;
  icon?: string | null;
};

/** Shape que pode vir do backend (flexível) */
type RawAchievement = {
  id?: string;
  key?: string;
  title?: string;
  description?: string;
  unlockedAt?: string | null; // nome usado no seu backend
  achievedAt?: string | null; // fallback
  achieved?: boolean;         // fallback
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

/** GET /gamification/me/achievements  -> sempre devolve Achievement[] */
export async function obterMinhasConquistas(): Promise<Achievement[]> {
  const res = await api.get<any>("/gamification/me/achievements");

  // aceita { achievements: [...] } ou { items: [...] } ou um array direto
  const list: RawAchievement[] = Array.isArray(res)
    ? res
    : res?.achievements ?? res?.items ?? [];

  return (Array.isArray(list) ? list : []).map(normalize);
}
