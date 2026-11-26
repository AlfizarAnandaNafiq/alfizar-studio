import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  DollarSign,
  ShoppingBag,
  Users,
  Clock,
  CheckCircle2,
  CreditCard,
  ArrowRight,
} from 'lucide-react';
import { fetchAdminAnalytics } from '../services/analyticsService';
import { OrderStatusBadge, PaymentSummaryBadge } from '@/components/ui/StatusBadge';
import { Skeleton } from '@/components/ui/Skeleton';
import { ErrorState } from '@/components/ui/ErrorState';
import { formatCurrency, formatDate, getErrorMessage } from '@/lib/utils';

export function AdminDashboardPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin', 'analytics'],
    queryFn: fetchAdminAnalytics,
  });

  if (error) {
    return <ErrorState message={getErrorMessage(error)} onRetry={() => void refetch()} />;
  }

  const kpis = [
    {
      label: 'Total Pendapatan Terverifikasi',
      value: formatCurrency(data?.totalRevenue ?? 0),
      icon: DollarSign,
      tone: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Total Pesanan',
      value: String(data?.totalOrders ?? 0),
      icon: ShoppingBag,
      tone: 'bg-electric-50 text-electric-600',
    },
    {
      label: 'Pesanan Aktif',
      value: String(data?.activeOrders ?? 0),
      icon: Clock,
      tone: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Proyek Selesai',
      value: String(data?.completedOrders ?? 0),
      icon: CheckCircle2,
      tone: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Total Pelanggan',
      value: String(data?.totalCustomers ?? 0),
      icon: Users,
      tone: 'bg-navy-50 text-navy-700',
    },
    {
      label: 'Pembayaran Perlu Verifikasi',
      value: String(data?.pendingPaymentsCount ?? 0),
      icon: CreditCard,
      tone: 'bg-red-50 text-red-600',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-navy-900">Dashboard Analytics</h1>
        <p className="mt-1 text-sm text-slate-500">
          Ringkasan performa bisnis, pendapatan terverifikasi, dan distribusi pesanan Alfizar Studio.
        </p>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="card-surface p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {kpi.label}
                </span>
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${kpi.tone}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-3 text-2xl font-extrabold text-navy-900">
                {isLoading ? <Skeleton className="h-7 w-28" /> : kpi.value}
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="card-surface p-6 lg:col-span-7">
          <h2 className="text-base font-bold text-navy-900">Tren Pendapatan (6 Bulan Terakhir)</h2>
          <p className="text-xs text-slate-500">Berdasarkan pembayaran berstatus Verified</p>
          <div className="mt-6 h-72 w-full">
            {isLoading ? (
              <Skeleton className="h-full w-full rounded-xl" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data?.revenueByMonth ?? []}>
                  <defs>
                    <linearGradient id="revGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563EB" stopOpacity={0.32} />
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    tickFormatter={(v: number) => `${Math.round(v / 1000000)}jt`}
                  />
                  <Tooltip
                    formatter={(val: number) => [formatCurrency(val), 'Pendapatan']}
                    contentStyle={{ borderRadius: 12, borderColor: '#E2E8F0' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#2563EB"
                    strokeWidth={2.5}
                    fill="url(#revGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="card-surface p-6 lg:col-span-5">
          <h2 className="text-base font-bold text-navy-900">Distribusi Status Pesanan</h2>
          <p className="text-xs text-slate-500">Jumlah pesanan aktif dan historis per tahap</p>
          <div className="mt-6 h-72 w-full">
            {isLoading ? (
              <Skeleton className="h-full w-full rounded-xl" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.ordersByStatus ?? []} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis
                    dataKey="status"
                    type="category"
                    width={110}
                    tick={{ fontSize: 11, fill: '#0A1628' }}
                  />
                  <Tooltip contentStyle={{ borderRadius: 12, borderColor: '#E2E8F0' }} />
                  <Bar dataKey="count" name="Pesanan" fill="#0A1628" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="card-surface overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="text-base font-bold text-navy-900">Pesanan Terbaru</h2>
          <Link
            to="/admin/orders"
            className="inline-flex items-center gap-1 text-xs font-semibold text-electric-600 hover:text-electric-700"
          >
            Kelola Semua <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-3">Order</th>
                <th className="px-6 py-3">Pelanggan</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Pembayaran</th>
                <th className="px-6 py-3">Total</th>
                <th className="px-6 py-3">Tanggal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(data?.recentOrders ?? []).length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-sm text-slate-500">
                    Belum ada pesanan masuk.
                  </td>
                </tr>
              ) : (
                (data?.recentOrders ?? []).map((ord) => (
                  <tr key={ord.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5">
                      <p className="font-mono text-xs font-bold text-electric-700">{ord.order_number}</p>
                      <p className="text-xs font-semibold text-navy-900">{ord.project_title}</p>
                    </td>
                    <td className="px-6 py-3.5 text-xs text-slate-600">
                      <p className="font-semibold text-navy-900">{ord.customer?.full_name || '-'}</p>
                      <p>{ord.customer?.email || '-'}</p>
                    </td>
                    <td className="px-6 py-3.5">
                      <OrderStatusBadge status={ord.status} />
                    </td>
                    <td className="px-6 py-3.5">
                      <PaymentSummaryBadge status={ord.payment_status} />
                    </td>
                    <td className="px-6 py-3.5 font-bold text-navy-900">
                      {formatCurrency(ord.final_price)}
                    </td>
                    <td className="px-6 py-3.5 text-xs text-slate-500">{formatDate(ord.created_at)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
