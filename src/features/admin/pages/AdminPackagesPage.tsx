import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { packageSchema, type PackageFormValues } from '@/schemas';
import { useAdminCrud } from '../hooks/useAdminCrud';
import { usePublicServices } from '@/features/public/hooks/usePublicData';
import type { ServicePackage } from '@/types/database';
import { DataTable, type ColumnDef } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { useToast } from '@/components/ui/ToastProvider';
import { formatCurrency, getErrorMessage, parseMultilineList } from '@/lib/utils';

export function AdminPackagesPage() {
  const toast = useToast();
  const { data: services = [] } = usePublicServices();
  const crud = useAdminCrud<ServicePackage>('packages', {
    table: 'packages',
    select: '*, service:services(id,title,slug)',
    searchColumns: ['name', 'description'],
    softDelete: true,
    defaultSortBy: 'sort_order',
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ServicePackage | null>(null);
  const [deleting, setDeleting] = useState<ServicePackage | null>(null);

  const form = useForm<PackageFormValues>({
    resolver: zodResolver(packageSchema),
  });

  const openCreate = () => {
    setEditing(null);
    form.reset({
      service_id: services[0]?.id || '',
      name: '',
      description: '',
      price: 3000000,
      delivery_days: 7,
      revisions: 2,
      features_text: '',
      is_popular: false,
      is_active: true,
      sort_order: 0,
    });
    setModalOpen(true);
  };

  const openEdit = (pkg: ServicePackage) => {
    setEditing(pkg);
    form.reset({
      service_id: pkg.service_id,
      name: pkg.name,
      description: pkg.description || '',
      price: Number(pkg.price || 0),
      delivery_days: pkg.delivery_days,
      revisions: pkg.revisions,
      features_text: (pkg.features ?? []).join('\n'),
      is_popular: pkg.is_popular,
      is_active: pkg.is_active,
      sort_order: pkg.sort_order,
    });
    setModalOpen(true);
  };

  const onSubmit = async (values: PackageFormValues) => {
    try {
      const payload = {
        service_id: values.service_id,
        name: values.name,
        description: values.description || null,
        price: values.price,
        delivery_days: values.delivery_days,
        revisions: values.revisions,
        features: parseMultilineList(values.features_text || ''),
        is_popular: values.is_popular,
        is_active: values.is_active,
        sort_order: values.sort_order,
      };
      if (editing) {
        await crud.updateMutation.mutateAsync({ id: editing.id, payload });
        toast.success('Paket diperbarui');
      } else {
        await crud.createMutation.mutateAsync(payload);
        toast.success('Paket berhasil dibuat');
      }
      setModalOpen(false);
    } catch (err) {
      toast.error('Gagal menyimpan paket', getErrorMessage(err));
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await crud.deleteMutation.mutateAsync(deleting.id);
      toast.success('Paket dihapus');
      setDeleting(null);
    } catch (err) {
      toast.error('Gagal menghapus paket', getErrorMessage(err));
    }
  };

  const columns: ColumnDef<ServicePackage>[] = [
    {
      key: 'name',
      header: 'Paket',
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-semibold text-navy-900">{r.name}</p>
          <p className="text-xs text-slate-500">{r.service?.title || '-'}</p>
        </div>
      ),
    },
    {
      key: 'price',
      header: 'Harga',
      sortable: true,
      render: (r) => <span className="font-bold text-navy-900">{formatCurrency(r.price)}</span>,
    },
    {
      key: 'delivery_days',
      header: 'Durasi & Revisi',
      sortable: true,
      render: (r) => (
        <span className="text-xs text-slate-600">
          {r.delivery_days} hari • {r.revisions}x revisi
        </span>
      ),
    },
    {
      key: 'is_active',
      header: 'Status',
      render: (r) => (
        <div className="flex gap-1.5">
          <Badge variant={r.is_active ? 'success' : 'neutral'}>{r.is_active ? 'Aktif' : 'Nonaktif'}</Badge>
          {r.is_popular && <Badge variant="blue">Populer</Badge>}
        </div>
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
          <h1 className="text-2xl font-extrabold text-navy-900">Packages</h1>
          <p className="mt-1 text-sm text-slate-500">Atur tier harga dan fitur paket untuk setiap layanan.</p>
        </div>
        <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
          Tambah Paket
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
            value={String(crud.filters.service_id || 'all')}
            onChange={(e) => crud.setFilter('service_id', e.target.value)}
            className="input-base w-auto py-2 text-xs"
          >
            <option value="all">Semua Layanan</option>
            {services.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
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
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Paket' : 'Tambah Paket Baru'}
        size="lg"
      >
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Layanan"
              required
              placeholder="-- Pilih Layanan --"
              options={services.map((s) => ({ value: s.id, label: s.title }))}
              error={form.formState.errors.service_id?.message}
              {...form.register('service_id')}
            />
            <Input
              label="Nama Paket"
              placeholder="Starter / Growth / Enterprise"
              required
              error={form.formState.errors.name?.message}
              {...form.register('name')}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Input label="Harga (Rp)" type="number" required error={form.formState.errors.price?.message} {...form.register('price')} />
            <Input label="Estimasi Hari" type="number" required {...form.register('delivery_days')} />
            <Input label="Jumlah Revisi" type="number" required {...form.register('revisions')} />
          </div>
          <Input label="Deskripsi Singkat" {...form.register('description')} />
          <Textarea label="Daftar Fitur Paket (1 baris per item)" rows={4} {...form.register('features_text')} />
          <div className="flex flex-wrap items-center gap-6">
            <Input label="Urutan" type="number" className="w-28" {...form.register('sort_order')} />
            <label className="mt-5 flex items-center gap-2 text-sm font-medium text-navy-900">
              <input type="checkbox" className="h-4 w-4 rounded" {...form.register('is_popular')} />
              Badge Populer
            </label>
            <label className="mt-5 flex items-center gap-2 text-sm font-medium text-navy-900">
              <input type="checkbox" className="h-4 w-4 rounded" {...form.register('is_active')} />
              Aktif
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" loading={form.formState.isSubmitting}>
              Simpan Paket
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        loading={crud.deleteMutation.isPending}
        title="Hapus Paket?"
        description={`Paket "${deleting?.name}" akan diarsipkan.`}
        confirmLabel="Hapus"
      />
    </div>
  );
}
