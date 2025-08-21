import { api } from '../../../shared/http/client';

export type Iniciativa = {
  id: string;
  titulo: string;
  descricao?: string | null;
  status: string;
  criado_em: string;
  atualizado_em: string;
  objetivo?: string | null;
  justificativa?: string | null;
  stakeholders?: string | null;
  prazo?: string | null;
  orcamento?: string | null;
  kpis?: string | null;
  inspiracoes?: string | null;
  categoria?: string | null;
};

export type NovaIniciativaInput = {
  titulo: string;
  descricao?: string;
  objetivo?: string;
  justificativa?: string;
  stakeholders?: string;
  prazo?: string;
  orcamento?: string;
  kpis?: string;
  inspiracoes?: string;
  categoria?: string;
};

export type ListMineParams = {
    q?: string;
    statuses?: string[];   // nomes internos (ex.: 'rascunho', 'em_andamento' etc.)
    categories?: string[];
    from?: string;         // ISO (YYYY-MM-DD)
    to?: string;           // ISO
    page?: number;
    pageSize?: number;
  };
  
  export type InitiativeListItem = {
    id: string;
    title: string;
    description: string;
    status: string;
    category: string | null;
    createdAt: string;
    author: {
      name: string | null;
      username: string | null;
      host: string | null;
      avatarUrl: string | null;
    };
  };
  

export async function criarIniciativa(input: NovaIniciativaInput) {
  return api.post<{ id: string }>('/iniciativas', input);
}

export async function obterIniciativa(id: string) {
  const r = await api.get<{ item: Iniciativa }>(`/iniciativas/${id}`);
  return r.item;
}

export async function listarIniciativasRecentes(limit = 4) {
  const qs = new URLSearchParams({ page: "1", pageSize: String(limit) });
  // se o seu endpoint já ordena por criado_em DESC, basta isso:
  return api.get<{ items: InitiativeListItem[]; total: number }>(`/iniciativas?${qs.toString()}`);
}

export async function listarMinhasIniciativas(params: ListMineParams) {
    const qs = new URLSearchParams();
    if (params.q) qs.set('q', params.q);
    if (params.statuses?.length) qs.set('statuses', params.statuses.join(','));
    if (params.categories?.length) qs.set('categories', params.categories.join(','));
    if (params.from) qs.set('from', params.from);
    if (params.to) qs.set('to', params.to);
    if (params.page) qs.set('page', String(params.page));
    if (params.pageSize) qs.set('pageSize', String(params.pageSize));
  
    return api.get<{ items: InitiativeListItem[]; total: number; page: number; pageSize: number; }>(
      `/iniciativas/mine?${qs.toString()}`
    );
}

export async function listarIniciativasPublicas(params: ListMineParams = {}) {
    const qs = new URLSearchParams();
    if (params.q) qs.set('q', params.q);
    if (params.statuses?.length) qs.set('statuses', params.statuses.join(','));
    if (params.categories?.length) qs.set('categories', params.categories.join(','));
    if (params.from) qs.set('from', params.from);
    if (params.to) qs.set('to', params.to);
    if (params.page) qs.set('page', String(params.page));
    if (params.pageSize) qs.set('pageSize', String(params.pageSize));
  
    return api.get<{
      items: Array<{
        id: string;
        title: string;
        description: string;
        status: string;
        category: string | null;
        createdAt: string;
        author: {
          name: string | null;
          username: string | null;
          host: string | null;
          avatarUrl: string | null;
        };
      }>;
      total: number;
      page: number;
      pageSize: number;
    }>(`/iniciativas?${qs.toString()}`);
}