import { Navigate } from 'react-router-dom'

const ProtectedRoute = ({ children, allowedRoles }) => {
  const token = localStorage.getItem('token')

  if (!token) return <Navigate to='/login' replace />

  if (allowedRoles) {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]))
      if (!allowedRoles.includes(payload.role)) {
        return <Navigate to='/' replace />
      }
    } catch (e) {
      return <Navigate to='/login' replace />
    }
  }

  return children
}

export default ProtectedRoute