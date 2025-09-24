// apps/web/src/App.jsx - Updated with NotificationCenter
import { Routes, Route } from 'react-router-dom';
import { Toaster } from '@/components/ui/toaster';
import { NotificationCenter } from '@/components/NotificationCenter';
import ProtectedRoute from '@/components/ProtectedRoute';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Sidebar from '@/components/Sidebar';

// Pages imports...
import HomePage from '@/pages/HomePage';
import LoginPage from '@/pages/LoginPage';
import RegisterPage from '@/pages/RegisterPage';
import HotelsPage from '@/pages/HotelsPage';
import HotelDetailsPage from '@/pages/HotelDetailsPage';
import CarsPage from '@/pages/CarsPage';
import CarDetailsPage from '@/pages/CarDetailsPage';
import FlightsPage from '@/pages/FlightsPage';
import FlightDetailsPage from '@/pages/FlightDetailsPage';
import PackagesPage from '@/pages/PackagesPage';
import PackageDetailsPage from '@/pages/PackageDetailsPage';
import CheckoutPage from '@/pages/CheckoutPage';
import ProfilePage from '@/pages/ProfilePage';
import ReservationsPage from '@/pages/ReservationsPage';
import FavoritesPage from '@/pages/FavoritesPage';
import ComplaintsPage from '@/pages/ComplaintsPage';

// Admin pages
import AdminDashboard from '@/pages/admin/Dashboard';
import AdminUsers from '@/pages/admin/Users';
import AdminPackages from '@/pages/admin/Packages';
import AdminReports from '@/pages/admin/Reports';

// Agent pages
import AgentDashboard from '@/pages/agent/Dashboard';
import AgentReservations from '@/pages/agent/Reservations';
import AgentComplaints from '@/pages/agent/Complaints';

// Supplier pages
import SupplierDashboard from '@/pages/supplier/Dashboard';
import SupplierListings from '@/pages/supplier/Listings';
import SupplierInventory from '@/pages/supplier/Inventory';
import SupplierReservations from '@/pages/supplier/Reservations';

import './index.css';

function App() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<PublicLayout><HomePage /></PublicLayout>} />
          <Route path="/login" element={<PublicLayout><LoginPage /></PublicLayout>} />
          <Route path="/register" element={<PublicLayout><RegisterPage /></PublicLayout>} />
          <Route path="/hotels" element={<PublicLayout><HotelsPage /></PublicLayout>} />
          <Route path="/hotels/:id" element={<PublicLayout><HotelDetailsPage /></PublicLayout>} />
          <Route path="/cars" element={<PublicLayout><CarsPage /></PublicLayout>} />
          <Route path="/cars/:id" element={<PublicLayout><CarDetailsPage /></PublicLayout>} />
          <Route path="/flights" element={<PublicLayout><FlightsPage /></PublicLayout>} />
          <Route path="/flights/:id" element={<PublicLayout><FlightDetailsPage /></PublicLayout>} />
          <Route path="/packages" element={<PublicLayout><PackagesPage /></PublicLayout>} />
          <Route path="/packages/:id" element={<PublicLayout><PackageDetailsPage /></PublicLayout>} />

          {/* Protected routes */}
          <Route path="/checkout" element={
            <ProtectedRoute>
              <PublicLayout><CheckoutPage /></PublicLayout>
            </ProtectedRoute>
          } />
          <Route path="/me" element={
            <ProtectedRoute>
              <PublicLayout><ProfilePage /></PublicLayout>
            </ProtectedRoute>
          } />
          <Route path="/me/reservations" element={
            <ProtectedRoute>
              <PublicLayout><ReservationsPage /></PublicLayout>
            </ProtectedRoute>
          } />
          <Route path="/me/favorites" element={
            <ProtectedRoute>
              <PublicLayout><FavoritesPage /></PublicLayout>
            </ProtectedRoute>
          } />
          <Route path="/me/complaints" element={
            <ProtectedRoute>
              <PublicLayout><ComplaintsPage /></PublicLayout>
            </ProtectedRoute>
          } />

          {/* Admin routes */}
          <Route path="/admin" element={
            <ProtectedRoute roles={['admin']}>
              <DashboardLayout><AdminDashboard /></DashboardLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/users" element={
            <ProtectedRoute roles={['admin']}>
              <DashboardLayout><AdminUsers /></DashboardLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/packages" element={
            <ProtectedRoute roles={['admin']}>
              <DashboardLayout><AdminPackages /></DashboardLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/reports" element={
            <ProtectedRoute roles={['admin']}>
              <DashboardLayout><AdminReports /></DashboardLayout>
            </ProtectedRoute>
          } />

          {/* Agent routes */}
          <Route path="/agent" element={
            <ProtectedRoute roles={['agent']}>
              <DashboardLayout><AgentDashboard /></DashboardLayout>
            </ProtectedRoute>
          } />
          <Route path="/agent/reservations" element={
            <ProtectedRoute roles={['agent']}>
              <DashboardLayout><AgentReservations /></DashboardLayout>
            </ProtectedRoute>
          } />
          <Route path="/agent/complaints" element={
            <ProtectedRoute roles={['agent']}>
              <DashboardLayout><AgentComplaints /></DashboardLayout>
            </ProtectedRoute>
          } />

          {/* Supplier routes */}
          <Route path="/supplier" element={
            <ProtectedRoute roles={['supplier_hotel', 'supplier_rental', 'supplier_airline']}>
              <DashboardLayout><SupplierDashboard /></DashboardLayout>
            </ProtectedRoute>
          } />
          <Route path="/supplier/listings" element={
            <ProtectedRoute roles={['supplier_hotel', 'supplier_rental', 'supplier_airline']}>
              <DashboardLayout><SupplierListings /></DashboardLayout>
            </ProtectedRoute>
          } />
          <Route path="/supplier/inventory" element={
            <ProtectedRoute roles={['supplier_hotel', 'supplier_rental', 'supplier_airline']}>
              <DashboardLayout><SupplierInventory /></DashboardLayout>
            </ProtectedRoute>
          } />
          <Route path="/supplier/reservations" element={
            <ProtectedRoute roles={['supplier_hotel', 'supplier_rental', 'supplier_airline']}>
              <DashboardLayout><SupplierReservations /></DashboardLayout>
            </ProtectedRoute>
          } />
        </Routes>
      </div>
      <Footer />
      
      {/* Real-time notifications */}
      <NotificationCenter />
      <Toaster />
    </div>
  );
}

// Layout components
const PublicLayout = ({ children }) => (
  <main className="flex-1 container mx-auto px-4 py-6">
    {children}
  </main>
);

const DashboardLayout = ({ children }) => (
  <>
    <Sidebar />
    <main className="flex-1 ml-64 p-6">
      {children}
    </main>
  </>
);

export default App;