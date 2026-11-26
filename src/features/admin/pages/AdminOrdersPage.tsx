import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Download, Edit3, FileText, Trash2, Upload } from 'lucide-react';
import { adminOrderUpdateSchema, type AdminOrderUpdateValues } from '@/schemas';
import { useAdminCrud } from '../hooks/useAdminCrud';
import { adminUpdateOrderStatus } from '../services/adminCrudService';
import {
  fetchCustomerOrderDetail,
  uploadCustomerOrderFile,
} from '@/features/customer/services/customerService';
import { useAuth } from '@/features/auth/AuthContext';
import { ORDER_STATUSES, type Order, type OrderFile } from '@/types/database';
import { DataTable, type ColumnDef } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { FileUpload } from '@/components/ui/FileUpload';
import { OrderStatusBadge, PaymentSummaryBadge } from '@/components/ui/StatusBadge';
import { useToast } from '@/components/ui/ToastProvider';
import { getPrivateFileSignedUrl } from '@/lib/storage';
import { formatCurrency, formatDate, getErrorMessage } from '@/lib/utils';

export function AdminOrdersPage() {
  const { user } = useAuth();
  const toast = useToast();
  const crud = useAdminCrud<Order>('orders', {
    table: 'orders',
    select:
      '*, customer:profiles(id,full_name,email,phone), service:services(id,title), package:packages(id,name)',
    searchColumns: ['order_number', 'project_title', 'brand_name'],
    softDelete: true,
    defaultSortBy: 'created_at',
  });

  const [editing, setEditing] = useState<Order | null>(null);
  const [deleting, setDeleting] = useState<Order | null>(null);
  const [orderFiles, setOrderFiles] = useState<OrderFile[]>([]);
  const [deliverableFiles, setDeliverableFiles] = useState<File[]>([]);
  const [uploadingFile, setUploadingFile] = useState(false);

  const form = useForm<AdminOrderUpdateValues>({
    resolver: zodResolver(adminOrderUpdateSchema),
  });

  const openManageModal = async (order: Order) => {
    setEditing(order);
    setDeliverableFiles([]);
    form.reset({
      status: order.status,
      quoted_price: order.quoted_price ?? '',
      final_price: Number(order.final_price || 0),
      note: '',
      admin_notes: order.admin_notes || '',
    });
    try {
      const detail = await fetchCustomerOrderDetail(order.id);
      setOrderFiles(detail.files);
    } catch {
      setOrderFiles([]);
    }
  };

  const onSaveOrder = async (values: AdminOrderUpdateValues) => {
    if (!editing) return;
    try {
      await adminUpdateOrderStatus({
        orderId: editing.id,
        status: values.status,
        quotedPrice: values.quoted_price === '' ? null : Number(values.quoted_price),
        finalPrice: Number(values.final_price),
        note: values.note || null,
        adminNotes: values.admin_notes || null,
      });
      toast.success('Pesanan diperbarui', `Status ${editing.order_number} kini ${values.status}.`);
      setEditing(null);
      await crud.invalidate();
    } catch (err) {
      toast.error('Gagal memperbarui pesanan', getErrorMessage(err));
    }
  };

  const handleUploadDeliverable = async () => {
    if (!editing || !user || deliverableFiles.length === 0) return;
    setUploadingFile(true);
    try {
      for (const file of deliverableFiles) {
        await uploadCustomerOrderFile({
          orderId: editing.id,
          userId: editing.customer_id,
          file,
          category: 'deliverable',
        });
      }
      const detail = await fetchCustomerOrderDetail(editing.id);
      setOrderFiles(detail.files);
      setDeliverableFiles([]);
      toast.success('Deliverable berhasil diunggah');
    } catch (err) {
      toast.error('Upload deliverable gagal', getErrorMessage(err));
    } finally {
      setUploadingFile(false);
    }
  };

  const handleDownloadFile = async (path: string) => {
    try {
      const url = await getPrivateFileSignedUrl('order-files', path, 300);
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      toast.error('Gagal membuka file', getErrorMessage(err));
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await crud.deleteMutation.mutateAsync(deleting.id);
      toast.success('Pesanan diarsipkan (soft delete)');
      setDeleting(null);
    } catch (err) {
      toast.error('Gagal menghapus pesanan', getErrorMessage(err));
    }
  };

  const columns: ColumnDef<Order>[] = [
    {
      key: 'order_number',
      header: 'No. Pesanan',
      sortable: true,
      render: (row) => (
        <div>
          <p className="font-mono text-xs font-bold text-electric-700">{row.order_number}</p>
          <p className="text-xs font-semibold text-navy-900">{row.project_title}</p>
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
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (row) => <OrderStatusBadge status={row.status} />,
    },
    {
      key: 'payment_status',
      header: 'Pembayaran',
      render: (row) => <PaymentSummaryBadge status={row.payment_status} />,
    },
    {
      key: 'final_price',
      header: 'Harga Final',
      sortable: true,
      render: (row) => <span className="font-bold text-navy-900">{formatCurrency(row.final_price)}</span>,
    },
    {
      key: 'created_at',
      header: 'Tanggal',
      sortable: true,
      render: (row) => <span className="text-xs text-slate-500">{formatDate(row.created_at)}</span>,
    },
    {
      key: 'actions',
      header: 'Aksi',
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <Button
            size="sm"
            variant="outline"
            onClick={() => void openManageModal(row)}
            leftIcon={<Edit3 className="h-3.5 w-3.5" />}
          >
            Kelola
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="text-red-600 hover:bg-red-50"
            onClick={() => setDeleting(row)}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy-900">Manajemen Pesanan (Orders)</h1>
        <p className="mt-1 text-sm text-slate-500">
          Kelola status pesanan, tetapkan harga penawaran/final, pantau brief, dan unggah deliverable.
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
        searchPlaceholder="Cari AS-YYYY-XXXXX, judul, atau brand..."
        filtersSlot={
          <select
            value={String(crud.filters.status || 'all')}
            onChange={(e) => crud.setFilter('status', e.target.value)}
            className="input-base w-auto py-2 text-xs"
          >
            <option value="all">Semua Status</option>
            {ORDER_STATUSES.map((st) => (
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
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing ? `Kelola Pesanan ${editing.order_number}` : ''}
        description={editing?.project_title}
        size="xl"
      >
        {editing && (
          <div className="space-y-6">
            <div className="rounded-xl bg-slate-50 p-4 text-xs space-y-2">
              <p className="font-bold text-navy-900">Brief Klien:</p>
              <p className="whitespace-pre-line text-slate-700">{editing.project_brief}</p>
            </div>

            <form onSubmit={form.handleSubmit(onSaveOrder)} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <Select
                  label="Status Pesanan"
                  required
                  options={ORDER_STATUSES.map((s) => ({ value: s, label: s }))}
                  error={form.formState.errors.status?.message}
                  {...form.register('status')}
                />
                <Input
                  label="Quoted Price (Rp)"
                  type="number"
                  error={form.formState.errors.quoted_price?.message}
                  {...form.register('quoted_price')}
                />
                <Input
                  label="Final Price (Rp)"
                  type="number"
                  required
                  error={form.formState.errors.final_price?.message}
                  {...form.register('final_price')}
                />
              </div>

              <Input
                label="Catatan Perubahan Status (Tampil di Tracking Klien)"
                placeholder="Misal: Penawaran resmi telah dikirim, silakan lanjutkan pembayaran."
                error={form.formState.errors.note?.message}
                {...form.register('note')}
              />

              <Textarea
                label="Catatan Internal Admin"
                rows={2}
                error={form.formState.errors.admin_notes?.message}
                {...form.register('admin_notes')}
              />

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setEditing(null)}>
                  Batal
                </Button>
                <Button type="submit" loading={form.formState.isSubmitting}>
                  Simpan & Update Status
                </Button>
              </div>
            </form>

            {/* Files & Deliverables */}
            <div className="border-t border-slate-100 pt-5 space-y-4">
              <h3 className="text-sm font-bold text-navy-900">File Pesanan & Deliverables (Private)</h3>
              {orderFiles.length === 0 ? (
                <p className="text-xs text-slate-500">Belum ada file terlampir.</p>
              ) : (
                <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                  {orderFiles.map((f) => (
                    <li key={f.id} className="flex items-center justify-between px-4 py-2.5 text-xs">
                      <span className="inline-flex items-center gap-2 font-medium text-navy-900">
                        <FileText className="h-4 w-4 text-electric-600" />
                        {f.file_name} ({f.file_category})
                      </span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => void handleDownloadFile(f.file_path)}
                        leftIcon={<Download className="h-3.5 w-3.5" />}
                      >
                        Signed URL
                      </Button>
                    </li>
                  ))}
                </ul>
              )}

              <FileUpload
                label="Unggah Deliverable untuk Klien"
                multiple
                maxSizeMB={25}
                files={deliverableFiles}
                onChange={setDeliverableFiles}
              />
              {deliverableFiles.length > 0 && (
                <Button
                  size="sm"
                  variant="secondary"
                  loading={uploadingFile}
                  onClick={handleUploadDeliverable}
                  leftIcon={<Upload className="h-4 w-4" />}
                >
                  Unggah Deliverable
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        loading={crud.deleteMutation.isPending}
        title="Arsipkan Pesanan?"
        description={`Pesanan ${deleting?.order_number} akan di-soft-delete dan disembunyikan dari daftar aktif.`}
        confirmLabel="Ya, Arsipkan"
      />
    </div>
  );
}
