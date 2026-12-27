import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';
import { PageSkeleton } from '../loading/Skeleton';

function ProtectedRoute({ children, allowedRoles }) {
  const { user, authChecked } = useSelector((state) => state.auth);

  if (!authChecked) {
    return <PageSkeleton cards={3} />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

export default ProtectedRoute;

