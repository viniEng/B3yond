import { useEffect, useState } from 'react';
import { getMyProfile, getProfileOptions, saveMyProfile, Setor } from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function ProfilePage() {
  const nav = useNavigate();
  const [loading, setLoading] = useState(true);
  const [setores, setSetores] = useState<Setor[]>([]);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [setorId, setSetorId] = useState<string | ''>('');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const [{ setores }, { profile }] = await Promise.all([getProfileOptions(), getMyProfile()]);
        setSetores(setores);
        if (profile) {
          setNome(profile.nome ?? '');
          setEmail(profile.email ?? '');
          setSetorId(profile.setor_id ?? '');
        }
      } catch {
        setErr('Falha ao carregar perfil.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true); setErr(null);
    try {
      await saveMyProfile({ nome, email, setorId: setorId || null });
      nav('/app'); // volta pro app
    } catch {
      setErr('Não foi possível salvar.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="p-6">Carregando…</div>;

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
      <form onSubmit={onSubmit} className="w-full max-w-md bg-white rounded-2xl shadow p-6 space-y-4">
        <h1 className="text-2xl font-semibold">Complete seu cadastro</h1>

        {err && <div className="text-red-600 text-sm">{err}</div>}

        <div className="space-y-1">
          <label className="text-sm text-slate-600">Nome completo</label>
          <input value={nome} onChange={e=>setNome(e.target.value)} className="w-full border rounded px-3 py-2" required />
        </div>

        <div className="space-y-1">
          <label className="text-sm text-slate-600">E-mail corporativo</label>
          <input type="email" value={email} onChange={e=>setEmail(e.target.value)} className="w-full border rounded px-3 py-2" required />
        </div>

        <div className="space-y-1">
          <label className="text-sm text-slate-600">Setor</label>
          <select value={setorId} onChange={e=>setSetorId(e.target.value)} className="w-full border rounded px-3 py-2">
            <option value="">Selecione…</option>
            {setores.map(s => <option key={s.id} value={s.id}>{s.nome}</option>)}
          </select>
        </div>

        <button disabled={saving} className="w-full rounded bg-indigo-600 hover:bg-indigo-700 text-white py-2">
          {saving ? 'Salvando…' : 'Salvar'}
        </button>
      </form>
    </div>
  );
}
