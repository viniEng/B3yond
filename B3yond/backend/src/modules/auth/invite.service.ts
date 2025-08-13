// src/modules/auth/invite.service.ts
import axios from 'axios';
import { env } from '../../core/config/env';

type CreateInviteInput = {
  usosMaximos?: number;
  expiraEm?: string;             // ISO date (ex: "2025-12-31T23:59:59Z")
  vinculadoEmail?: string | null;
  criadoPorUsuarioId?: string | null;
};

// (Opcional) um tipo simples pro retorno comum do Misskey
type MisskeyInvite = {
  id: string;
  code: string;
  expiresAt: string | null;
  createdAt: string;
  createdBy: string | null;
  usedBy: string | null;
  usedAt: string | null;
  used: boolean;
};

export class MisskeyInviteService {
  async createInvite(input: CreateInviteInput) {
    // payload exigido pelo endpoint admin do Misskey
    const payload: Record<string, any> = {
      i: env.MISSKEY_ADMIN_TOKEN,
      maxUse: input.usosMaximos ?? 1,
      expiresAt: input.expiraEm ?? null,
    };

    if (input.vinculadoEmail) payload.email = input.vinculadoEmail;
    if (input.criadoPorUsuarioId) {
      payload.description = `Created by app user ${input.criadoPorUsuarioId}`;
    }

    // Base interna (container→container). Se não houver, cai para a pública.
    const base = env.MISSKEY_API_BASE_INTERNAL || env.MISSKEY_ORIGIN;
    const url = `${base}/api/admin/invite/create`;

    const res = await axios.post<MisskeyInvite[] | any>(url, payload, { timeout: 10_000 });
    return res.data; // normalmente é um array com os convites criados
  }
}
