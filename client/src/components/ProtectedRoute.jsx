import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ role, children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center text-stone-600">
        Please wait a moment…
      </div>
    );
  }

  if (!user) {
    return <Navigate to={role === 'admin' ? '/login?role=admin' : '/login'} replace />;
  }

  if (role && user.role !== role) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="card-surface p-8">
          <h1 className="text-2xl font-bold text-stone-900">Permission error</h1>
          <p className="mt-2 text-stone-600">You do not have permission to view this page.</p>
        </div>
      </div>
    );
  }

  return children;
}
