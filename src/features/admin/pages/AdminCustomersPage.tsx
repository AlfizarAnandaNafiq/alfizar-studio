import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Edit3, Trash2 } from 'lucide-react';
import { profileUpdateSchema, type ProfileUpdateValues } from '@/schemas';
import { useAdminCrud } from '../hooks/useAdminCrud';
import type { Profile } from '@/types/database';
import { DataTable, type ColumnDef } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { useToast } from '@/components/ui/ToastProvider';
import { formatDate, getErrorMessage } from '@/lib/utils';

export function AdminCustomersPage() {
  const toast = useToast();
  const crud = useAdminCrud<Profile>('customers', {
    table: 'profiles',
    searchColumns: ['full_name', 'email', 'phone', 'company_name'],
    softDelete: true,
    defaultSortBy: 'created_at',
  });

  const [editing, setEditing] = useState<Profile | null>(null);
  const [deleting, setDeleting] = useState<Profile | null>(null);
  const [isActiveField, setIsActiveField] = useState(true);

  const form = useForm<ProfileUpdateValues>({
    resolver: zodResolver(profileUpdateSchema),
  });

  const openEdit = (profile: Profile) => {
    setEditing(profile);
    setIsActiveField(profile.is_active);
    form.reset({
      full_name: profile.full_name || '',
      phone: profile.phone || '',
      company_name: profile.company_name || '',
      address: profile.address || '',
    });
  };

  const onSubmit = async (values: ProfileUpdateValues) => {
    if (!editing) return;
    try {
      await crud.updateMutation.mutateAsync({
        id: editing.id,
        payload: {
          full_name: values.full_name,
          phone: values.phone || null,
          company_name: values.company_name || null,
          address: values.address || null,
          is_active: isActiveField,
        },
      });
      toast.success('Data pelanggan diperbarui');
      setEditing(null);
    } catch (err) {
      toast.error('Gagal memperbarui pelanggan', getErrorMessage(err));
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await crud.deleteMutation.mutateAsync(deleting.id);
      toast.success('Pelanggan diarsipkan');
      setDeleting(null);
    } catch (err) {
      toast.error('Gagal mengarsipkan pelanggan', getErrorMessage(err));
    }
  };

  const columns: ColumnDef<Profile>[] = [
    {
      key: 'full_name',
      header: 'Pelanggan',
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-semibold text-navy-900">{r.full_name || '-'}</p>
          <p className="text-xs text-slate-500">{r.email}</p>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Kontak',
      render: (r) => <span className="text-xs text-slate-600">{r.phone || '-'}</span>,
    },
    {
      key: 'company_name',
      header: 'Perusahaan / Brand',
      sortable: true,
      render: (r) => <span className="text-xs text-slate-600">{r.company_name || '-'}</span>,
    },
    {
      key: 'is_active',
      header: 'Status',
      render: (r) => (
        <Badge variant={r.is_active ? 'success' : 'danger'}>
          {r.is_active ? 'Aktif' : 'Nonaktif'}
        </Badge>
      ),
    },
    {
      key: 'created_at',
      header: 'Bergabung',
      sortable: true,
      render: (r) => <span className="text-xs text-slate-500">{formatDate(r.created_at)}</span>,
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
      <div>
        <h1 className="text-2xl font-extrabold text-navy-900">Customers</h1>
        <p className="mt-1 text-sm text-slate-500">
          Kelola data profil pelanggan yang terdaftar melalui Supabase Authentication.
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
        searchPlaceholder="Cari nama, email, telepon, atau perusahaan..."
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
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit Data Pelanggan"
        description={editing?.email}
        size="md"
      >
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Nama Lengkap"
            required
            error={form.formState.errors.full_name?.message}
            {...form.register('full_name')}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Telepon / WhatsApp" {...form.register('phone')} />
            <Input label="Perusahaan / Brand" {...form.register('company_name')} />
          </div>
          <Textarea label="Alamat" rows={3} {...form.register('address')} />
          <label className="flex items-center gap-2 text-sm font-medium text-navy-900">
            <input
              type="checkbox"
              checked={isActiveField}
              onChange={(e) => setIsActiveField(e.target.checked)}
              className="h-4 w-4 rounded"
            />
            Status akun aktif
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setEditing(null)}>
              Batal
            </Button>
            <Button type="submit" loading={form.formState.isSubmitting}>
              Simpan Perubahan
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        loading={crud.deleteMutation.isPending}
        title="Arsipkan Pelanggan?"
        description={`Profil ${deleting?.full_name || deleting?.email} akan di-soft-delete.`}
        confirmLabel="Arsipkan"
      />
    </div>
  );
}
