import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { UserPlus, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { registerSchema, type RegisterFormValues } from '@/schemas';
import { useAuth } from '@/features/auth/AuthContext';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/ToastProvider';
import { getErrorMessage } from '@/lib/utils';

export function RegisterPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [confirmationSent, setConfirmationSent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: RegisterFormValues) => {
    try {
      const result = await signUp({
        email: values.email,
        password: values.password,
        full_name: values.full_name,
        phone: values.phone,
        company_name: values.company_name,
      });

      if (result.requiresEmailConfirmation) {
        setConfirmationSent(true);
        toast.success('Registrasi berhasil', 'Silakan cek email Anda untuk konfirmasi akun.');
      } else {
        toast.success('Akun berhasil dibuat', 'Selamat datang di Alfizar Studio!');
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      toast.error('Registrasi gagal', getErrorMessage(err));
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
            Mulai Proyek Bersama Kami
          </span>
          <h1 className="text-4xl font-extrabold leading-tight text-white">
            Buat Akun Client Portal Alfizar Studio.
          </h1>
          <p className="text-sm leading-relaxed text-slate-300">
            Dapatkan nomor pemesanan unik otomatis, transparansi status produksi dari brief hingga selesai,
            serta ruang penyimpanan file proyek privat.
          </p>
        </div>
        <p className="text-xs text-slate-400">© {new Date().getFullYear()} Alfizar Studio.</p>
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

          <div className="card-surface p-8">
            {confirmationSent ? (
              <div className="py-6 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h2 className="mt-4 text-xl font-bold text-navy-900">Verifikasi Email Anda</h2>
                <p className="mt-2 text-sm text-slate-600">
                  Kami telah mengirimkan tautan konfirmasi ke email Anda. Setelah terverifikasi, silakan masuk
                  untuk mulai memesan layanan.
                </p>
                <Link to="/login" className="mt-6 inline-block w-full">
                  <Button className="w-full">Ke Halaman Login</Button>
                </Link>
              </div>
            ) : (
              <>
                <h2 className="text-2xl font-extrabold text-navy-900">Daftar Akun Baru</h2>
                <p className="mt-1.5 text-sm text-slate-500">
                  Lengkapi data berikut untuk membuat akun pelanggan.
                </p>

                <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
                  <Input
                    label="Nama Lengkap"
                    placeholder="Budi Santoso"
                    error={errors.full_name?.message}
                    required
                    {...register('full_name')}
                  />
                  <Input
                    label="Email"
                    type="email"
                    placeholder="budi@perusahaan.com"
                    error={errors.email?.message}
                    required
                    {...register('email')}
                  />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label="No. WhatsApp / HP"
                      placeholder="0895616074556"
                      error={errors.phone?.message}
                      required
                      {...register('phone')}
                    />
                    <Input
                      label="Perusahaan / Brand"
                      placeholder="Opsional"
                      error={errors.company_name?.message}
                      {...register('company_name')}
                    />
                  </div>
                  <Input
                    label="Password"
                    type="password"
                    placeholder="Minimal 8 karakter"
                    error={errors.password?.message}
                    required
                    {...register('password')}
                  />
                  <Input
                    label="Konfirmasi Password"
                    type="password"
                    placeholder="Ulangi password"
                    error={errors.confirm_password?.message}
                    required
                    {...register('confirm_password')}
                  />

                  <Button
                    type="submit"
                    className="w-full"
                    size="lg"
                    loading={isSubmitting}
                    leftIcon={<UserPlus className="h-4 w-4" />}
                  >
                    Daftar Akun
                  </Button>
                </form>

                <p className="mt-6 text-center text-sm text-slate-600">
                  Sudah punya akun?{' '}
                  <Link to="/login" className="font-semibold text-electric-600 hover:text-electric-700">
                    Masuk di sini
                  </Link>
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
