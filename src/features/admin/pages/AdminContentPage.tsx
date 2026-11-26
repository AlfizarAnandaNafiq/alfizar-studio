import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { siteContentSchema, type SiteContentFormValues } from '@/schemas';
import { useAdminCrud } from '../hooks/useAdminCrud';
import { useAuth } from '@/features/auth/AuthContext';
import type { SiteContent } from '@/types/database';
import { DataTable, type ColumnDef } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { useToast } from '@/components/ui/ToastProvider';
import { formatDate, getErrorMessage } from '@/lib/utils';

export function AdminContentPage() {
  const { user } = useAuth();
  const toast = useToast();
  const crud = useAdminCrud<SiteContent>('site_contents', {
    table: 'site_contents',
    searchColumns: ['section', 'content_key', 'title', 'content'],
    softDelete: false,
    defaultSortBy: 'section',
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SiteContent | null>(null);
  const [deleting, setDeleting] = useState<SiteContent | null>(null);

  const form = useForm<SiteContentFormValues>({
    resolver: zodResolver(siteContentSchema),
  });

  const openCreate = () => {
    setEditing(null);
    form.reset({
      section: 'hero',
      content_key: '',
      title: '',
      content: '',
      metadata_json: '{}',
      is_published: true,
    });
    setModalOpen(true);
  };

  const openEdit = (item: SiteContent) => {
    setEditing(item);
    form.reset({
      section: item.section,
      content_key: item.content_key,
      title: item.title || '',
      content: item.content || '',
      metadata_json: JSON.stringify(item.metadata ?? {}, null, 2),
      is_published: item.is_published,
    });
    setModalOpen(true);
  };

  const onSubmit = async (values: SiteContentFormValues) => {
    let parsedMeta: Record<string, unknown> = {};
    try {
      parsedMeta = JSON.parse(values.metadata_json || '{}') as Record<string, unknown>;
    } catch {
      toast.error('Format JSON metadata tidak valid');
      return;
    }

    try {
      const payload = {
        section: values.section.trim(),
        content_key: values.content_key.trim(),
        title: values.title || null,
        content: values.content || null,
        metadata: parsedMeta,
        is_published: values.is_published,
        updated_by: user?.id || null,
      };
      if (editing) {
        await crud.updateMutation.mutateAsync({ id: editing.id, payload });
        toast.success('Konten website diperbarui');
      } else {
        await crud.createMutation.mutateAsync(payload);
        toast.success('Konten website ditambahkan');
      }
      setModalOpen(false);
    } catch (err) {
      toast.error('Gagal menyimpan konten', getErrorMessage(err));
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await crud.deleteMutation.mutateAsync(deleting.id);
      toast.success('Konten dihapus');
      setDeleting(null);
    } catch (err) {
      toast.error('Gagal menghapus konten', getErrorMessage(err));
    }
  };

  const columns: ColumnDef<SiteContent>[] = [
    {
      key: 'section',
      header: 'Section / Key',
      sortable: true,
      render: (r) => (
        <span className="font-mono text-xs font-bold text-electric-700">
          {r.section}.{r.content_key}
        </span>
      ),
    },
    {
      key: 'title',
      header: 'Judul',
      sortable: true,
      render: (r) => <p className="max-w-xs truncate font-semibold text-navy-900">{r.title || '-'}</p>,
    },
    {
      key: 'is_published',
      header: 'Status',
      render: (r) => (
        <Badge variant={r.is_published ? 'success' : 'neutral'}>
          {r.is_published ? 'Published' : 'Hidden'}
        </Badge>
      ),
    },
    {
      key: 'updated_at',
      header: 'Diperbarui',
      sortable: true,
      render: (r) => <span className="text-xs text-slate-500">{formatDate(r.updated_at, true)}</span>,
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
          <h1 className="text-2xl font-extrabold text-navy-900">Website Content (CMS)</h1>
          <p className="mt-1 text-sm text-slate-500">
            Kelola teks dinamis hero, about, FAQ, dan blok konten website secara langsung.
          </p>
        </div>
        <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
          Tambah Konten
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
        title={editing ? 'Edit Website Content' : 'Tambah Website Content'}
        size="lg"
      >
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Section"
              placeholder="hero / about / faq"
              required
              disabled={Boolean(editing)}
              error={form.formState.errors.section?.message}
              {...form.register('section')}
            />
            <Input
              label="Content Key"
              placeholder="main / story"
              required
              disabled={Boolean(editing)}
              error={form.formState.errors.content_key?.message}
              {...form.register('content_key')}
            />
          </div>
          <Input label="Judul" {...form.register('title')} />
          <Textarea label="Isi Konten" rows={4} {...form.register('content')} />
          <Textarea
            label="Metadata JSON"
            rows={5}
            className="font-mono text-xs"
            {...form.register('metadata_json')}
          />
          <label className="flex items-center gap-2 text-sm font-medium text-navy-900">
            <input type="checkbox" className="h-4 w-4 rounded" {...form.register('is_published')} />
            Publikasikan ke website
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" loading={form.formState.isSubmitting}>
              Simpan Konten
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        loading={crud.deleteMutation.isPending}
        title="Hapus Blok Konten?"
        description={`Konten ${deleting?.section}.${deleting?.content_key} akan dihapus permanen.`}
        confirmLabel="Hapus"
      />
    </div>
  );
}
