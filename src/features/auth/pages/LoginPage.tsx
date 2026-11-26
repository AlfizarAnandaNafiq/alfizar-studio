import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { LogIn, ArrowLeft } from 'lucide-react';
import { loginSchema, type LoginFormValues } from '@/schemas';
import { useAuth } from '@/features/auth/AuthContext';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/ToastProvider';
import { getErrorMessage } from '@/lib/utils';

export function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  const redirectTo = (location.state as { from?: string } | null)?.from || '/dashboard';

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginFormValues) => {
    try {
      await signIn(values.email, values.password);
      toast.success('Login berhasil', 'Selamat datang kembali di Alfizar Studio.');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      toast.error('Login gagal', getErrorMessage(err));
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-navy-900 p-12 text-white lg:flex">
        <Link to="/">
          <BrandLogo light />
        </Link>
        <div className="max-w-md space-y-5">
          <span className="inline-flex rounded-full bg-electric-600/20 px-3 py-1 text-xs font-semibold text-electric-300 ring-1 ring-electric-500/30">
            Client & Admin Portal
          </span>
          <h1 className="text-4xl font-extrabold leading-tight text-white">
            Kelola Proyek Digital Anda dalam Satu Ruang Kerja Terpadu.
          </h1>
          <p className="text-sm leading-relaxed text-slate-300">
            Pantau progres pesanan secara real-time, unggah brief, kelola pembayaran, dan akses seluruh
            deliverable proyek dengan keamanan penuh.
          </p>
        </div>
        <p className="text-xs text-slate-400">© {new Date().getFullYear()} Alfizar Studio. Enterprise Digital Platform.</p>
      </div>

      <div className="flex flex-col justify-center bg-slate-50 px-6 py-12 sm:px-12">
        <div className="mx-auto w-full max-w-md">
          <Link
            to="/"
            className="mb-8 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-navy-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Beranda
          </Link>

          <div className="mb-6 lg:hidden">
            <BrandLogo />
          </div>

          <div className="card-surface p-8">
            <h2 className="text-2xl font-extrabold text-navy-900">Masuk ke Akun</h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Gunakan email dan password terdaftar untuk mengakses dashboard.
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
              <Input
                label="Email"
                type="email"
                placeholder="nama@perusahaan.com"
                error={errors.email?.message}
                required
                {...register('email')}
              />
              <Input
                label="Password"
                type="password"
                placeholder="••••••••"
                error={errors.password?.message}
                required
                {...register('password')}
              />

              <Button
                type="submit"
                className="w-full"
                size="lg"
                loading={isSubmitting}
                leftIcon={<LogIn className="h-4 w-4" />}
              >
                Masuk Sekarang
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-600">
              Belum memiliki akun?{' '}
              <Link to="/register" className="font-semibold text-electric-600 hover:text-electric-700">
                Daftar gratis
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
