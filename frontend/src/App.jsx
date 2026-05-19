import { BrowserRouter, Routes, Route } from "react-router-dom";
import MainLayout from "./components/MainLayout";
import { AppModalProvider } from "./components/AppModalProvider";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import SignUp from "./pages/SignUp";
import UserProfile from "./pages/UserProfile";
import PetShopProfile from "./pages/PetShopProfile";
import VetProfile from "./pages/VetProfile";
import VetPatients from "./pages/Vetpatients";
import VetReviews from "./pages/VetReviews";
import PetShopReviews from "./pages/PetShopReviews";
import { VetSchedule } from "./pages/VetSchedule";
import EditProfile from "./pages/Editprofile";
import { UserProvider } from "./components/UserContext";
import AdminDashboard from "./pages/AdminDashboard";
import AdminReports  from "./pages/AdminReports";
import AdminLogin from "./pages/AdminLogin";
import UserManagement from "./pages/UserManagement";
import ReportsManagement from "./pages/ReportsManagement";
import AdminGuard from "./pages/AdminGuard";
import PetsPage from "./pages/PetsPage";
import AdoptPage from "./pages/AdoptPage";
import ShopPage from "./pages/ShopPage";
import ProductPage from "./pages/ProductPage";
import CheckoutPage from "./pages/CheckoutPage";
import OAuthSuccessPage from "./pages/OAuthSuccessPage"; // new path check it
import Vets from "./pages/Vets";
import BookAppointment from "./pages/BookAppointment";
import ProductUploadForm from "./pages/ProductUploadForm";
import OrderDetails from "./pages/OrderDetails";
import AnimalUploadForm from "./pages/AnimalUploadForm";
import MyAdoptionRequestsPage from "./pages/MyAdoptionRequestsPage";
import AboutPage from "./pages/AboutPage";
import ResetPassword from "./pages/ResetPassword";
import ProtectedRoutes from "./components/ProtectedRoutes";


const App = () => {
  return (
    <BrowserRouter>
      <AppModalProvider>
      <UserProvider>
        <Routes>
          {/* Pages WITH navbar and footer */}
          <Route path="/" element={<MainLayout />}>
            <Route index element={<HomePage />} />
            <Route element={<ProtectedRoutes allowedRoles={['user']} />}>
              <Route path="/profile" element={<UserProfile />} />
              <Route path="/orders" element={<OrderDetails />} />
              <Route path="/edit" element={<EditProfile />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/CreateAdoption" element={<AnimalUploadForm />} />
              <Route path="/my-adoption-requests" element={<MyAdoptionRequestsPage />} />
              <Route path="/my-adoption-requests/:requestId" element={<MyAdoptionRequestsPage />} />
            </Route>
            <Route element={<ProtectedRoutes allowedRoles={['petshop']} />}>
              <Route path="/petshop/profile" element={<PetShopProfile />} />
              <Route path="/productUpload" element={<ProductUploadForm />} />
            </Route>
            <Route element={<ProtectedRoutes allowedRoles={['vet']} />}>
              <Route path="/vet/profile" element={<VetProfile />} />
              <Route path="/vet/reviews" element={<VetReviews />} />
              <Route path="/vet/schedule" element={<VetSchedule />} />
              <Route path="/vet/patients" element={<VetPatients />} />
            </Route>
            <Route element={<ProtectedRoutes />}>
              <Route path="/adopt/:id" element={<AdoptPage />} />
              <Route path="/product/:id" element={<ProductPage />} />
              <Route path="/orders/:id" element={<OrderDetails />} />
              <Route path="/book/:vetId" element={<BookAppointment />} />
              <Route path="/petshop/reviews" element={<PetShopReviews />} />
            </Route>
            <Route path="/profile/:id" element={<UserProfile />} />
            <Route path="/pets" element={<PetsPage />} />
            <Route path="/shop" element={<ShopPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/petshop/:id" element={<PetShopProfile />} />
            <Route path="/petshop/:id/reviews" element={<PetShopReviews />} />
            <Route path="/vet/:id" element={<VetProfile />} />
            <Route path="/vet/:id/reviews" element={<VetReviews />} />
            <Route path="/vets" element={<Vets />} />
          </Route>

          {/* Google auth routes */}
          <Route path="/oauth-success" element={<OAuthSuccessPage />} />

          {/* Pages WITHOUT navbar and footer */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<SignUp />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />

          {/* Admin */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route element={<AdminGuard />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/verification" element={<ReportsManagement />} />
            <Route path="/admin/users" element={<UserManagement />} />
            <Route path="/admin/profile" element={<EditProfile />} />
            <Route path="/admin/reports" element={<AdminReports />} />
          </Route>
        </Routes>
      </UserProvider>
      </AppModalProvider>
    </BrowserRouter>
  );
};

export default App;
