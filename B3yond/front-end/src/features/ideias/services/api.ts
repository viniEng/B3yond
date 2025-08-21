import { api } from "../../../shared/http/client";

export type IdeaListItem = {
  id: string;
  title: string;
  description: string;
  category: string | null;
  createdAt: string;
  misskey: { noteId: string | null; url: string | null };
  author: {
    name: string | null;
    username: string | null;
    host: string | null;
    avatarUrl: string | null;
  };
  // opcionalmente presente quando includeStats=true
  stats?: { replies: number; reactions: Record<string, number> };
};

export type IdeaDetail = IdeaListItem;

export type ListIdeasParams = {
  q?: string;
  categories?: string[];
  from?: string;   // "YYYY-MM-DD"
  to?: string;     // "YYYY-MM-DD"
  page?: number;
  pageSize?: number;
  includeStats?: boolean;
};

export async function listarIdeias(p: ListIdeasParams = {}) {
  const qs = new URLSearchParams();
  if (p.q) qs.set("q", p.q);
  if (p.categories?.length) qs.set("categories", p.categories.join(","));
  if (p.from) qs.set("from", p.from);
  if (p.to) qs.set("to", p.to);
  if (p.page) qs.set("page", String(p.page));
  if (p.pageSize) qs.set("pageSize", String(p.pageSize));
  if (typeof p.includeStats === "boolean") qs.set("includeStats", String(p.includeStats));

  return api.get<{ items: IdeaListItem[]; total: number; page: number; pageSize: number }>(
    `/ideias?${qs.toString()}`
  );
}

export async function obterIdeia(id: string) {
  const r = await api.get<{ item: IdeaDetail }>(`/ideias/${id}`);
  return r.item;
}

export async function criarIdeia(input: { titulo: string; descricao?: string; categoria?: string }) {
  return api.post<{ id: string; mirrored: boolean }>("/ideias", input);
}

export async function listarComentarios(ideaId: string) {
  return api.get<{ items: Array<{ id: string; text: string; createdAt: string | null }> }>(
    `/ideias/${ideaId}/comments`
  );
}

export async function comentarIdeia(ideaId: string, text: string) {
  return api.post<{ commentId: string }>(`/ideias/${ideaId}/comments`, { text });
}

export async function reagirIdeia(ideaId: string, reaction: string) {
  return api.post<void>(`/ideias/${ideaId}/reactions`, { reaction });
}

/** Quando o back responder 403 no_misskey_account, chame isto pra iniciar o MiAuth */
export async function iniciarMisskeyAuth(pendingUserId?: string) {
  return api.post<{ url: string; sessionId: string }>(`/auth/misskey/start`, { pendingUserId });
}
