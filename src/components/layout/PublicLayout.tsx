import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Menu, X, MessageCircle, ArrowRight, LayoutDashboard, ShieldCheck, AlertTriangle } from 'lucide-react';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/features/auth/AuthContext';
import { isSupabaseConfigured } from '@/config/env';
import { buildWhatsAppUrl } from '@/lib/utils';
import { useSiteSettings } from '@/features/public/hooks/usePublicData';

const navLinks = [
  { to: '/', label: 'Beranda' },
  { to: '/services', label: 'Layanan' },
  { to: '/portfolio', label: 'Portfolio' },
  { to: '/about', label: 'Tentang Kami' },
  { to: '/testimonials', label: 'Testimoni' },
  { to: '/contact', label: 'Kontak' },
];

export function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAdmin } = useAuth();
  const { data: settings } = useSiteSettings();

  const whatsappHref = buildWhatsAppUrl(
    'Halo Alfizar Studio, saya ingin berkonsultasi mengenai proyek digital kreatif.',
    settings?.general.whatsapp_number
  );

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      {!isSupabaseConfigured && (
        <div className="bg-amber-500 px-4 py-2 text-center text-xs font-semibold text-navy-950">
          <span className="inline-flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5" />
            Mode konfigurasi awal: Isi <code>VITE_SUPABASE_URL</code> dan{' '}
            <code>VITE_SUPABASE_ANON_KEY</code> di file <code>.env</code> untuk menghubungkan database Supabase.
          </span>
        </div>
      )}

      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="container-page flex h-20 items-center justify-between gap-4">
          <Link to="/" className="shrink-0">
            <BrandLogo />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-electric-50 text-electric-700'
                      : 'text-navy-800 hover:bg-slate-100 hover:text-navy-950'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-2.5 lg:flex">
            {user ? (
              <>
                {isAdmin && (
                  <Link to="/admin">
                    <Button variant="outline" size="sm" leftIcon={<ShieldCheck className="h-4 w-4 text-electric-600" />}>
                      Admin Panel
                    </Button>
                  </Link>
                )}
                <Link to="/dashboard">
                  <Button variant="secondary" size="sm" leftIcon={<LayoutDashboard className="h-4 w-4" />}>
                    Dashboard
                  </Button>
                </Link>
              </>
            ) : (
              <Link to="/login">
                <Button variant="ghost" size="sm">
                  Masuk
                </Button>
              </Link>
            )}
            <Link to="/booking">
              <Button size="sm" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Booking Proyek
              </Button>
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="rounded-xl p-2 text-navy-900 hover:bg-slate-100 lg:hidden"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white px-4 pb-5 pt-3 lg:hidden">
            <nav className="flex flex-col gap-1">
              {navLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                      isActive ? 'bg-electric-50 text-electric-700' : 'text-navy-800 hover:bg-slate-100'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-4">
              {user ? (
                <>
                  <Link to="/dashboard" onClick={() => setMobileOpen(false)}>
                    <Button variant="secondary" className="w-full">
                      Customer Dashboard
                    </Button>
                  </Link>
                  {isAdmin && (
                    <Link to="/admin" onClick={() => setMobileOpen(false)}>
                      <Button variant="outline" className="w-full">
                        Admin Dashboard
                      </Button>
                    </Link>
                  )}
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link to="/login" onClick={() => setMobileOpen(false)}>
                    <Button variant="outline" className="w-full">
                      Masuk
                    </Button>
                  </Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)}>
                    <Button variant="secondary" className="w-full">
                      Daftar
                    </Button>
                  </Link>
                </div>
              )}
              <Link to="/booking" onClick={() => setMobileOpen(false)}>
                <Button className="w-full">Booking Proyek Sekarang</Button>
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-navy-800 bg-navy-900 text-slate-300">
        <div className="container-page py-14">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-4">
              <BrandLogo light />
              <p className="text-sm leading-relaxed text-slate-400">
                {settings?.general.tagline ||
                  'Creative Digital Agency untuk website, UI/UX, branding, dan solusi digital modern kelas enterprise.'}
              </p>
            </div>

            <div>
              <h4 className="text-sm font-bold uppercase tracking-wider text-white">Navigasi</h4>
              <ul className="mt-4 space-y-2.5 text-sm">
                {navLinks.map((item) => (
                  <li key={item.to}>
                    <Link to={item.to} className="transition-colors hover:text-electric-400">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-bold uppercase tracking-wider text-white">Platform Klien</h4>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link to="/booking" className="transition-colors hover:text-electric-400">
                    Form Booking Proyek
                  </Link>
                </li>
                <li>
                  <Link to="/dashboard" className="transition-colors hover:text-electric-400">
                    Customer Dashboard
                  </Link>
                </li>
                <li>
                  <Link to="/dashboard/tracking" className="transition-colors hover:text-electric-400">
                    Order Tracking
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="transition-colors hover:text-electric-400">
                    Masuk / Registrasi
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-bold uppercase tracking-wider text-white">Hubungi Kami</h4>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
                <li>{settings?.general.email || 'hello@alfizarstudio.com'}</li>
                <li>{settings?.general.phone || '+62 895-6160-74556'}</li>
                <li>{settings?.general.address || 'Jakarta Selatan, Indonesia'}</li>
                <li>{settings?.general.working_hours || 'Senin - Jumat, 09.00 - 18.00 WIB'}</li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-slate-400 sm:flex-row">
            <p>© {new Date().getFullYear()} {settings?.general.studio_name || 'Alfizar Studio'}. Seluruh hak cipta dilindungi.</p>
            <p>Built with strict security & transparent order tracking.</p>
          </div>
        </div>
      </footer>

      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2 rounded-full bg-emerald-500 px-4 py-3 text-sm font-bold text-white shadow-xl transition-transform hover:scale-105 hover:bg-emerald-600"
        aria-label="Konsultasi via WhatsApp"
      >
        <MessageCircle className="h-5 w-5" />
        <span className="hidden sm:inline">WhatsApp</span>
      </a>
    </div>
  );
}
