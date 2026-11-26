import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  MapPin,
  CreditCard,
  User,
  Bell,
  LogOut,
  Menu,
  X,
  BarChart3,
  Briefcase,
  FolderKanban,
  Package,
  Users,
  Image,
  MessageSquareQuote,
  Tag,
  FileText,
  ShieldCheck,
  Settings,
  Globe,
  PlusCircle,
} from 'lucide-react';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { Badge } from '@/components/ui/Badge';
import { useAuth } from '@/features/auth/AuthContext';
import { useUnreadNotificationsCount } from '@/features/customer/hooks/useCustomerData';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  end?: boolean;
  superAdminOnly?: boolean;
}

const customerNav: NavItem[] = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/dashboard/orders', label: 'My Orders', icon: ShoppingBag },
  { to: '/dashboard/tracking', label: 'Order Tracking', icon: MapPin },
  { to: '/dashboard/payments', label: 'Pembayaran', icon: CreditCard },
  { to: '/dashboard/notifications', label: 'Notifikasi', icon: Bell },
  { to: '/dashboard/profile', label: 'Profil Saya', icon: User },
];

const adminNav: NavItem[] = [
  { to: '/admin', label: 'Analytics', icon: BarChart3, end: true },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/admin/payments', label: 'Payments', icon: CreditCard },
  { to: '/admin/services', label: 'Services', icon: Briefcase },
  { to: '/admin/categories', label: 'Categories', icon: FolderKanban },
  { to: '/admin/packages', label: 'Packages', icon: Package },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/portfolio', label: 'Portfolio', icon: Image },
  { to: '/admin/testimonials', label: 'Testimonials', icon: MessageSquareQuote },
  { to: '/admin/promotions', label: 'Promotions', icon: Tag },
  { to: '/admin/content', label: 'Website Content', icon: FileText },
  { to: '/admin/users', label: 'Admin Users', icon: ShieldCheck, superAdminOnly: true },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export function DashboardLayout({ mode }: { mode: 'customer' | 'admin' }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { profile, user, isAdmin, isSuperAdmin, adminRole, signOut } = useAuth();
  const navigate = useNavigate();
  const { data: unreadCount = 0 } = useUnreadNotificationsCount();

  const items = (mode === 'admin' ? adminNav : customerNav).filter(
    (item) => !item.superAdminOnly || isSuperAdmin
  );

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  const renderNav = () => (
    <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-electric-600 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <span className="flex items-center gap-3">
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </span>
            {item.to === '/dashboard/notifications' && unreadCount > 0 && (
              <span className="rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-bold text-white">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col bg-navy-900 text-white lg:flex">
        <div className="flex h-20 items-center justify-between border-b border-white/10 px-5">
          <Link to="/">
            <BrandLogo light />
          </Link>
        </div>
        <div className="px-4 pt-4">
          <div className="rounded-xl bg-white/5 px-3 py-2 text-xs">
            <span className="text-slate-400">Workspace:</span>{' '}
            <span className="font-bold uppercase tracking-wider text-electric-400">
              {mode === 'admin' ? `Admin (${adminRole || 'staff'})` : 'Customer'}
            </span>
          </div>
        </div>
        {renderNav()}
        <div className="border-t border-white/10 p-3 space-y-1">
          {mode === 'customer' && isAdmin && (
            <Link
              to="/admin"
              className="flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-electric-300 hover:bg-white/10"
            >
              <ShieldCheck className="h-4 w-4" />
              Buka Admin Dashboard
            </Link>
          )}
          {mode === 'admin' && (
            <Link
              to="/dashboard"
              className="flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-300 hover:bg-white/10"
            >
              <LayoutDashboard className="h-4 w-4" />
              Customer Dashboard
            </Link>
          )}
          <Link
            to="/"
            className="flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-300 hover:bg-white/10"
          >
            <Globe className="h-4 w-4" />
            Lihat Website Publik
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-red-300 hover:bg-red-500/15"
          >
            <LogOut className="h-4 w-4" />
            Keluar
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-navy-950/60 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-navy-900 text-white shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
              <BrandLogo light />
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderNav()}
            <div className="border-t border-white/10 p-3">
              <button
                type="button"
                onClick={handleSignOut}
                className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-red-300 hover:bg-red-500/15"
              >
                <LogOut className="h-4 w-4" />
                Keluar
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl p-2 text-navy-900 hover:bg-slate-100 lg:hidden"
              aria-label="Buka sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:block">
              <p className="text-xs font-medium text-slate-500">
                {mode === 'admin' ? 'Alfizar Studio Control Center' : 'Client Portal'}
              </p>
              <p className="text-sm font-bold text-navy-900">
                Halo, {profile?.full_name || user?.email?.split('@')[0] || 'Pengguna'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {mode === 'customer' && (
              <Link
                to="/booking"
                className="inline-flex items-center gap-1.5 rounded-xl bg-electric-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-electric-700"
              >
                <PlusCircle className="h-4 w-4" />
                <span className="hidden sm:inline">Booking Baru</span>
              </Link>
            )}
            <Link
              to="/dashboard/notifications"
              className="relative rounded-xl p-2 text-slate-600 hover:bg-slate-100 hover:text-navy-900"
              aria-label="Notifikasi"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white" />
              )}
            </Link>
            <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 sm:flex">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-navy-900 text-xs font-bold text-white">
                {(profile?.full_name || user?.email || 'U').charAt(0).toUpperCase()}
              </div>
              <div className="leading-tight">
                <p className="max-w-[140px] truncate text-xs font-semibold text-navy-900">
                  {profile?.full_name || 'Member'}
                </p>
                <Badge variant={mode === 'admin' ? 'blue' : 'neutral'} className="px-1.5 py-0 text-[10px]">
                  {mode === 'admin' ? adminRole || 'admin' : 'Customer'}
                </Badge>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
