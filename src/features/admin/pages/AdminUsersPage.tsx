import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Edit3, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { adminUserSchema, type AdminUserFormValues } from '@/schemas';
import { useAdminCrud } from '../hooks/useAdminCrud';
import { useAuth } from '@/features/auth/AuthContext';
import { supabase } from '@/lib/supabase';
import type { AdminUser, Profile } from '@/types/database';
import { DataTable, type ColumnDef } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Select } from '@/components/ui/Select';
import { useToast } from '@/components/ui/ToastProvider';
import { formatDate, getErrorMessage } from '@/lib/utils';

export function AdminUsersPage() {
  const { user } = useAuth();
  const toast = useToast();
  const crud = useAdminCrud<AdminUser>('admin_users', {
    table: 'admin_users',
    select: '*, profile:profiles(id,full_name,email,phone)',
    softDelete: false,
    defaultSortBy: 'created_at',
  });

  const { data: profiles = [] } = useQuery({
    queryKey: ['admin', 'all-profiles-select'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .is('deleted_at', null)
        .order('full_name', { ascending: true });
      if (error) throw new Error(error.message);
      return (data ?? []) as Pick<Profile, 'id' | 'full_name' | 'email'>[];
    },
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminUser | null>(null);
  const [deleting, setDeleting] = useState<AdminUser | null>(null);

  const form = useForm<AdminUserFormValues>({
    resolver: zodResolver(adminUserSchema),
  });

  const openCreate = () => {
    setEditing(null);
    form.reset({ user_id: '', role: 'staff', is_active: true });
    setModalOpen(true);
  };

  const openEdit = (item: AdminUser) => {
    setEditing(item);
    form.reset({ user_id: item.user_id, role: item.role, is_active: item.is_active });
    setModalOpen(true);
  };

  const onSubmit = async (values: AdminUserFormValues) => {
    try {
      if (editing) {
        await crud.updateMutation.mutateAsync({
          id: editing.id,
          payload: { role: values.role, is_active: values.is_active },
        });
        toast.success('Role admin diperbarui');
      } else {
        await crud.createMutation.mutateAsync({
          user_id: values.user_id,
          role: values.role,
          is_active: values.is_active,
          invited_by: user?.id || null,
        });
        toast.success('Admin baru ditambahkan');
      }
      setModalOpen(false);
    } catch (err) {
      toast.error('Gagal menyimpan admin', getErrorMessage(err));
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    if (deleting.user_id === user?.id) {
      toast.error('Anda tidak dapat mencabut akses Super Admin milik sendiri');
      return;
    }
    try {
      await crud.deleteMutation.mutateAsync(deleting.id);
      toast.success('Akses admin dicabut');
      setDeleting(null);
    } catch (err) {
      toast.error('Gagal menghapus admin', getErrorMessage(err));
    }
  };

  const columns: ColumnDef<AdminUser>[] = [
    {
      key: 'user_id',
      header: 'Pengguna',
      render: (r) => (
        <div>
          <p className="font-semibold text-navy-900">{r.profile?.full_name || '-'}</p>
          <p className="text-xs text-slate-500">{r.profile?.email || r.user_id}</p>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      sortable: true,
      render: (r) => (
        <Badge variant={r.role === 'super_admin' ? 'navy' : r.role === 'admin' ? 'blue' : 'neutral'}>
          {r.role}
        </Badge>
      ),
    },
    {
      key: 'is_active',
      header: 'Status',
      render: (r) => (
        <Badge variant={r.is_active ? 'success' : 'danger'}>{r.is_active ? 'Aktif' : 'Nonaktif'}</Badge>
      ),
    },
    {
      key: 'created_at',
      header: 'Ditambahkan',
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
          <Button
            size="sm"
            variant="ghost"
            className="text-red-600 hover:bg-red-50"
            disabled={r.user_id === user?.id}
            onClick={() => setDeleting(r)}
          >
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
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-electric-600">
            <ShieldCheck className="h-4 w-4" /> Super Admin Only
          </div>
          <h1 className="mt-1 text-2xl font-extrabold text-navy-900">Admin User Management</h1>
          <p className="mt-1 text-sm text-slate-500">
            Kelola hak akses operasional tim (Staff, Admin, dan Super Admin) yang ditegakkan oleh RLS.
          </p>
        </div>
        <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
          Tambah Admin
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={crud.data?.data ?? []}
        rowKey={(r) => r.id}
        loading={crud.isLoading}
        error={crud.error ? getErrorMessage(crud.error) : null}
        onRetry={() => void crud.refetch()}
        filtersSlot={
          <select
            value={String(crud.filters.role || 'all')}
            onChange={(e) => crud.setFilter('role', e.target.value)}
            className="input-base w-auto py-2 text-xs"
          >
            <option value="all">Semua Role</option>
            <option value="super_admin">Super Admin</option>
            <option value="admin">Admin</option>
            <option value="staff">Staff</option>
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
        title={editing ? 'Edit Role Admin' : 'Tetapkan Admin Baru'}
        size="md"
      >
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <Select
            label="Pilih Akun Terdaftar"
            required
            disabled={Boolean(editing)}
            placeholder="-- Pilih Pengguna --"
            options={profiles.map((p) => ({
              value: p.id,
              label: `${p.full_name || 'Tanpa Nama'} (${p.email})`,
            }))}
            error={form.formState.errors.user_id?.message}
            {...form.register('user_id')}
          />
          <Select
            label="Role Akses"
            required
            options={[
              { value: 'staff', label: 'Staff (Operasional Order & Payment)' },
              { value: 'admin', label: 'Admin (Operasional + Katalog & CMS)' },
              { value: 'super_admin', label: 'Super Admin (Akses Penuh)' },
            ]}
            {...form.register('role')}
          />
          <label className="flex items-center gap-2 text-sm font-medium text-navy-900">
            <input type="checkbox" className="h-4 w-4 rounded" {...form.register('is_active')} />
            Aktifkan akses admin
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" loading={form.formState.isSubmitting}>
              Simpan Role
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        loading={crud.deleteMutation.isPending}
        title="Cabut Akses Admin?"
        description={`Pengguna ${deleting?.profile?.email} akan dicabut dari daftar admin dan kembali menjadi customer biasa.`}
        confirmLabel="Cabut Akses"
      />
    </div>
  );
}
