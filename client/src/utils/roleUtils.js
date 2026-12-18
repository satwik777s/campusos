/**
 * Return true if the user has a CR or Admin role (case-insensitive).
 */
export const isCRorAdmin = (user) => {
  const role = user?.role?.toLowerCase();
  return role === 'cr' || role === 'admin';
};

/**
 * Return true if the user has an Admin role (case-insensitive).
 */
export const isAdminRole = (user) => {
  return user?.role?.toLowerCase() === 'admin';
};
