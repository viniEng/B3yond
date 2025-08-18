import { useState } from 'react';
import { signupStart, startMiAuth } from '../services/auth.api';

function SignIn() {
  const [loading, setLoading] = useState(false);
  const go = async () => {
    setLoading(true);
    try {
      const { url } = await startMiAuth();
      window.location.href = url; // volta logado para /app
    } catch (e) {
      alert((e as Error).message);
    } finally { setLoading(false); }
  };
  return (
    <div className="card">
      <h3>Entrar com Misskey</h3>
      <p>Você autoriza no Misskey e retorna autenticado.</p>
      <button onClick={go} disabled={loading}>
        {loading ? 'Abrindo…' : 'Continuar com Misskey'}
      </button>
    </div>
  );
}

function SignUp() {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [pendingUserId, setPendingUserId] = useState<string | null>(null);
  const [signupUrl, setSignupUrl] = useState<string | null>(null);
  const [inviteCode, setInviteCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const start = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const r = await signupStart({ nome, email });
      setPendingUserId(r.pendingUserId);
      setInviteCode(r.inviteCode);
      setSignupUrl(r.signupUrl);
      window.open(r.signupUrl, '_blank', 'noopener,noreferrer'); // misskey deslogado
    } catch (e) {
      alert((e as Error).message);
    } finally { setLoading(false); }
  };

  const connect = async () => {
    if (!pendingUserId) return;
    const { url } = await startMiAuth(pendingUserId);
    window.location.href = url;
  };

  return (
    <div className="card">
      <h3>Criar conta</h3>
      {!signupUrl ? (
        <form onSubmit={start}>
          <div className="field">
            <label>Nome</label>
            <input value={nome} onChange={e => setNome(e.target.value)} required />
          </div>
          <div className="field">
            <label>Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <button type="submit" disabled={loading}>
            {loading ? 'Gerando convite…' : 'Gerar convite e abrir cadastro'}
          </button>
          <p className="hint">
            Após cadastrar no Misskey (em outra aba), volte e clique em “Conectar conta”.
          </p>
        </form>
      ) : (
        <>
          <p>Invite: <code>{inviteCode}</code></p>
          <p>
            Reabrir: <a href={signupUrl} target="_blank">cadastro do Misskey</a>
          </p>
          <button onClick={connect}>Conectar conta recém-criada</button>
        </>
      )}
    </div>
  );
}

export default function AuthPage() {
  const [tab, setTab] = useState<'signin' | 'signup'>('signin');
  return (
    <main className="auth">
      <h2>Autenticação</h2>
      <div className="tabs">
        <button className={tab==='signin'?'active':''} onClick={() => setTab('signin')}>Entrar</button>
        <button className={tab==='signup'?'active':''} onClick={() => setTab('signup')}>Criar conta</button>
      </div>
      {tab === 'signin' ? <SignIn /> : <SignUp />}
    </main>
  );
}
