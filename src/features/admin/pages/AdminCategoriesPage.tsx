import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { categorySchema, type CategoryFormValues } from '@/schemas';
import { useAdminCrud } from '../hooks/useAdminCrud';
import type { Category } from '@/types/database';
import { DataTable, type ColumnDef } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { useToast } from '@/components/ui/ToastProvider';
import { getErrorMessage, slugify } from '@/lib/utils';

export function AdminCategoriesPage() {
  const toast = useToast();
  const crud = useAdminCrud<Category>('categories', {
    table: 'categories',
    searchColumns: ['name', 'slug', 'description'],
    softDelete: true,
    defaultSortBy: 'sort_order',
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: '', slug: '', description: '', icon: 'Layers', sort_order: 0, is_active: true },
  });

  const openCreate = () => {
    setEditing(null);
    form.reset({ name: '', slug: '', description: '', icon: 'Layers', sort_order: 0, is_active: true });
    setModalOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    form.reset({
      name: cat.name,
      slug: cat.slug,
      description: cat.description || '',
      icon: cat.icon || 'Layers',
      sort_order: cat.sort_order,
      is_active: cat.is_active,
    });
    setModalOpen(true);
  };

  const onSubmit = async (values: CategoryFormValues) => {
    try {
      const payload = {
        name: values.name,
        slug: slugify(values.slug || values.name),
        description: values.description || null,
        icon: values.icon || 'Layers',
        sort_order: values.sort_order,
        is_active: values.is_active,
      };
      if (editing) {
        await crud.updateMutation.mutateAsync({ id: editing.id, payload });
        toast.success('Kategori diperbarui');
      } else {
        await crud.createMutation.mutateAsync(payload);
        toast.success('Kategori berhasil dibuat');
      }
      setModalOpen(false);
    } catch (err) {
      toast.error('Gagal menyimpan kategori', getErrorMessage(err));
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await crud.deleteMutation.mutateAsync(deleting.id);
      toast.success('Kategori dihapus');
      setDeleting(null);
    } catch (err) {
      toast.error('Gagal menghapus kategori', getErrorMessage(err));
    }
  };

  const columns: ColumnDef<Category>[] = [
    {
      key: 'name',
      header: 'Kategori',
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-semibold text-navy-900">{r.name}</p>
          <p className="font-mono text-xs text-slate-500">/{r.slug}</p>
        </div>
      ),
    },
    {
      key: 'description',
      header: 'Deskripsi',
      render: (r) => <p className="max-w-md truncate text-xs text-slate-600">{r.description || '-'}</p>,
    },
    {
      key: 'sort_order',
      header: 'Urutan',
      sortable: true,
      render: (r) => <span className="font-mono text-xs">{r.sort_order}</span>,
    },
    {
      key: 'is_active',
      header: 'Status',
      render: (r) => (
        <Badge variant={r.is_active ? 'success' : 'neutral'}>
          {r.is_active ? 'Aktif' : 'Nonaktif'}
        </Badge>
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
          <h1 className="text-2xl font-extrabold text-navy-900">Categories</h1>
          <p className="mt-1 text-sm text-slate-500">Kelola kategori layanan dan portfolio studio.</p>
        </div>
        <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
          Tambah Kategori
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
        title={editing ? 'Edit Kategori' : 'Tambah Kategori Baru'}
        size="md"
      >
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Nama Kategori"
            required
            error={form.formState.errors.name?.message}
            {...form.register('name', {
              onChange: (e) => {
                if (!editing) form.setValue('slug', slugify(e.target.value));
              },
            })}
          />
          <Input label="Slug URL" required error={form.formState.errors.slug?.message} {...form.register('slug')} />
          <Textarea label="Deskripsi" rows={3} {...form.register('description')} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Urutan Tampil" type="number" {...form.register('sort_order')} />
            <Input label="Nama Icon (Lucide)" placeholder="Layers / Code2 / Palette" {...form.register('icon')} />
          </div>
          <label className="flex items-center gap-2 text-sm font-medium text-navy-900">
            <input type="checkbox" className="h-4 w-4 rounded" {...form.register('is_active')} />
            Aktifkan kategori di website publik
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" loading={form.formState.isSubmitting}>
              Simpan
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        loading={crud.deleteMutation.isPending}
        title="Hapus Kategori?"
        description={`Kategori "${deleting?.name}" akan diarsipkan.`}
        confirmLabel="Hapus"
      />
    </div>
  );
}
