import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Edit3, Plus, Star, Trash2 } from 'lucide-react';
import { testimonialSchema, type TestimonialFormValues } from '@/schemas';
import { useAdminCrud } from '../hooks/useAdminCrud';
import { usePublicServices } from '@/features/public/hooks/usePublicData';
import type { Testimonial } from '@/types/database';
import { DataTable, type ColumnDef } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { useToast } from '@/components/ui/ToastProvider';
import { getErrorMessage } from '@/lib/utils';

export function AdminTestimonialsPage() {
  const toast = useToast();
  const { data: services = [] } = usePublicServices();
  const crud = useAdminCrud<Testimonial>('testimonials', {
    table: 'testimonials',
    select: '*, service:services(id,title)',
    searchColumns: ['client_name', 'client_company', 'content'],
    softDelete: true,
    defaultSortBy: 'created_at',
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Testimonial | null>(null);
  const [deleting, setDeleting] = useState<Testimonial | null>(null);

  const form = useForm<TestimonialFormValues>({
    resolver: zodResolver(testimonialSchema),
  });

  const openCreate = () => {
    setEditing(null);
    form.reset({
      client_name: '',
      client_role: '',
      client_company: '',
      service_id: '',
      rating: 5,
      content: '',
      is_featured: false,
      is_published: true,
      sort_order: 0,
    });
    setModalOpen(true);
  };

  const openEdit = (item: Testimonial) => {
    setEditing(item);
    form.reset({
      client_name: item.client_name,
      client_role: item.client_role || '',
      client_company: item.client_company || '',
      service_id: item.service_id || '',
      rating: item.rating,
      content: item.content,
      is_featured: item.is_featured,
      is_published: item.is_published,
      sort_order: item.sort_order,
    });
    setModalOpen(true);
  };

  const onSubmit = async (values: TestimonialFormValues) => {
    try {
      const payload = {
        client_name: values.client_name,
        client_role: values.client_role || null,
        client_company: values.client_company || null,
        service_id: values.service_id || null,
        rating: values.rating,
        content: values.content,
        is_featured: values.is_featured,
        is_published: values.is_published,
        sort_order: values.sort_order,
      };
      if (editing) {
        await crud.updateMutation.mutateAsync({ id: editing.id, payload });
        toast.success('Testimoni diperbarui');
      } else {
        await crud.createMutation.mutateAsync(payload);
        toast.success('Testimoni ditambahkan');
      }
      setModalOpen(false);
    } catch (err) {
      toast.error('Gagal menyimpan testimoni', getErrorMessage(err));
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await crud.deleteMutation.mutateAsync(deleting.id);
      toast.success('Testimoni dihapus');
      setDeleting(null);
    } catch (err) {
      toast.error('Gagal menghapus testimoni', getErrorMessage(err));
    }
  };

  const columns: ColumnDef<Testimonial>[] = [
    {
      key: 'client_name',
      header: 'Klien',
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-semibold text-navy-900">{r.client_name}</p>
          <p className="text-xs text-slate-500">
            {[r.client_role, r.client_company].filter(Boolean).join(' • ') || '-'}
          </p>
        </div>
      ),
    },
    {
      key: 'rating',
      header: 'Rating',
      sortable: true,
      render: (r) => (
        <span className="inline-flex items-center gap-1 font-bold text-amber-500">
          <Star className="h-3.5 w-3.5 fill-current" />
          {r.rating}/5
        </span>
      ),
    },
    {
      key: 'content',
      header: 'Ulasan',
      render: (r) => <p className="max-w-md truncate text-xs text-slate-600">{r.content}</p>,
    },
    {
      key: 'is_published',
      header: 'Status',
      render: (r) => (
        <Badge variant={r.is_published ? 'success' : 'neutral'}>
          {r.is_published ? 'Published' : 'Draft'}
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
          <h1 className="text-2xl font-extrabold text-navy-900">Testimonials</h1>
          <p className="mt-1 text-sm text-slate-500">Kelola moderasi dan publikasi testimoni klien.</p>
        </div>
        <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
          Tambah Testimoni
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
            value={String(crud.filters.is_published ?? 'all')}
            onChange={(e) =>
              crud.setFilter('is_published', e.target.value === 'all' ? 'all' : e.target.value === 'true')
            }
            className="input-base w-auto py-2 text-xs"
          >
            <option value="all">Semua Status</option>
            <option value="true">Published</option>
            <option value="false">Draft</option>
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
        title={editing ? 'Edit Testimoni' : 'Tambah Testimoni'}
        size="lg"
      >
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <Input label="Nama Klien" required error={form.formState.errors.client_name?.message} {...form.register('client_name')} />
            <Input label="Jabatan" placeholder="CEO / Marketing Lead" {...form.register('client_role')} />
            <Input label="Perusahaan" placeholder="PT Contoh" {...form.register('client_company')} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Layanan Terkait"
              placeholder="-- Opsional --"
              options={services.map((s) => ({ value: s.id, label: s.title }))}
              {...form.register('service_id')}
            />
            <Select
              label="Rating"
              options={[5, 4, 3, 2, 1].map((n) => ({ value: String(n), label: `${n} Bintang` }))}
              {...form.register('rating')}
            />
          </div>
          <Textarea
            label="Isi Testimoni"
            rows={4}
            required
            error={form.formState.errors.content?.message}
            {...form.register('content')}
          />
          <div className="flex flex-wrap items-center gap-6">
            <Input label="Urutan" type="number" className="w-28" {...form.register('sort_order')} />
            <label className="mt-5 flex items-center gap-2 text-sm font-medium text-navy-900">
              <input type="checkbox" className="h-4 w-4 rounded" {...form.register('is_featured')} />
              Featured
            </label>
            <label className="mt-5 flex items-center gap-2 text-sm font-medium text-navy-900">
              <input type="checkbox" className="h-4 w-4 rounded" {...form.register('is_published')} />
              Published
            </label>
          </div>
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
        title="Hapus Testimoni?"
        description={`Testimoni dari ${deleting?.client_name} akan diarsipkan.`}
        confirmLabel="Hapus"
      />
    </div>
  );
}
