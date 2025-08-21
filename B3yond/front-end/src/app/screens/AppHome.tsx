import { useAuth } from '../../features/auth';

export default function AppHome() {
  const { user, signOut, refresh } = useAuth();
  if (user === undefined) return <p>Carregando…</p>;
  return (
    <main>
      {user ? (
        <>
          <h2>Bem-vindo, {user.nome}</h2>
          <p>ID: {user.id}</p>
          <button onClick={refresh}>Recarregar</button>
          <button onClick={signOut}>Sair</button>
        </>
      ) : (
        <p>Sem sessão. Vá para /auth.</p>
      )}
    </main>
  );
}
