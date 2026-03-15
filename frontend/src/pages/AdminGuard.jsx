import { Navigate } from 'react-router-dom'

// TODO: when backend is ready, decode the adminToken JWT and verify:
// 1. Token is not expired
// 2. payload.role === 'admin'
// import { jwtDecode } from 'jwt-decode'
// const payload = jwtDecode(token)
// if (payload.role !== 'admin' || payload.exp < Date.now() / 1000) → redirect

const AdminGuard = ({ children }) => {
  const token = localStorage.getItem('adminToken')
  if (!token) return <Navigate to='/admin/login' replace />
  return children
}

export default AdminGuard