import { useEffect, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { useSiteSettings } from '@/features/public/hooks/usePublicData';
import { upsertSiteContent } from '../services/adminCrudService';
import { useAuth } from '@/features/auth/AuthContext';
import type { BankAccountSetting, StudioGeneralSettings } from '@/types/common';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/ToastProvider';
import { getErrorMessage } from '@/lib/utils';

export function AdminSettingsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const toast = useToast();
  const { data: siteData } = useSiteSettings();

  const [general, setGeneral] = useState<StudioGeneralSettings>({
    studio_name: 'Alfizar Studio',
    tagline: '',
    email: '',
    phone: '',
    whatsapp_number: '',
    address: '',
    working_hours: '',
    instagram_url: '',
    linkedin_url: '',
    dribbble_url: '',
  });

  const [accounts, setAccounts] = useState<BankAccountSetting[]>([]);
  const [paymentNotes, setPaymentNotes] = useState('');
  const [savingGeneral, setSavingGeneral] = useState(false);
  const [savingPayment, setSavingPayment] = useState(false);

  useEffect(() => {
    if (siteData) {
      setGeneral(siteData.general);
      setAccounts(siteData.paymentAccounts.accounts);
      setPaymentNotes(siteData.paymentAccounts.payment_notes);
    }
  }, [siteData]);

  const handleSaveGeneral = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingGeneral(true);
    try {
      await upsertSiteContent({
        section: 'settings',
        content_key: 'general',
        title: general.studio_name,
        content: general.tagline,
        metadata: general as unknown as Record<string, unknown>,
        is_published: true,
        updated_by: user?.id || null,
      });
      await queryClient.invalidateQueries({ queryKey: ['public', 'site-settings'] });
      toast.success('Pengaturan umum disimpan');
    } catch (err) {
      toast.error('Gagal menyimpan pengaturan', getErrorMessage(err));
    } finally {
      setSavingGeneral(false);
    }
  };

  const handleSavePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPayment(true);
    try {
      await upsertSiteContent({
        section: 'settings',
        content_key: 'payment_accounts',
        title: 'Rekening Pembayaran Resmi',
        content: paymentNotes,
        metadata: { accounts, payment_notes: paymentNotes },
        is_published: true,
        updated_by: user?.id || null,
      });
      await queryClient.invalidateQueries({ queryKey: ['public', 'site-settings'] });
      toast.success('Pengaturan rekening pembayaran disimpan');
    } catch (err) {
      toast.error('Gagal menyimpan rekening', getErrorMessage(err));
    } finally {
      setSavingPayment(false);
    }
  };

  const updateAccount = (index: number, field: keyof BankAccountSetting, value: string) => {
    setAccounts((prev) => prev.map((acc, i) => (i === index ? { ...acc, [field]: value } : acc)));
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-navy-900">Application Settings</h1>
        <p className="mt-1 text-sm text-slate-500">
          Konfigurasi identitas studio, kontak WhatsApp, sosial media, dan rekening pembayaran resmi.
        </p>
      </div>

      {/* General Settings */}
      <form onSubmit={handleSaveGeneral} className="card-surface p-6 space-y-5">
        <h2 className="text-base font-bold text-navy-900">Identitas & Kontak Studio</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Nama Studio"
            value={general.studio_name}
            onChange={(e) => setGeneral({ ...general, studio_name: e.target.value })}
            required
          />
          <Input
            label="Tagline"
            value={general.tagline}
            onChange={(e) => setGeneral({ ...general, tagline: e.target.value })}
          />
          <Input
            label="Email Resmi"
            type="email"
            value={general.email}
            onChange={(e) => setGeneral({ ...general, email: e.target.value })}
          />
          <Input
            label="Nomor Telepon Tampil"
            value={general.phone}
            onChange={(e) => setGeneral({ ...general, phone: e.target.value })}
          />
          <Input
            label="Nomor WhatsApp (Format Internasional, misal 62812...)"
            value={general.whatsapp_number}
            onChange={(e) => setGeneral({ ...general, whatsapp_number: e.target.value })}
          />
          <Input
            label="Jam Operasional"
            value={general.working_hours}
            onChange={(e) => setGeneral({ ...general, working_hours: e.target.value })}
          />
        </div>
        <Input
          label="Alamat Kantor"
          value={general.address}
          onChange={(e) => setGeneral({ ...general, address: e.target.value })}
        />
        <div className="grid gap-4 sm:grid-cols-3">
          <Input
            label="Instagram URL"
            value={general.instagram_url}
            onChange={(e) => setGeneral({ ...general, instagram_url: e.target.value })}
          />
          <Input
            label="LinkedIn URL"
            value={general.linkedin_url}
            onChange={(e) => setGeneral({ ...general, linkedin_url: e.target.value })}
          />
          <Input
            label="Dribbble URL"
            value={general.dribbble_url}
            onChange={(e) => setGeneral({ ...general, dribbble_url: e.target.value })}
          />
        </div>
        <Button type="submit" loading={savingGeneral} leftIcon={<Save className="h-4 w-4" />}>
          Simpan Pengaturan Umum
        </Button>
      </form>

      {/* Bank Account Settings */}
      <form onSubmit={handleSavePayment} className="card-surface p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-navy-900">Rekening Pembayaran Resmi</h2>
            <p className="text-xs text-slate-500">
              Ditampilkan pada halaman Booking Success dan Customer Payments.
            </p>
          </div>
          <Button
            size="sm"
            variant="outline"
            leftIcon={<Plus className="h-3.5 w-3.5" />}
            onClick={() =>
              setAccounts((prev) => [
                ...prev,
                { bank: '', account_number: '', account_holder: '' },
              ])
            }
          >
            Tambah Rekening
          </Button>
        </div>

        <div className="space-y-3">
          {accounts.map((acc, idx) => (
            <div
              key={idx}
              className="grid items-end gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-12"
            >
              <div className="sm:col-span-3">
                <Input
                  label="Nama Bank"
                  value={acc.bank}
                  onChange={(e) => updateAccount(idx, 'bank', e.target.value)}
                />
              </div>
              <div className="sm:col-span-4">
                <Input
                  label="Nomor Rekening"
                  value={acc.account_number}
                  onChange={(e) => updateAccount(idx, 'account_number', e.target.value)}
                />
              </div>
              <div className="sm:col-span-4">
                <Input
                  label="Atas Nama"
                  value={acc.account_holder}
                  onChange={(e) => updateAccount(idx, 'account_holder', e.target.value)}
                />
              </div>
              <div className="sm:col-span-1">
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-red-600 hover:bg-red-50"
                  onClick={() => setAccounts((prev) => prev.filter((_, i) => i !== idx))}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        <Textarea
          label="Catatan Instruksi Pembayaran"
          rows={2}
          value={paymentNotes}
          onChange={(e) => setPaymentNotes(e.target.value)}
        />

        <Button type="submit" variant="secondary" loading={savingPayment} leftIcon={<Save className="h-4 w-4" />}>
          Simpan Rekening Pembayaran
        </Button>
      </form>
    </div>
  );
}
