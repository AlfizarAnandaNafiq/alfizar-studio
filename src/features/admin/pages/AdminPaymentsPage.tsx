import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckSquare, ExternalLink, Trash2 } from 'lucide-react';
import { adminPaymentVerifySchema, type AdminPaymentVerifyValues } from '@/schemas';
import { useAdminCrud } from '../hooks/useAdminCrud';
import { adminVerifyPayment } from '../services/adminCrudService';
import { useAuth } from '@/features/auth/AuthContext';
import { PAYMENT_STATUSES, type Payment } from '@/types/database';
import { DataTable, type ColumnDef } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { PaymentStatusBadge } from '@/components/ui/StatusBadge';
import { useToast } from '@/components/ui/ToastProvider';
import { getPrivateFileSignedUrl } from '@/lib/storage';
import { formatCurrency, formatDate, getErrorMessage } from '@/lib/utils';

export function AdminPaymentsPage() {
  const { isSuperAdmin } = useAuth();
  const toast = useToast();
  const crud = useAdminCrud<Payment>('payments', {
    table: 'payments',
    select:
      '*, order:orders(id,order_number,project_title,final_price,status), customer:profiles(id,full_name,email)',
    searchColumns: ['invoice_number', 'payment_method', 'reference_number'],
    softDelete: false,
    defaultSortBy: 'created_at',
  });

  const [verifying, setVerifying] = useState<Payment | null>(null);
  const [deleting, setDeleting] = useState<Payment | null>(null);

  const form = useForm<AdminPaymentVerifyValues>({
    resolver: zodResolver(adminPaymentVerifySchema),
  });

  const openVerify = (payment: Payment) => {
    setVerifying(payment);
    form.reset({
      status: payment.status === 'submitted' ? 'verified' : payment.status,
      admin_notes: payment.admin_notes || '',
    });
  };

  const handleVerifySubmit = async (values: AdminPaymentVerifyValues) => {
    if (!verifying) return;
    try {
      await adminVerifyPayment({
        paymentId: verifying.id,
        status: values.status,
        adminNotes: values.admin_notes || null,
      });
      toast.success('Pembayaran diperbarui', `Invoice ${verifying.invoice_number} → ${values.status}`);
      setVerifying(null);
      await crud.invalidate();
    } catch (err) {
      toast.error('Gagal memverifikasi pembayaran', getErrorMessage(err));
    }
  };

  const handleOpenProof = async (path: string) => {
    try {
      const url = await getPrivateFileSignedUrl('payment-proofs', path, 300);
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      toast.error('Gagal membuka bukti pembayaran', getErrorMessage(err));
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await crud.deleteMutation.mutateAsync(deleting.id);
      toast.success('Data pembayaran dihapus');
      setDeleting(null);
    } catch (err) {
      toast.error('Gagal menghapus data', getErrorMessage(err));
    }
  };

  const columns: ColumnDef<Payment>[] = [
    {
      key: 'invoice_number',
      header: 'Invoice',
      sortable: true,
      render: (row) => (
        <div>
          <p className="font-mono text-xs font-bold text-navy-900">{row.invoice_number}</p>
          <p className="text-xs text-electric-700">{row.order?.order_number || '-'}</p>
        </div>
      ),
    },
    {
      key: 'customer_id',
      header: 'Pelanggan',
      render: (row) => (
        <div className="text-xs">
          <p className="font-semibold text-navy-900">{row.customer?.full_name || '-'}</p>
          <p className="text-slate-500">{row.customer?.email || '-'}</p>
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Nominal',
      sortable: true,
      render: (row) => <span className="font-extrabold text-navy-900">{formatCurrency(row.amount)}</span>,
    },
    {
      key: 'payment_method',
      header: 'Metode',
      render: (row) => (
        <div className="text-xs">
          <p className="font-semibold text-navy-900">{row.payment_method}</p>
          <p className="text-slate-500">{row.payment_provider || row.reference_number || '-'}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (row) => <PaymentStatusBadge status={row.status} />,
    },
    {
      key: 'created_at',
      header: 'Tanggal',
      sortable: true,
      render: (row) => <span className="text-xs text-slate-500">{formatDate(row.created_at, true)}</span>,
    },
    {
      key: 'actions',
      header: 'Aksi',
      render: (row) => (
        <div className="flex items-center gap-1.5">
          {row.proof_file_path && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => void handleOpenProof(row.proof_file_path!)}
              leftIcon={<ExternalLink className="h-3.5 w-3.5" />}
            >
              Bukti
            </Button>
          )}
          <Button
            size="sm"
            variant="secondary"
            onClick={() => openVerify(row)}
            leftIcon={<CheckSquare className="h-3.5 w-3.5" />}
          >
            Verifikasi
          </Button>
          {isSuperAdmin && (
            <Button
              size="sm"
              variant="ghost"
              className="text-red-600 hover:bg-red-50"
              onClick={() => setDeleting(row)}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy-900">Manajemen Pembayaran (Payments)</h1>
        <p className="mt-1 text-sm text-slate-500">
          Verifikasi bukti transfer pelanggan, sinkronisasi otomatis status pesanan ke Paid, dan audit
          invoice.
        </p>
      </div>

      <DataTable
        columns={columns}
        data={crud.data?.data ?? []}
        rowKey={(r) => r.id}
        loading={crud.isLoading}
        error={crud.error ? getErrorMessage(crud.error) : null}
        onRetry={() => void crud.refetch()}
        search={crud.search}
        onSearchChange={crud.setSearch}
        searchPlaceholder="Cari invoice, metode, atau nomor referensi..."
        filtersSlot={
          <select
            value={String(crud.filters.status || 'all')}
            onChange={(e) => crud.setFilter('status', e.target.value)}
            className="input-base w-auto py-2 text-xs"
          >
            <option value="all">Semua Status</option>
            {PAYMENT_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        }
        sortBy={crud.sortBy}
        sortDir={crud.sortDir}
        onSortChange={crud.handleSort}
        page={crud.page}
        pageSize={10}
        total={crud.data?.total ?? 0}
        onPageChange={crud.setPage}
      />

      <Modal
        open={Boolean(verifying)}
        onClose={() => setVerifying(null)}
        title={verifying ? `Verifikasi ${verifying.invoice_number}` : ''}
        description={verifying ? `Nominal: ${formatCurrency(verifying.amount)}` : ''}
        size="md"
      >
        <form onSubmit={form.handleSubmit(handleVerifySubmit)} className="space-y-4">
          <Select
            label="Keputusan Status Pembayaran"
            required
            options={PAYMENT_STATUSES.map((st) => ({ value: st, label: st.toUpperCase() }))}
            error={form.formState.errors.status?.message}
            {...form.register('status')}
          />
          <Textarea
            label="Catatan Admin (Terkirim ke Klien jika ditolak)"
            rows={3}
            error={form.formState.errors.admin_notes?.message}
            {...form.register('admin_notes')}
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setVerifying(null)}>
              Batal
            </Button>
            <Button type="submit" loading={form.formState.isSubmitting}>
              Simpan Verifikasi
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        loading={crud.deleteMutation.isPending}
        title="Hapus Data Pembayaran?"
        description={`Invoice ${deleting?.invoice_number} akan dihapus permanen.`}
        confirmLabel="Hapus Permanen"
      />
    </div>
  );
}
