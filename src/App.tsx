import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ProtectedRoute } from '@/components/layout/ProtectedRoute';
import { Button } from '@/components/ui/Button';

// Public Pages
import { LandingPage } from '@/features/public/pages/LandingPage';
import { ServicesPage } from '@/features/public/pages/ServicesPage';
import { ServiceDetailPage } from '@/features/public/pages/ServiceDetailPage';
import { PortfolioPage } from '@/features/public/pages/PortfolioPage';
import { AboutPage } from '@/features/public/pages/AboutPage';
import { TestimonialsPage } from '@/features/public/pages/TestimonialsPage';
import { ContactPage } from '@/features/public/pages/ContactPage';

// Auth & Booking Pages
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { RegisterPage } from '@/features/auth/pages/RegisterPage';
import { BookingPage } from '@/features/booking/pages/BookingPage';
import { BookingSuccessPage } from '@/features/booking/pages/BookingSuccessPage';

// Customer Dashboard Pages
import { CustomerOverviewPage } from '@/features/customer/pages/CustomerOverviewPage';
import { CustomerOrdersPage } from '@/features/customer/pages/CustomerOrdersPage';
import { CustomerOrderDetailPage } from '@/features/customer/pages/CustomerOrderDetailPage';
import { CustomerTrackingPage } from '@/features/customer/pages/CustomerTrackingPage';
import { CustomerPaymentsPage } from '@/features/customer/pages/CustomerPaymentsPage';
import { CustomerProfilePage } from '@/features/customer/pages/CustomerProfilePage';
import { CustomerNotificationsPage } from '@/features/customer/pages/CustomerNotificationsPage';

// Admin Dashboard Pages
import { AdminDashboardPage } from '@/features/admin/pages/AdminDashboardPage';
import { AdminOrdersPage } from '@/features/admin/pages/AdminOrdersPage';
import { AdminPaymentsPage } from '@/features/admin/pages/AdminPaymentsPage';
import { AdminServicesPage } from '@/features/admin/pages/AdminServicesPage';
import { AdminCategoriesPage } from '@/features/admin/pages/AdminCategoriesPage';
import { AdminPackagesPage } from '@/features/admin/pages/AdminPackagesPage';
import { AdminCustomersPage } from '@/features/admin/pages/AdminCustomersPage';
import { AdminPortfolioPage } from '@/features/admin/pages/AdminPortfolioPage';
import { AdminTestimonialsPage } from '@/features/admin/pages/AdminTestimonialsPage';
import { AdminPromotionsPage } from '@/features/admin/pages/AdminPromotionsPage';
import { AdminContentPage } from '@/features/admin/pages/AdminContentPage';
import { AdminUsersPage } from '@/features/admin/pages/AdminUsersPage';
import { AdminSettingsPage } from '@/features/admin/pages/AdminSettingsPage';

function NotFoundPage() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
      <p className="font-mono text-sm font-bold text-electric-600">404</p>
      <h1 className="mt-2 text-3xl font-extrabold text-navy-900">Halaman Tidak Ditemukan</h1>
      <p className="mt-2 max-w-md text-sm text-slate-600">
        Tautan yang Anda tuju tidak tersedia atau telah dipindahkan.
      </p>
      <Link to="/" className="mt-6">
        <Button>Kembali ke Beranda</Button>
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Auth Standalone Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Public Website Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/services/:slug" element={<ServiceDetailPage />} />
          <Route path="/portfolio" element={<PortfolioPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/testimonials" element={<TestimonialsPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/booking" element={<BookingPage />} />
          <Route
            path="/booking/success/:orderId"
            element={
              <ProtectedRoute>
                <BookingSuccessPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* Customer Dashboard Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardLayout mode="customer" />
            </ProtectedRoute>
          }
        >
          <Route index element={<CustomerOverviewPage />} />
          <Route path="orders" element={<CustomerOrdersPage />} />
          <Route path="orders/:orderId" element={<CustomerOrderDetailPage />} />
          <Route path="tracking" element={<CustomerTrackingPage />} />
          <Route path="payments" element={<CustomerPaymentsPage />} />
          <Route path="profile" element={<CustomerProfilePage />} />
          <Route path="notifications" element={<CustomerNotificationsPage />} />
        </Route>

        {/* Admin Dashboard Routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute requireAdmin>
              <DashboardLayout mode="admin" />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboardPage />} />
          <Route path="orders" element={<AdminOrdersPage />} />
          <Route path="payments" element={<AdminPaymentsPage />} />
          <Route path="services" element={<AdminServicesPage />} />
          <Route path="categories" element={<AdminCategoriesPage />} />
          <Route path="packages" element={<AdminPackagesPage />} />
          <Route path="customers" element={<AdminCustomersPage />} />
          <Route path="portfolio" element={<AdminPortfolioPage />} />
          <Route path="testimonials" element={<AdminTestimonialsPage />} />
          <Route path="promotions" element={<AdminPromotionsPage />} />
          <Route path="content" element={<AdminContentPage />} />
          <Route
            path="users"
            element={
              <ProtectedRoute requireAdmin requireSuperAdmin>
                <AdminUsersPage />
              </ProtectedRoute>
            }
          />
          <Route path="settings" element={<AdminSettingsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
