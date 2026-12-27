export function getPostLoginPath(role) {
  const rolePaths = {
    customer: '/restaurants',
    restaurant: '/restaurant/dashboard',
    delivery: '/delivery/dashboard',
    admin: '/admin/dashboard',
  };

  return rolePaths[role] || '/dashboard';
}

