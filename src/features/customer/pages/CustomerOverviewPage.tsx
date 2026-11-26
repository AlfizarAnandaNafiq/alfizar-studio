import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  Clock,
  CheckCircle2,
  CreditCard,
  ArrowRight,
  PlusCircle,
  Bell,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { OrderStatusBadge, PaymentSummaryBadge } from '@/components/ui/StatusBadge';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import {
  useCustomerOrders,
  useCustomerPayments,
  useNotifications,
} from '../hooks/useCustomerData';
import { formatCurrency, formatDate } from '@/lib/utils';

export function CustomerOverviewPage() {
  const { data: ordersRes, isLoading: loadingOrders } = useCustomerOrders({
    page: 1,
    pageSize: 50,
  });
  const { data: payments = [] } = useCustomerPayments();
  const { data: notifications = [] } = useNotifications();

  const orders = ordersRes?.data ?? [];
  const activeCount = orders.filter(
    (o) => !['Completed', 'Cancelled'].includes(o.status)
  ).length;
  const completedCount = orders.filter((o) => o.status === 'Completed').length;
  const totalPaid = payments
    .filter((p) => p.status === 'verified')
    .reduce((acc, p) => acc + Number(p.amount || 0), 0);

  const stats = [
    {
      label: 'Total Pesanan',
      value: String(ordersRes?.total ?? 0),
      icon: ShoppingBag,
      tone: 'bg-electric-50 text-electric-600',
    },
    {
      label: 'Sedang Berjalan',
      value: String(activeCount),
      icon: Clock,
      tone: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Proyek Selesai',
      value: String(completedCount),
      icon: CheckCircle2,
      tone: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Total Terbayar',
      value: formatCurrency(totalPaid),
      icon: CreditCard,
      tone: 'bg-navy-50 text-navy-700',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Dashboard Overview</h1>
          <p className="mt-1 text-sm text-slate-500">
            Ringkasan proyek aktif, status pembayaran, dan notifikasi terbaru Anda.
          </p>
        </div>
        <Link to="/booking">
          <Button leftIcon={<PlusCircle className="h-4 w-4" />}>Buat Booking Baru</Button>
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="card-surface p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {stat.label}
                </span>
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${stat.tone}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-extrabold text-navy-900">
                {loadingOrders ? <Skeleton className="h-7 w-20" /> : stat.value}
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Recent Orders */}
        <div className="card-surface p-6 lg:col-span-8">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-navy-900">Pesanan Terbaru</h2>
            <Link
              to="/dashboard/orders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-electric-600 hover:text-electric-700"
            >
              Semua Pesanan <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4">
            {loadingOrders ? (
              <div className="space-y-3">
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
              </div>
            ) : orders.length === 0 ? (
              <EmptyState
                title="Belum Ada Pesanan"
                description="Anda belum membuat pemesanan proyek. Mulai proyek pertama Anda bersama Alfizar Studio."
                action={
                  <Link to="/booking">
                    <Button size="sm">Booking Proyek Sekarang</Button>
                  </Link>
                }
              />
            ) : (
              <div className="divide-y divide-slate-100">
                {orders.slice(0, 5).map((ord) => (
                  <Link
                    key={ord.id}
                    to={`/dashboard/orders/${ord.id}`}
                    className="flex flex-col justify-between gap-2 py-3.5 transition-colors hover:bg-slate-50 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-electric-700">
                          {ord.order_number}
                        </span>
                        <OrderStatusBadge status={ord.status} />
                      </div>
                      <p className="mt-1 text-sm font-semibold text-navy-900">{ord.project_title}</p>
                      <p className="text-xs text-slate-500">
                        {ord.service?.title || 'Layanan'} • {formatDate(ord.created_at)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 sm:flex-col sm:items-end">
                      <span className="text-sm font-bold text-navy-900">
                        {formatCurrency(ord.final_price)}
                      </span>
                      <PaymentSummaryBadge status={ord.payment_status} />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Notifications Preview */}
        <div className="card-surface p-6 lg:col-span-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-navy-900">Notifikasi Terbaru</h2>
            <Link
              to="/dashboard/notifications"
              className="text-xs font-semibold text-electric-600 hover:text-electric-700"
            >
              Lihat Semua
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {notifications.length === 0 ? (
              <div className="rounded-xl bg-slate-50 p-5 text-center text-xs text-slate-500">
                <Bell className="mx-auto mb-2 h-5 w-5 text-slate-400" />
                Belum ada notifikasi baru.
              </div>
            ) : (
              notifications.slice(0, 5).map((notif) => (
                <Link
                  key={notif.id}
                  to={notif.link_url || '/dashboard/notifications'}
                  className={`block rounded-xl border p-3.5 transition-colors ${
                    notif.is_read
                      ? 'border-slate-100 bg-white hover:bg-slate-50'
                      : 'border-electric-200 bg-electric-50/50 hover:bg-electric-50'
                  }`}
                >
                  <p className="text-xs font-bold text-navy-900">{notif.title}</p>
                  <p className="mt-0.5 line-clamp-2 text-xs text-slate-600">{notif.message}</p>
                  <p className="mt-1.5 text-[10px] text-slate-400">{formatDate(notif.created_at, true)}</p>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
