import { BrowserRouter, Routes, Route } from 'react-router-dom'
import MainLayout from './components/MainLayout'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Pages WITH navbar and footer */}
        <Route path='/' element={<MainLayout />}>
          <Route index element={<HomePage />} />
        </Route>

        {/* Pages WITHOUT navbar and footer */}
        <Route path='/login' element={<LoginPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App