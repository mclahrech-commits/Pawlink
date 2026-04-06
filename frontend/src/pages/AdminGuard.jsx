import { Navigate } from 'react-router-dom'

const AdminGuard = ({ children }) => {
  // ── Use regular token — admins use same login as everyone else ──
  const token = localStorage.getItem('token')
  const savedUser = JSON.parse(localStorage.getItem('user') || '{}')

  // ── If no token or not admin → redirect to admin login ──
  if (!token || savedUser?.role !== 'admin') {
    return <Navigate to='/admin/login' replace />
  }

  return children
}

export default AdminGuard