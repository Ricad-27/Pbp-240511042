import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function ProtectedRoute() {
  const { activeUser, initializing } = useApp();
  const location = useLocation();
  if (initializing) return <main className="view-center"><p role="status">Memeriksa sesi akun…</p></main>;
  return activeUser ? <Outlet/> : <Navigate to="/masuk" replace state={{ from: location.pathname }}/>;
}
