import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { portfolioSchema, type PortfolioFormValues } from '@/schemas';
import { useAdminCrud } from '../hooks/useAdminCrud';
import { useCategories, usePublicServices } from '@/features/public/hooks/usePublicData';
import type { PortfolioItem } from '@/types/database';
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
import { getErrorMessage, parseMultilineList, slugify } from '@/lib/utils';

export function AdminPortfolioPage() {
  const toast = useToast();
  const { data: categories = [] } = useCategories();
  const { data: services = [] } = usePublicServices();
  const crud = useAdminCrud<PortfolioItem>('portfolio', {
    table: 'portfolio',
    select: '*, category:categories(id,name,slug), service:services(id,title,slug)',
    searchColumns: ['title', 'client_name', 'summary'],
    softDelete: true,
    defaultSortBy: 'sort_order',
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PortfolioItem | null>(null);
  const [deleting, setDeleting] = useState<PortfolioItem | null>(null);
  const [uploadingCover, setUploadingCover] = useState(false);

  const form = useForm<PortfolioFormValues>({
    resolver: zodResolver(portfolioSchema),
  });

  const openCreate = () => {
    setEditing(null);
    form.reset({
      title: '',
      slug: '',
      client_name: '',
      category_id: '',
      service_id: '',
      summary: '',
      description: '',
      cover_image_url: '',
      project_url: '',
      tags_text: '',
      completed_year: new Date().getFullYear(),
      is_featured: false,
      is_published: true,
      sort_order: 0,
    });
    setModalOpen(true);
  };

  const openEdit = (item: PortfolioItem) => {
    setEditing(item);
    form.reset({
      title: item.title,
      slug: item.slug,
      client_name: item.client_name,
      category_id: item.category_id || '',
      service_id: item.service_id || '',
      summary: item.summary,
      description: item.description || '',
      cover_image_url: item.cover_image_url || '',
      project_url: item.project_url || '',
      tags_text: (item.tags ?? []).join(', '),
      completed_year: item.completed_year ?? new Date().getFullYear(),
      is_featured: item.is_featured,
      is_published: item.is_published,
      sort_order: item.sort_order,
    });
    setModalOpen(true);
  };

  const handleCoverUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploadingCover(true);
    try {
      const { publicUrl } = await uploadPublicMedia('portfolio', file);
      form.setValue('cover_image_url', publicUrl);
      toast.success('Gambar cover diunggah');
    } catch (err) {
      toast.error('Upload gagal', getErrorMessage(err));
    } finally {
      setUploadingCover(false);
    }
  };

  const onSubmit = async (values: PortfolioFormValues) => {
    try {
      const payload = {
        title: values.title,
        slug: slugify(values.slug || values.title),
        client_name: values.client_name,
        category_id: values.category_id || null,
        service_id: values.service_id || null,
        summary: values.summary,
        description: values.description || null,
        cover_image_url: values.cover_image_url || null,
        project_url: values.project_url || null,
        tags: parseMultilineList(values.tags_text || ''),
        completed_year: values.completed_year || null,
        is_featured: values.is_featured,
        is_published: values.is_published,
        sort_order: values.sort_order,
      };
      if (editing) {
        await crud.updateMutation.mutateAsync({ id: editing.id, payload });
        toast.success('Portfolio diperbarui');
      } else {
        await crud.createMutation.mutateAsync(payload);
        toast.success('Portfolio berhasil ditambahkan');
      }
      setModalOpen(false);
    } catch (err) {
      toast.error('Gagal menyimpan portfolio', getErrorMessage(err));
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await crud.deleteMutation.mutateAsync(deleting.id);
      toast.success('Portfolio dihapus');
      setDeleting(null);
    } catch (err) {
      toast.error('Gagal menghapus portfolio', getErrorMessage(err));
    }
  };

  const columns: ColumnDef<PortfolioItem>[] = [
    {
      key: 'title',
      header: 'Proyek',
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-semibold text-navy-900">{r.title}</p>
          <p className="text-xs text-slate-500">Klien: {r.client_name}</p>
        </div>
      ),
    },
    {
      key: 'category_id',
      header: 'Kategori',
      render: (r) => <span className="text-xs text-slate-600">{r.category?.name || '-'}</span>,
    },
    {
      key: 'completed_year',
      header: 'Tahun',
      sortable: true,
      render: (r) => <span className="font-mono text-xs">{r.completed_year || '-'}</span>,
    },
    {
      key: 'is_published',
      header: 'Status',
      render: (r) => (
        <div className="flex gap-1.5">
          <Badge variant={r.is_published ? 'success' : 'neutral'}>
            {r.is_published ? 'Published' : 'Draft'}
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
          <h1 className="text-2xl font-extrabold text-navy-900">Portfolio</h1>
          <p className="mt-1 text-sm text-slate-500">Publikasikan studi kasus proyek pilihan ke website.</p>
        </div>
        <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
          Tambah Portfolio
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
        title={editing ? 'Edit Portfolio' : 'Tambah Portfolio'}
        size="xl"
      >
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Judul Proyek"
              required
              error={form.formState.errors.title?.message}
              {...form.register('title', {
                onChange: (e) => {
                  if (!editing) form.setValue('slug', slugify(e.target.value));
                },
              })}
            />
            <Input label="Slug URL" required error={form.formState.errors.slug?.message} {...form.register('slug')} />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Input label="Nama Klien" required error={form.formState.errors.client_name?.message} {...form.register('client_name')} />
            <Select
              label="Kategori"
              placeholder="-- Opsional --"
              options={categories.map((c) => ({ value: c.id, label: c.name }))}
              {...form.register('category_id')}
            />
            <Select
              label="Layanan Terkait"
              placeholder="-- Opsional --"
              options={services.map((s) => ({ value: s.id, label: s.title }))}
              {...form.register('service_id')}
            />
          </div>
          <Input label="Ringkasan Singkat" required error={form.formState.errors.summary?.message} {...form.register('summary')} />
          <Textarea label="Studi Kasus / Deskripsi Lengkap" rows={4} {...form.register('description')} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Cover Image URL" error={form.formState.errors.cover_image_url?.message} {...form.register('cover_image_url')} />
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-navy-800">Upload Cover (public-media)</label>
              <input
                type="file"
                accept="image/*"
                disabled={uploadingCover}
                onChange={(e) => void handleCoverUpload(e.target.files?.[0])}
                className="input-base py-2 text-xs"
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Input label="Live Project URL" placeholder="https://..." error={form.formState.errors.project_url?.message} {...form.register('project_url')} />
            <Input label="Tags (pisah koma)" placeholder="React, UI/UX, SaaS" {...form.register('tags_text')} />
            <Input label="Tahun Selesai" type="number" {...form.register('completed_year')} />
          </div>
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
        title="Hapus Portfolio?"
        description={`Portfolio "${deleting?.title}" akan diarsipkan.`}
        confirmLabel="Hapus"
      />
    </div>
  );
}
