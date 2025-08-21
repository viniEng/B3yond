import { Navigate, useParams } from 'react-router-dom';
import IniciativaView from '../components/IniciativaView';

export default function DetalheIniciativaPage() {
  const { id } = useParams<{ id: string }>();
  if (!id) return <Navigate to="/app" replace />;
  return <IniciativaView id={id} />;
}
