import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { promotionSchema, type PromotionFormValues } from '@/schemas';
import { useAdminCrud } from '../hooks/useAdminCrud';
import type { Promotion } from '@/types/database';
import { DataTable, type ColumnDef } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { useToast } from '@/components/ui/ToastProvider';
import { formatCurrency, formatDate, getErrorMessage } from '@/lib/utils';

export function AdminPromotionsPage() {
  const toast = useToast();
  const crud = useAdminCrud<Promotion>('promotions', {
    table: 'promotions',
    searchColumns: ['code', 'title', 'description'],
    softDelete: true,
    defaultSortBy: 'created_at',
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Promotion | null>(null);
  const [deleting, setDeleting] = useState<Promotion | null>(null);

  const form = useForm<PromotionFormValues>({
    resolver: zodResolver(promotionSchema),
  });

  const openCreate = () => {
    setEditing(null);
    form.reset({
      code: '',
      title: '',
      description: '',
      discount_type: 'percentage',
      discount_value: 10,
      min_order_amount: 0,
      max_discount_amount: '',
      usage_limit: '',
      starts_at: '',
      expires_at: '',
      is_active: true,
    });
    setModalOpen(true);
  };

  const openEdit = (promo: Promotion) => {
    setEditing(promo);
    form.reset({
      code: promo.code,
      title: promo.title,
      description: promo.description || '',
      discount_type: promo.discount_type,
      discount_value: Number(promo.discount_value),
      min_order_amount: Number(promo.min_order_amount || 0),
      max_discount_amount: promo.max_discount_amount ?? '',
      usage_limit: promo.usage_limit ?? '',
      starts_at: promo.starts_at ? promo.starts_at.slice(0, 16) : '',
      expires_at: promo.expires_at ? promo.expires_at.slice(0, 16) : '',
      is_active: promo.is_active,
    });
    setModalOpen(true);
  };

  const onSubmit = async (values: PromotionFormValues) => {
    try {
      const payload = {
        code: values.code.toUpperCase().trim(),
        title: values.title,
        description: values.description || null,
        discount_type: values.discount_type,
        discount_value: values.discount_value,
        min_order_amount: values.min_order_amount || 0,
        max_discount_amount:
          values.max_discount_amount === '' || values.max_discount_amount === undefined
            ? null
            : Number(values.max_discount_amount),
        usage_limit:
          values.usage_limit === '' || values.usage_limit === undefined
            ? null
            : Number(values.usage_limit),
        starts_at: values.starts_at ? new Date(values.starts_at).toISOString() : null,
        expires_at: values.expires_at ? new Date(values.expires_at).toISOString() : null,
        is_active: values.is_active,
      };
      if (editing) {
        await crud.updateMutation.mutateAsync({ id: editing.id, payload });
        toast.success('Promo diperbarui');
      } else {
        await crud.createMutation.mutateAsync(payload);
        toast.success('Promo berhasil dibuat');
      }
      setModalOpen(false);
    } catch (err) {
      toast.error('Gagal menyimpan promo', getErrorMessage(err));
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await crud.deleteMutation.mutateAsync(deleting.id);
      toast.success('Promo dihapus');
      setDeleting(null);
    } catch (err) {
      toast.error('Gagal menghapus promo', getErrorMessage(err));
    }
  };

  const columns: ColumnDef<Promotion>[] = [
    {
      key: 'code',
      header: 'Kode Promo',
      sortable: true,
      render: (r) => (
        <div>
          <span className="rounded-lg bg-electric-50 px-2.5 py-1 font-mono text-xs font-extrabold text-electric-700">
            {r.code}
          </span>
          <p className="mt-1 text-xs font-semibold text-navy-900">{r.title}</p>
        </div>
      ),
    },
    {
      key: 'discount_value',
      header: 'Diskon',
      sortable: true,
      render: (r) => (
        <span className="font-bold text-navy-900">
          {r.discount_type === 'percentage'
            ? `${r.discount_value}%`
            : formatCurrency(r.discount_value)}
        </span>
      ),
    },
    {
      key: 'usage_count',
      header: 'Penggunaan',
      sortable: true,
      render: (r) => (
        <span className="font-mono text-xs text-slate-600">
          {r.usage_count} / {r.usage_limit ?? '∞'}
        </span>
      ),
    },
    {
      key: 'expires_at',
      header: 'Berlaku Hingga',
      sortable: true,
      render: (r) => <span className="text-xs text-slate-500">{r.expires_at ? formatDate(r.expires_at) : 'Tanpa batas'}</span>,
    },
    {
      key: 'is_active',
      header: 'Status',
      render: (r) => (
        <Badge variant={r.is_active ? 'success' : 'neutral'}>{r.is_active ? 'Aktif' : 'Nonaktif'}</Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Aksi',
      render: (r) => (
        <div className="flex gap-1.5">
          <Button size="sm" variant="outline" onClick={() => openEdit(r)} leftIcon={<Edit3 className="h-3.5 w-3.5" />}>
            Edit
          </Button>
          <Button size="sm" variant="ghost" className="text-red-600 hover:bg-red-50" onClick={() => setDeleting(r)}>
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Promotions</h1>
          <p className="mt-1 text-sm text-slate-500">
            Kelola kode voucher diskon yang tervalidasi otomatis di sisi server saat booking.
          </p>
        </div>
        <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
          Buat Promo
        </Button>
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
        filtersSlot={
          <select
            value={String(crud.filters.is_active ?? 'all')}
            onChange={(e) =>
              crud.setFilter('is_active', e.target.value === 'all' ? 'all' : e.target.value === 'true')
            }
            className="input-base w-auto py-2 text-xs"
          >
            <option value="all">Semua Status</option>
            <option value="true">Aktif</option>
            <option value="false">Nonaktif</option>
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
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Promo' : 'Buat Kode Promo Baru'}
        size="lg"
      >
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Kode Promo"
              placeholder="ALFIZAR20"
              className="uppercase"
              required
              error={form.formState.errors.code?.message}
              {...form.register('code')}
            />
            <Input label="Judul Promo" required error={form.formState.errors.title?.message} {...form.register('title')} />
          </div>
          <Textarea label="Deskripsi" rows={2} {...form.register('description')} />
          <div className="grid gap-4 sm:grid-cols-3">
            <Select
              label="Tipe Diskon"
              options={[
                { value: 'percentage', label: 'Persentase (%)' },
                { value: 'fixed', label: 'Potongan Tetap (Rp)' },
              ]}
              {...form.register('discount_type')}
            />
            <Input
              label="Nilai Diskon"
              type="number"
              required
              error={form.formState.errors.discount_value?.message}
              {...form.register('discount_value')}
            />
            <Input label="Min. Order (Rp)" type="number" {...form.register('min_order_amount')} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Maksimal Diskon (Rp, opsional)" type="number" {...form.register('max_discount_amount')} />
            <Input label="Batas Kuota Penggunaan (opsional)" type="number" {...form.register('usage_limit')} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Mulai Berlaku" type="datetime-local" {...form.register('starts_at')} />
            <Input label="Berakhir Pada" type="datetime-local" {...form.register('expires_at')} />
          </div>
          <label className="flex items-center gap-2 text-sm font-medium text-navy-900">
            <input type="checkbox" className="h-4 w-4 rounded" {...form.register('is_active')} />
            Promo aktif
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" loading={form.formState.isSubmitting}>
              Simpan Promo
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        loading={crud.deleteMutation.isPending}
        title="Hapus Promo?"
        description={`Kode promo ${deleting?.code} akan dinonaktifkan dan diarsipkan.`}
        confirmLabel="Hapus"
      />
    </div>
  );
}
