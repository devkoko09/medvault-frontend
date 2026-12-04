export const roleHome = (user) => {
  if (user.role === 'platform_admin') return '/admin'
  return '/app' // org_admin and org_staff; the app picks pharmacy or hospital later
}