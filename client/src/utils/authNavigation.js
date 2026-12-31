export function getPostLoginPath(role) {
  const rolePaths = {
    customer: '/customer/dashboard',
    restaurant: '/restaurant/dashboard',
    delivery: '/delivery/dashboard',
    admin: '/admin/dashboard',
  };

  return rolePaths[role] || '/dashboard';
}

