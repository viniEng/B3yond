// src/features/auth/pages/OnboardingPage.tsx
import { useEffect, useState } from 'react';
import { apiProfileOptions, apiSaveProfile, apiMe } from '../services/auth.api';
import { useNavigate } from 'react-router-dom';

export default function OnboardingPage() {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [setorId, setSetorId] = useState('');
  const [setores, setSetores] = useState<Array<{id:string; nome:string}>>([]);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      const [opts, me] = await Promise.all([apiProfileOptions(), apiMe()]);
      setSetores(opts.setores);
      if (me.user) {
        setNome(me.user.nome ?? '');
        setEmail(me.user.email ?? '');
        setSetorId(me.user.setor_id ?? '');
      }
    })();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!nome || !email || !setorId) return;
    setSaving(true);
    try {
      await apiSaveProfile({ nome, email, setorId });
      navigate('/app', { replace: true }); // ou home autenticada
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl p-6">
      <h1 className="text-3xl font-semibold mb-6">Complete seu cadastro</h1>

      <form onSubmit={submit} className="space-y-4">
        <input
          className="w-full rounded border px-3 py-2"
          placeholder="Seu nome completo"
          value={nome}
          onChange={e => setNome(e.target.value)}
        />
        <input
          className="w-full rounded border px-3 py-2"
          placeholder="Seu e-mail da B3"
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
        />
        <select
          className="w-full rounded border px-3 py-2"
          value={setorId}
          onChange={e => setSetorId(e.target.value)}
        >
          <option value="">Selecione seu setor</option>
          {setores.map(s => (
            <option key={s.id} value={s.id}>{s.nome}</option>
          ))}
        </select>

        <button
          className="w-full rounded bg-indigo-600 text-white py-2 disabled:opacity-60"
          disabled={saving || !nome || !email || !setorId}
        >
          {saving ? 'Salvando…' : 'Concluir'}
        </button>
      </form>
    </div>
  );
}
