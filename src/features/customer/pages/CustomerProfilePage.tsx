import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Save, KeyRound } from 'lucide-react';
import {
  passwordChangeSchema,
  profileUpdateSchema,
  type PasswordChangeValues,
  type ProfileUpdateValues,
} from '@/schemas';
import { useAuth } from '@/features/auth/AuthContext';
import { updateOwnPassword, updateOwnProfile } from '../services/customerService';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/ToastProvider';
import { getErrorMessage } from '@/lib/utils';

export function CustomerProfilePage() {
  const { user, profile, refreshProfile } = useAuth();
  const toast = useToast();

  const profileForm = useForm<ProfileUpdateValues>({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: {
      full_name: profile?.full_name || '',
      phone: profile?.phone || '',
      company_name: profile?.company_name || '',
      address: profile?.address || '',
    },
  });

  const passwordForm = useForm<PasswordChangeValues>({
    resolver: zodResolver(passwordChangeSchema),
  });

  useEffect(() => {
    if (profile) {
      profileForm.reset({
        full_name: profile.full_name || '',
        phone: profile.phone || '',
        company_name: profile.company_name || '',
        address: profile.address || '',
      });
    }
  }, [profile, profileForm]);

  const onProfileSubmit = async (values: ProfileUpdateValues) => {
    if (!user) return;
    try {
      await updateOwnProfile(user.id, values);
      await refreshProfile();
      toast.success('Profil diperbarui', 'Data akun Anda telah disimpan.');
    } catch (err) {
      toast.error('Gagal menyimpan profil', getErrorMessage(err));
    }
  };

  const onPasswordSubmit = async (values: PasswordChangeValues) => {
    try {
      await updateOwnPassword(values.new_password);
      passwordForm.reset();
      toast.success('Password diperbarui', 'Gunakan password baru untuk login berikutnya.');
    } catch (err) {
      toast.error('Gagal mengubah password', getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy-900">Profil & Keamanan Akun</h1>
        <p className="mt-1 text-sm text-slate-500">
          Kelola informasi kontak dan kredensial keamanan akun Anda.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="card-surface p-6 lg:col-span-7">
          <h2 className="text-base font-bold text-navy-900">Informasi Pribadi</h2>
          <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="mt-5 space-y-4">
            <Input label="Email Terdaftar" value={user?.email || ''} disabled />
            <Input
              label="Nama Lengkap"
              required
              error={profileForm.formState.errors.full_name?.message}
              {...profileForm.register('full_name')}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Nomor WhatsApp / Telepon"
                error={profileForm.formState.errors.phone?.message}
                {...profileForm.register('phone')}
              />
              <Input
                label="Perusahaan / Brand"
                error={profileForm.formState.errors.company_name?.message}
                {...profileForm.register('company_name')}
              />
            </div>
            <Textarea
              label="Alamat"
              rows={3}
              error={profileForm.formState.errors.address?.message}
              {...profileForm.register('address')}
            />
            <Button
              type="submit"
              loading={profileForm.formState.isSubmitting}
              leftIcon={<Save className="h-4 w-4" />}
            >
              Simpan Perubahan
            </Button>
          </form>
        </div>

        <div className="card-surface p-6 lg:col-span-5">
          <h2 className="text-base font-bold text-navy-900">Ubah Password</h2>
          <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="mt-5 space-y-4">
            <Input
              label="Password Baru"
              type="password"
              placeholder="Minimal 8 karakter"
              required
              error={passwordForm.formState.errors.new_password?.message}
              {...passwordForm.register('new_password')}
            />
            <Input
              label="Konfirmasi Password Baru"
              type="password"
              placeholder="Ulangi password baru"
              required
              error={passwordForm.formState.errors.confirm_password?.message}
              {...passwordForm.register('confirm_password')}
            />
            <Button
              type="submit"
              variant="secondary"
              loading={passwordForm.formState.isSubmitting}
              leftIcon={<KeyRound className="h-4 w-4" />}
            >
              Perbarui Password
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
