import { BrowserRouter, Routes, Route } from 'react-router-dom'
import MainLayout from './components/MainLayout'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import SignUp from './pages/SignUp'
import UserProfile from './pages/UserProfile'
import VetProfile from './pages/PetShopProfile'
import ProtectedRoutes from './components/ProtectedRoutes'
import PetShopProfile from './pages/PetShopProfile'

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Pages WITH navbar and footer */}
        <Route path='/' element={<MainLayout />}>
          <Route index element={<HomePage />} />
          <Route path='/profile' element={<ProtectedRoutes><UserProfile /></ProtectedRoutes>} />
          <Route path='/profile/:id' element={<UserProfile />} />

          {/* Petshop routes */}
         <Route path='/petshop/profile' element={
  <ProtectedRoutes>
    <PetShopProfile />
  </ProtectedRoutes>
} />
<Route path='/petshop/:id' element={<PetShopProfile />} />
        </Route>

        {/* Pages WITHOUT navbar and footer */}
        <Route path='/login' element={<LoginPage />} />
        <Route path='/register' element={<SignUp />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App