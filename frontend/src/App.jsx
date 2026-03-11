import { BrowserRouter, Routes, Route } from 'react-router-dom'
import MainLayout from './components/MainLayout'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import SignUp from './pages/SignUp'
import UserProfile from './pages/UserProfile'
import ProtectedRoutes from './components/ProtectedRoutes'
import PetShopProfile from './pages/PetShopProfile'
import VetProfile from './pages/VetProfile'
import VetPatients from './pages/Vetpatients'
import VetReviews from './pages/Vetreviews'
import { VetSchedule } from './pages/VetSchedule'
import EditProfile from './pages/Editprofile'
import {UserProvider} from './components/UserContex'

const App = () => {
  return (
    <UserProvider>
    <BrowserRouter>
      <Routes>
        {/* Pages WITH navbar and footer */}
        <Route path='/' element={<MainLayout />}>
          <Route index element={<HomePage />} />
          <Route path='/profile' element={<UserProfile />} />
          <Route path='/profile/:id' element={<UserProfile />} />
          <Route path='/edit' element={<EditProfile />} />

          {/* Petshop routes */}
         <Route path='/petshop/profile' element={
           
            <PetShopProfile />
           
          } />
          <Route path='/petshop/:id' element={<PetShopProfile />} />
          {/* Vet routes */}
          <Route path='/vet/profile'   element={<VetProfile />} />
          <Route path='/vet/reviews'   element={<VetReviews />} />
          <Route path='/vet/schedule'  element={<VetSchedule />} />
          <Route path='/vet/patients'  element={<VetPatients />} />
          <Route path='/vet/:id'       element={<VetProfile />} />

        </Route>

        {/* Pages WITHOUT navbar and footer */}
        <Route path='/login' element={<LoginPage />} />
        <Route path='/register' element={<SignUp />} />
      </Routes>
    </BrowserRouter>
    </UserProvider>
  )
}

export default App