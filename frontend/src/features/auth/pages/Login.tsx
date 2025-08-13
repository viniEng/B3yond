import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function LoginPage() {
  const { user, loading, loginWithMisskey } = useAuth();
  if (loading) return <div>Carregando...</div>;
  if (user) return <Navigate to="/app" replace />;

  return (
    <div style={{maxWidth: 480, margin: '80px auto', textAlign: 'center'}}>
      <h1>Entrar</h1>
      <p>Use sua conta do Misskey para continuar.</p>
      <button onClick={loginWithMisskey} style={{padding: '12px 16px', fontSize: 16}}>
        Entrar com Misskey
      </button>
    </div>
  );
}
