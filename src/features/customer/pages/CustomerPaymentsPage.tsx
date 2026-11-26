import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CreditCard, ExternalLink, Lock, ShieldCheck } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { paymentSubmitSchema, type PaymentSubmitValues } from '@/schemas';
import { useAuth } from '@/features/auth/AuthContext';
import { useCustomerOrders, useCustomerPayments } from '../hooks/useCustomerData';
import { useSiteSettings } from '@/features/public/hooks/usePublicData';
import { submitCustomerPayment } from '../services/customerService';
import { getPrivateFileSignedUrl } from '@/lib/storage';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { FileUpload } from '@/components/ui/FileUpload';
import { PaymentStatusBadge } from '@/components/ui/StatusBadge';
import { EmptyState } from '@/components/ui/EmptyState';
import { useToast } from '@/components/ui/ToastProvider';
import { formatCurrency, formatDate, getErrorMessage } from '@/lib/utils';

export function CustomerPaymentsPage() {
  const [searchParams] = useSearchParams();
  const initialOrderId = searchParams.get('order') || '';
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const toast = useToast();

  const { data: ordersRes } = useCustomerOrders({ page: 1, pageSize: 50 });
  const { data: payments = [], isLoading: loadingPayments } = useCustomerPayments();
  const { data: siteSettings } = useSiteSettings();

  const [proofFiles, setProofFiles] = useState<File[]>([]);
  const [openingId, setOpeningId] = useState<string | null>(null);

  const payableOrders = (ordersRes?.data ?? []).filter(
    (o) => o.payment_status !== 'paid' && !['Cancelled', 'Completed'].includes(o.status) && o.final_price > 0
  );

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PaymentSubmitValues>({
    resolver: zodResolver(paymentSubmitSchema),
    defaultValues: {
      order_id: initialOrderId,
      payment_method: 'Bank Transfer',
      payment_provider: 'Bank BCA',
      reference_number: '',
      notes: '',
    },
  });

  const selectedOrderId = watch('order_id');
  const selectedOrder = payableOrders.find((o) => o.id === selectedOrderId);

  const onSubmit = async (values: PaymentSubmitValues) => {
    if (!user) return;
    if (proofFiles.length === 0) {
      toast.error('Bukti transfer wajib diunggah');
      return;
    }
    try {
      await submitCustomerPayment({
        userId: user.id,
        order_id: values.order_id,
        payment_method: values.payment_method,
        payment_provider: values.payment_provider,
        reference_number: values.reference_number,
        notes: values.notes,
        proofFile: proofFiles[0],
      });
      toast.success(
        'Bukti pembayaran terkirim',
        'Tim keuangan Alfizar Studio akan memverifikasi pembayaran Anda.'
      );
      setProofFiles([]);
      reset();
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['customer', 'payments'] }),
        queryClient.invalidateQueries({ queryKey: ['customer', 'orders'] }),
      ]);
    } catch (err) {
      toast.error('Gagal mengirim pembayaran', getErrorMessage(err));
    }
  };

  const handleViewProof = async (paymentId: string, path: string) => {
    setOpeningId(paymentId);
    try {
      const url = await getPrivateFileSignedUrl('payment-proofs', path, 300);
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      toast.error('Gagal membuka bukti pembayaran', getErrorMessage(err));
    } finally {
      setOpeningId(null);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-navy-900">Pembayaran & Invoice</h1>
        <p className="mt-1 text-sm text-slate-500">
          Unggah bukti transfer untuk pesanan Anda. Nominal tagihan dikunci otomatis sesuai harga final
          resmi.
        </p>
      </div>

      {/* Official Bank Accounts */}
      {siteSettings?.paymentAccounts && (
        <div className="rounded-2xl border border-electric-200 bg-navy-900 p-6 text-white">
          <h2 className="text-base font-bold text-white">Rekening Resmi Alfizar Studio</h2>
          <p className="mt-1 text-xs text-slate-300">{siteSettings.paymentAccounts.payment_notes}</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {siteSettings.paymentAccounts.accounts.map((acc) => (
              <div key={acc.account_number} className="rounded-xl border border-white/10 bg-white/10 p-4">
                <p className="text-xs font-semibold text-electric-300">{acc.bank}</p>
                <p className="mt-1 font-mono text-lg font-extrabold text-white">{acc.account_number}</p>
                <p className="mt-0.5 text-xs text-slate-300">a.n. {acc.account_holder}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Payment Submission Form */}
        <div className="card-surface p-6 lg:col-span-5">
          <h2 className="text-base font-bold text-navy-900">Konfirmasi Pembayaran</h2>
          <p className="mt-1 text-xs text-slate-500">
            Bukti pembayaran disimpan di private storage dan diverifikasi oleh tim admin.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
            <Select
              label="Pilih Pesanan"
              required
              placeholder={
                payableOrders.length > 0
                  ? '-- Pilih Pesanan Belum Lunas --'
                  : 'Tidak ada pesanan yang perlu dibayar'
              }
              options={payableOrders.map((o) => ({
                value: o.id,
                label: `${o.order_number} — ${o.project_title} (${formatCurrency(o.final_price)})`,
              }))}
              error={errors.order_id?.message}
              {...register('order_id')}
            />

            {selectedOrder && (
              <div className="flex items-center justify-between rounded-xl bg-electric-50 px-4 py-3 text-sm">
                <span className="inline-flex items-center gap-1.5 font-medium text-navy-800">
                  <Lock className="h-3.5 w-3.5 text-electric-600" />
                  Nominal Tagihan Resmi
                </span>
                <span className="font-extrabold text-electric-700">
                  {formatCurrency(selectedOrder.final_price)}
                </span>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                label="Metode Pembayaran"
                required
                options={[
                  { value: 'Bank Transfer', label: 'Bank Transfer' },
                  { value: 'Virtual Account', label: 'Virtual Account' },
                  { value: 'QRIS', label: 'QRIS' },
                  { value: 'E-Wallet', label: 'E-Wallet' },
                ]}
                error={errors.payment_method?.message}
                {...register('payment_method')}
              />
              <Input
                label="Bank / Provider"
                placeholder="BCA / Mandiri / GoPay"
                required
                error={errors.payment_provider?.message}
                {...register('payment_provider')}
              />
            </div>

            <Input
              label="Nomor Referensi / Nama Pengirim"
              placeholder="Contoh: TRF-20261126 / Budi Santoso"
              required
              error={errors.reference_number?.message}
              {...register('reference_number')}
            />

            <FileUpload
              label="Bukti Transfer (Private Storage)"
              accept=".png,.jpg,.jpeg,.webp,.pdf"
              maxSizeMB={10}
              files={proofFiles}
              onChange={setProofFiles}
            />

            <Textarea
              label="Catatan (Opsional)"
              rows={2}
              placeholder="Catatan tambahan untuk tim keuangan..."
              error={errors.notes?.message}
              {...register('notes')}
            />

            <Button
              type="submit"
              className="w-full"
              loading={isSubmitting}
              disabled={payableOrders.length === 0}
              leftIcon={<CreditCard className="h-4 w-4" />}
            >
              Kirim Konfirmasi Pembayaran
            </Button>

            <p className="flex items-start gap-1.5 text-[11px] text-slate-500">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-electric-600" />
              Status verifikasi hanya dapat diubah oleh Admin Alfizar Studio setelah dana terkonfirmasi.
            </p>
          </form>
        </div>

        {/* Payment History */}
        <div className="card-surface p-6 lg:col-span-7">
          <h2 className="text-base font-bold text-navy-900">Riwayat Transaksi Anda</h2>
          <div className="mt-4">
            {loadingPayments ? (
              <p className="text-sm text-slate-500">Memuat riwayat pembayaran...</p>
            ) : payments.length === 0 ? (
              <EmptyState
                title="Belum Ada Pembayaran"
                description="Riwayat konfirmasi pembayaran dan invoice Anda akan muncul di sini."
              />
            ) : (
              <div className="space-y-3">
                {payments.map((pay) => (
                  <div
                    key={pay.id}
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 p-4 sm:flex-row sm:items-center"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-navy-900">
                          {pay.invoice_number}
                        </span>
                        <PaymentStatusBadge status={pay.status} />
                      </div>
                      <p className="text-sm font-semibold text-navy-900">
                        {pay.order?.order_number} — {pay.order?.project_title}
                      </p>
                      <p className="text-xs text-slate-500">
                        {pay.payment_method} ({pay.payment_provider || '-'}) • Ref:{' '}
                        {pay.reference_number || '-'} • {formatDate(pay.created_at, true)}
                      </p>
                      {pay.admin_notes && (
                        <p className="text-xs font-medium text-slate-600">
                          Catatan Admin: {pay.admin_notes}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-3 sm:flex-col sm:items-end">
                      <span className="text-base font-extrabold text-navy-900">
                        {formatCurrency(pay.amount)}
                      </span>
                      {pay.proof_file_path && (
                        <Button
                          size="sm"
                          variant="outline"
                          loading={openingId === pay.id}
                          onClick={() => handleViewProof(pay.id, pay.proof_file_path!)}
                          leftIcon={<ExternalLink className="h-3.5 w-3.5" />}
                        >
                          Lihat Bukti
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
