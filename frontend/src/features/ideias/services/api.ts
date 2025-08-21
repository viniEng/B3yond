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
  stats?: { replies: number; reactions: Record<string, number> };
};

export type IdeaDetail = IdeaListItem;

/** Comentário enriquecido para threads e estado de curtida */
export type CommentItem = {
  id: string;
  text: string;
  createdAt: string | null;
  author?:
    | { name?: string | null; username?: string | null; avatarUrl?: string | null }
    | null;
  myReaction?: string | null;
  reactions?: Record<string, number>;
  replyToNoteId?: string | null;
  replies?: CommentItem[];
};

export type ListIdeasParams = {
  q?: string;
  categories?: string[];
  from?: string;
  to?: string;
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

/** Agora o back pode devolver autor, myReaction e replies (1 nível) */
export async function listarComentarios(ideaId: string) {
  return api.get<{ items: CommentItem[] }>(`/ideias/${ideaId}/comments`);
}

/** Comentar ideia (ou responder a um comentário, se o back aceitar replyToNoteId no body) */
export async function comentarIdeia(ideaId: string, text: string, replyToNoteId?: string) {
  return api.post<{ commentId: string }>(`/ideias/${ideaId}/comments`, { text, replyToNoteId });
}

/**
 * Reagir: na ideia (apenas reaction) OU em um comentário específico (targetNoteId).
 * Tratamos 204 sem corpo e 400 ALREADY_REACTED para não quebrar a UX.
 */
export async function reagirIdeia(ideaId: string, reaction: string, targetNoteId?: string) {
  try {
    await api.post<void>(`/ideias/${ideaId}/reactions`, { reaction, targetNoteId });
  } catch (e: any) {
    const msg = String(e?.message || "");
    const code =
      e?.data?.error?.code ??
      e?.response?.data?.error?.code ??
      e?.response?.data?.error?.error?.code;

    if (
      msg.includes("Unexpected end of JSON input") ||
      msg.includes("empty response body") ||
      msg.includes("No Content")
    ) {
      return;
    }
    if (code === "ALREADY_REACTED") {
      return;
    }
    throw e;
  }
}

/** Inicia MiAuth quando 403 no_misskey_account */
export async function iniciarMisskeyAuth(pendingUserId?: string) {
  return api.post<{ url: string; sessionId: string }>(`/auth/misskey/start`, { pendingUserId });
}

/* ----------------------------------------------------------------
 * Wrappers para manter compatibilidade com as imports do front:
 * - reagirComentario => usa reagirIdeia com targetNoteId
 * - responderComentario => usa endpoint /comments/:noteId/reply
 * ---------------------------------------------------------------- */

/** Curtir/Reagir um comentário específico (nota-reply do Misskey) */
export async function reagirComentario(
  ideaId: string,
  noteId: string,
  reaction: string = "❤️"
) {
  return reagirIdeia(ideaId, reaction, noteId);
}

/** Responder a um comentário específico (quando o back expõe /reply) */
export async function responderComentario(ideaId: string, noteId: string, text: string) {
  return api.post<{ commentId: string }>(`/ideias/${ideaId}/comments/${noteId}/reply`, { text });
}
