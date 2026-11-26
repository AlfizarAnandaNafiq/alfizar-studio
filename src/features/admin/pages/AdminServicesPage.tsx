import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { serviceSchema, type ServiceFormValues } from '@/schemas';
import { useAdminCrud } from '../hooks/useAdminCrud';
import { useCategories } from '@/features/public/hooks/usePublicData';
import type { Service } from '@/types/database';
import { DataTable, type ColumnDef } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { useToast } from '@/components/ui/ToastProvider';
import { uploadPublicMedia } from '@/lib/storage';
import { formatCurrency, getErrorMessage, parseMultilineList, slugify } from '@/lib/utils';

export function AdminServicesPage() {
  const toast = useToast();
  const { data: categories = [] } = useCategories();
  const crud = useAdminCrud<Service>('services', {
    table: 'services',
    select: '*, category:categories(id,name,slug)',
    searchColumns: ['title', 'slug', 'short_description'],
    softDelete: true,
    defaultSortBy: 'sort_order',
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);
  const [deleting, setDeleting] = useState<Service | null>(null);
  const [uploadingThumb, setUploadingThumb] = useState(false);

  const form = useForm<ServiceFormValues>({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      category_id: '',
      title: '',
      slug: '',
      short_description: '',
      description: '',
      thumbnail_url: '',
      starting_price: 0,
      estimated_days: 7,
      deliverables_text: '',
      features_text: '',
      is_featured: false,
      is_active: true,
      sort_order: 0,
    },
  });

  const openCreate = () => {
    setEditing(null);
    form.reset({
      category_id: categories[0]?.id || '',
      title: '',
      slug: '',
      short_description: '',
      description: '',
      thumbnail_url: '',
      starting_price: 2500000,
      estimated_days: 7,
      deliverables_text: '',
      features_text: '',
      is_featured: false,
      is_active: true,
      sort_order: 0,
    });
    setModalOpen(true);
  };

  const openEdit = (svc: Service) => {
    setEditing(svc);
    form.reset({
      category_id: svc.category_id,
      title: svc.title,
      slug: svc.slug,
      short_description: svc.short_description,
      description: svc.description,
      thumbnail_url: svc.thumbnail_url || '',
      starting_price: Number(svc.starting_price || 0),
      estimated_days: svc.estimated_days,
      deliverables_text: (svc.deliverables ?? []).join('\n'),
      features_text: (svc.features ?? []).join('\n'),
      is_featured: svc.is_featured,
      is_active: svc.is_active,
      sort_order: svc.sort_order,
    });
    setModalOpen(true);
  };

  const handleThumbUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploadingThumb(true);
    try {
      const { publicUrl } = await uploadPublicMedia('services', file);
      form.setValue('thumbnail_url', publicUrl);
      toast.success('Thumbnail diunggah');
    } catch (err) {
      toast.error('Upload gagal', getErrorMessage(err));
    } finally {
      setUploadingThumb(false);
    }
  };

  const onSubmit = async (values: ServiceFormValues) => {
    try {
      const payload = {
        category_id: values.category_id,
        title: values.title,
        slug: slugify(values.slug || values.title),
        short_description: values.short_description,
        description: values.description,
        thumbnail_url: values.thumbnail_url || null,
        starting_price: values.starting_price,
        estimated_days: values.estimated_days,
        deliverables: parseMultilineList(values.deliverables_text || ''),
        features: parseMultilineList(values.features_text || ''),
        is_featured: values.is_featured,
        is_active: values.is_active,
        sort_order: values.sort_order,
      };
      if (editing) {
        await crud.updateMutation.mutateAsync({ id: editing.id, payload });
        toast.success('Layanan diperbarui');
      } else {
        await crud.createMutation.mutateAsync(payload);
        toast.success('Layanan berhasil dibuat');
      }
      setModalOpen(false);
    } catch (err) {
      toast.error('Gagal menyimpan layanan', getErrorMessage(err));
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await crud.deleteMutation.mutateAsync(deleting.id);
      toast.success('Layanan diarsipkan');
      setDeleting(null);
    } catch (err) {
      toast.error('Gagal menghapus layanan', getErrorMessage(err));
    }
  };

  const columns: ColumnDef<Service>[] = [
    {
      key: 'title',
      header: 'Layanan',
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-semibold text-navy-900">{r.title}</p>
          <p className="text-xs text-slate-500">{r.category?.name || '-'}</p>
        </div>
      ),
    },
    {
      key: 'starting_price',
      header: 'Harga Mulai',
      sortable: true,
      render: (r) => <span className="font-bold text-navy-900">{formatCurrency(r.starting_price)}</span>,
    },
    {
      key: 'estimated_days',
      header: 'Estimasi',
      sortable: true,
      render: (r) => <span className="text-xs text-slate-600">{r.estimated_days} hari</span>,
    },
    {
      key: 'is_active',
      header: 'Status',
      render: (r) => (
        <div className="flex gap-1.5">
          <Badge variant={r.is_active ? 'success' : 'neutral'}>
            {r.is_active ? 'Aktif' : 'Draft'}
          </Badge>
          {r.is_featured && <Badge variant="blue">Featured</Badge>}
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
          <h1 className="text-2xl font-extrabold text-navy-900">Services</h1>
          <p className="mt-1 text-sm text-slate-500">Kelola katalog layanan digital kreatif Alfizar Studio.</p>
        </div>
        <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
          Tambah Layanan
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
            value={String(crud.filters.category_id || 'all')}
            onChange={(e) => crud.setFilter('category_id', e.target.value)}
            className="input-base w-auto py-2 text-xs"
          >
            <option value="all">Semua Kategori</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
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
        title={editing ? 'Edit Layanan' : 'Tambah Layanan Baru'}
        size="xl"
      >
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Kategori"
              required
              placeholder="-- Pilih Kategori --"
              options={categories.map((c) => ({ value: c.id, label: c.name }))}
              error={form.formState.errors.category_id?.message}
              {...form.register('category_id')}
            />
            <Input
              label="Judul Layanan"
              required
              error={form.formState.errors.title?.message}
              {...form.register('title', {
                onChange: (e) => {
                  if (!editing) form.setValue('slug', slugify(e.target.value));
                },
              })}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Input label="Slug URL" required error={form.formState.errors.slug?.message} {...form.register('slug')} />
            <Input
              label="Harga Mulai (Rp)"
              type="number"
              required
              error={form.formState.errors.starting_price?.message}
              {...form.register('starting_price')}
            />
            <Input
              label="Estimasi Hari"
              type="number"
              required
              error={form.formState.errors.estimated_days?.message}
              {...form.register('estimated_days')}
            />
          </div>

          <Input
            label="Deskripsi Singkat"
            required
            error={form.formState.errors.short_description?.message}
            {...form.register('short_description')}
          />

          <Textarea
            label="Deskripsi Lengkap"
            rows={4}
            required
            error={form.formState.errors.description?.message}
            {...form.register('description')}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Thumbnail URL"
              placeholder="https://... atau unggah gambar di kanan"
              error={form.formState.errors.thumbnail_url?.message}
              {...form.register('thumbnail_url')}
            />
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-navy-800">
                Upload Thumbnail (public-media)
              </label>
              <input
                type="file"
                accept="image/*"
                disabled={uploadingThumb}
                onChange={(e) => void handleThumbUpload(e.target.files?.[0])}
                className="input-base py-2 text-xs"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Textarea
              label="Deliverables (1 baris per item)"
              rows={3}
              {...form.register('deliverables_text')}
            />
            <Textarea
              label="Fitur / Keunggulan (1 baris per item)"
              rows={3}
              {...form.register('features_text')}
            />
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <Input label="Urutan" type="number" className="w-28" {...form.register('sort_order')} />
            <label className="mt-5 flex items-center gap-2 text-sm font-medium text-navy-900">
              <input type="checkbox" className="h-4 w-4 rounded" {...form.register('is_featured')} />
              Featured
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
              Simpan Layanan
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        loading={crud.deleteMutation.isPending}
        title="Arsipkan Layanan?"
        description={`Layanan "${deleting?.title}" akan di-soft-delete dan disembunyikan dari publik.`}
        confirmLabel="Arsipkan"
      />
    </div>
  );
}
