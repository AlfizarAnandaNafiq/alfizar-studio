import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, ExternalLink } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/features/auth/AuthContext';
import { useNotifications } from '../hooks/useCustomerData';
import { markAllNotificationsRead, markNotificationRead } from '../services/customerService';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/ToastProvider';
import { formatDate, getErrorMessage } from '@/lib/utils';

export function CustomerNotificationsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const toast = useToast();
  const [onlyUnread, setOnlyUnread] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);

  const { data: notifications = [], isLoading } = useNotifications();
  const filtered = onlyUnread ? notifications.filter((n) => !n.is_read) : notifications;

  const invalidate = async () => {
    await queryClient.invalidateQueries({ queryKey: ['notifications'] });
  };

  const handleMarkRead = async (id: string) => {
    try {
      await markNotificationRead(id);
      await invalidate();
    } catch (err) {
      toast.error('Gagal memperbarui notifikasi', getErrorMessage(err));
    }
  };

  const handleMarkAll = async () => {
    if (!user) return;
    setMarkingAll(true);
    try {
      await markAllNotificationsRead(user.id);
      await invalidate();
      toast.success('Semua notifikasi ditandai terbaca');
    } catch (err) {
      toast.error('Gagal menandai notifikasi', getErrorMessage(err));
    } finally {
      setMarkingAll(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Notifikasi</h1>
          <p className="mt-1 text-sm text-slate-500">
            Pembaruan otomatis terkait status pesanan, verifikasi pembayaran, dan informasi studio.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant={onlyUnread ? 'secondary' : 'outline'}
            onClick={() => setOnlyUnread((v) => !v)}
          >
            {onlyUnread ? 'Tampilkan Semua' : 'Hanya Belum Dibaca'}
          </Button>
          <Button
            size="sm"
            variant="outline"
            loading={markingAll}
            onClick={handleMarkAll}
            leftIcon={<CheckCheck className="h-4 w-4" />}
          >
            Tandai Semua Dibaca
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-20 w-full rounded-2xl" />
          <Skeleton className="h-20 w-full rounded-2xl" />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-6 w-6" />}
          title="Tidak Ada Notifikasi"
          description={
            onlyUnread
              ? 'Semua notifikasi Anda sudah terbaca.'
              : 'Notifikasi aktivitas pesanan dan pembayaran akan tampil di sini.'
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((n) => (
            <div
              key={n.id}
              className={`card-surface flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center ${
                n.is_read ? '' : 'border-electric-300 bg-electric-50/40'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant={n.type === 'payment' ? 'success' : 'blue'}>{n.type}</Badge>
                  {!n.is_read && <span className="h-2 w-2 rounded-full bg-electric-600" />}
                  <span className="text-xs text-slate-400">{formatDate(n.created_at, true)}</span>
                </div>
                <h2 className="text-sm font-bold text-navy-900">{n.title}</h2>
                <p className="text-sm text-slate-600">{n.message}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {n.link_url && (
                  <Link to={n.link_url} onClick={() => !n.is_read && void handleMarkRead(n.id)}>
                    <Button size="sm" variant="outline" rightIcon={<ExternalLink className="h-3.5 w-3.5" />}>
                      Buka
                    </Button>
                  </Link>
                )}
                {!n.is_read && (
                  <Button size="sm" variant="ghost" onClick={() => void handleMarkRead(n.id)}>
                    Tandai Dibaca
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
