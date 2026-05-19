import { Navigate, Outlet } from 'react-router-dom'

const ProtectedRoute = ({ allowedRoles }) => {
  const token = localStorage.getItem('token')

  if (!token) return <Navigate to='/login' replace />

  if (allowedRoles) {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]))
      const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles]
      if (!roles.includes(payload.role)) {
        return <Navigate to='/' replace />
      }
    } catch (e) {
      return <Navigate to='/login' replace />
    }
  }

  return <Outlet />
}

export default ProtectedRoute