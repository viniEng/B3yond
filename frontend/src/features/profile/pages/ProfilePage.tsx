// src/features/profile/pages/ProfilePage.tsx
import { useEffect, useMemo, useState } from 'react';
import { api } from '../../../shared/http/client';
import { useNavigate } from 'react-router-dom';

type Setor = { id: string; nome: string; slug: string };
type Perfil = { id: string; nome: string | null; email: string | null; setorId: string | null };

export default function ProfilePage() {
  const nav = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [setores, setSetores] = useState<Setor[]>([]);
  const [form, setForm] = useState<{ nome: string; email: string; setorId: string | '' }>({
    nome: '',
    email: '',
    setorId: '',
  });

  useEffect(() => {
    let cancel = false;
    (async () => {
      try {
        // meta de setores
        const meta = await api.get<{ setores: Setor[] }>('/profile/meta');
        if (!cancel) setSetores(meta.setores ?? []);

        // dados do perfil
        const me = await api.get<{ perfil: Perfil }>('/profile/me');
        if (!cancel && me.perfil) {
          setForm({
            nome: me.perfil.nome ?? '',
            email: me.perfil.email ?? '',
            setorId: me.perfil.setorId ?? '',
          });
        }
      } catch (e) {
        console.error('[Profile] falha ao carregar', e);
      } finally {
        if (!cancel) setLoading(false);
      }
    })();
    return () => { cancel = true; };
  }, []);

  const canSave = useMemo(() => {
    if (!form.nome?.trim()) return false;
    if (!form.email?.trim()) return false;
    if (!form.setorId) return false;
    return true;
  }, [form]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSave) return;
    setSaving(true);
    try {
      await api.put('/profile/update', {
        nome: form.nome.trim(),
        email: form.email.trim(),
        setorId: form.setorId,
      });
      nav('/app', { replace: true });
    } catch (e) {
      console.error('[Profile] salvar falhou', e);
      alert('Não foi possível salvar seu perfil agora.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div style={{ padding: 24 }}>Carregando perfil…</div>;

  return (
    <div style={{ maxWidth: 520, margin: '40px auto', padding: 16 }}>
      <h1 style={{ marginBottom: 16 }}>Complete seu perfil</h1>
      <form onSubmit={onSubmit}>
        <div style={{ marginBottom: 12 }}>
          <label>Nome</label>
          <input
            value={form.nome}
            onChange={(e) => setForm((f) => ({ ...f, nome: e.target.value }))}
            className="input"
            required
          />
        </div>

        <div style={{ marginBottom: 12 }}>
          <label>E-mail</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            className="input"
            required
          />
        </div>

        <div style={{ marginBottom: 16 }}>
          <label>Setor</label>
          <select
            value={form.setorId}
            onChange={(e) => setForm((f) => ({ ...f, setorId: e.target.value }))}
            required
          >
            <option value="">Selecione…</option>
            {setores.map((s) => (
              <option key={s.id} value={s.id}>{s.nome}</option>
            ))}
          </select>
        </div>

        <button type="submit" disabled={!canSave || saving}>
          {saving ? 'Salvando…' : 'Salvar e continuar'}
        </button>
      </form>
    </div>
  );
}
