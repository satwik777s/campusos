import { Navigate } from 'react-router-dom';
import { getToken } from '../api/authApi';
import Footer from './Footer';

/**
 * Route guard that redirects unauthenticated users to /login
 * and wraps authenticated pages with the shared Footer.
 */
function ProtectedRoute({ children }) {
  if (!getToken()) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="flex min-h-screen flex-col bg-obsidian">
      <div className="flex-1">{children}</div>
      <Footer />
    </div>
  );
}

export default ProtectedRoute;
