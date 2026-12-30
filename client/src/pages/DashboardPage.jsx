import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';
import { getPostLoginPath } from '../utils/authNavigation';

function DashboardPage() {
  const { user } = useSelector((state) => state.auth);

  return <Navigate to={getPostLoginPath(user.role)} replace />;
}

export default DashboardPage;

