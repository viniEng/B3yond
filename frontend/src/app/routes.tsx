import { createBrowserRouter, Navigate } from 'react-router-dom';
import { useAuth } from '../features/auth';
import AppHome from './screens/AppHome';

function Guarded() {
  const { user } = useAuth();
  if (user === undefined) return <p>Carregando…</p>;
  if (!user) return <Navigate to="/auth" replace />;
  return <AppHome />;
}

export const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/app" replace /> },
  { path: '/auth', lazy: async () => ({ Component: (await import('../features/auth')).AuthPage }) },
  { path: '/app', element: <Guarded /> },
]);
