import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { LoadingSpinner } from './';

function ProtectedRoute({ children, requireAdmin = false }) {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-coc-dark-green flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (!isAuthenticated) {
    // Redirect to login but save the location they were trying to access
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requireAdmin && !isAdmin()) {
    // User is authenticated but doesn't have admin rights
    return (
      <div className="min-h-screen bg-coc-dark-green flex items-center justify-center px-4">
        <div className="max-w-md text-center">
          <div className="bg-coc-wood border-4 border-coc-gold rounded-lg p-8">
            <h1 className="text-3xl font-bold text-coc-gold mb-4">Access Denied</h1>
            <p className="text-coc-cream mb-6">
              You don't have permission to access this page.
            </p>
            <button
              onClick={() => window.history.back()}
              className="coc-btn bg-coc-gold hover:bg-coc-gold-dark text-coc-brown-dark font-semibold"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  return children;
}

export default ProtectedRoute;
