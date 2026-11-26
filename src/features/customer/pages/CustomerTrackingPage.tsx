import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Circle, XCircle, Search, ArrowRight } from 'lucide-react';
import { OrderStatusBadge } from '@/components/ui/StatusBadge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { useCustomerOrderDetail, useCustomerOrders } from '../hooks/useCustomerData';
import type { OrderStatus } from '@/types/database';
import { formatDate } from '@/lib/utils';

const PROGRESS_PIPELINE: OrderStatus[] = [
  'Pending',
  'Reviewed',
  'Quoted',
  'Awaiting Payment',
  'Paid',
  'In Progress',
  'Revision',
  'Completed',
];

export function CustomerTrackingPage() {
  const [search, setSearch] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState<string>('');

  const { data: ordersRes, isLoading } = useCustomerOrders({
    page: 1,
    pageSize: 50,
    search,
  });

  const orders = useMemo(() => ordersRes?.data ?? [], [ordersRes]);
  const activeOrderId = selectedOrderId || orders[0]?.id || '';
  const { data: detail, isLoading: loadingDetail } = useCustomerOrderDetail(activeOrderId || undefined);

  const activeOrder = detail?.order;
  const activeIdx = activeOrder ? PROGRESS_PIPELINE.indexOf(activeOrder.status) : -1;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy-900">Order Tracking</h1>
        <p className="mt-1 text-sm text-slate-500">
          Lacak progres pengerjaan proyek Anda secara real-time berdasarkan nomor pesanan AS-YYYY-XXXXX.
        </p>
      </div>

      <div className="card-surface p-5">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nomor pesanan AS-YYYY-XXXXX..."
              className="input-base pl-10"
            />
          </div>
          <select
            value={activeOrderId}
            onChange={(e) => setSelectedOrderId(e.target.value)}
            className="input-base"
          >
            {orders.length === 0 && <option value="">Belum ada pesanan</option>}
            {orders.map((ord) => (
              <option key={ord.id} value={ord.id}>
                {ord.order_number} — {ord.project_title} ({ord.status})
              </option>
            ))}
          </select>
        </div>
      </div>

      {isLoading || loadingDetail ? (
        <Skeleton className="h-72 w-full rounded-2xl" />
      ) : !activeOrder ? (
        <EmptyState
          title="Belum Ada Pesanan untuk Dilacak"
          description="Buat pemesanan proyek terlebih dahulu untuk memantau tahapan produksi."
          action={
            <Link to="/booking">
              <Button size="sm">Booking Proyek</Button>
            </Link>
          }
        />
      ) : (
        <div className="card-surface p-6 space-y-8">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center">
            <div>
              <span className="font-mono text-xs font-bold text-electric-700">
                {activeOrder.order_number}
              </span>
              <h2 className="mt-1 text-xl font-extrabold text-navy-900">{activeOrder.project_title}</h2>
            </div>
            <div className="flex items-center gap-3">
              <OrderStatusBadge status={activeOrder.status} />
              <Link to={`/dashboard/orders/${activeOrder.id}`}>
                <Button size="sm" variant="outline" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                  Detail Lengkap
                </Button>
              </Link>
            </div>
          </div>

          {activeOrder.status === 'Cancelled' ? (
            <div className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-red-700">
              <XCircle className="h-6 w-6 shrink-0" />
              <div>
                <p className="text-sm font-bold">Pesanan Dibatalkan</p>
                <p className="text-xs">
                  Pesanan ini telah dibatalkan pada {formatDate(activeOrder.cancelled_at, true)}.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-4 lg:grid-cols-8">
              {PROGRESS_PIPELINE.map((stage, idx) => {
                const completed = activeIdx >= idx;
                const isCurrent = activeIdx === idx;
                return (
                  <div
                    key={stage}
                    className={`rounded-2xl border p-3.5 text-center transition-all ${
                      isCurrent
                        ? 'border-electric-600 bg-electric-50 ring-2 ring-electric-600/20'
                        : completed
                          ? 'border-emerald-200 bg-emerald-50/50'
                          : 'border-slate-200 bg-slate-50/50'
                    }`}
                  >
                    <div className="flex justify-center">
                      {completed ? (
                        <CheckCircle2
                          className={`h-5 w-5 ${isCurrent ? 'text-electric-600' : 'text-emerald-600'}`}
                        />
                      ) : (
                        <Circle className="h-5 w-5 text-slate-300" />
                      )}
                    </div>
                    <p
                      className={`mt-2 text-xs font-bold ${
                        isCurrent
                          ? 'text-electric-700'
                          : completed
                            ? 'text-navy-900'
                            : 'text-slate-400'
                      }`}
                    >
                      {stage}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {/* Timeline Log */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
              Log Perubahan Status
            </h3>
            <ol className="mt-4 space-y-4 border-l-2 border-slate-200 pl-5">
              {(detail?.history ?? []).map((h) => (
                <li key={h.id} className="relative">
                  <span className="absolute -left-[25px] top-1 h-2.5 w-2.5 rounded-full bg-electric-600" />
                  <div className="flex flex-wrap items-center gap-2">
                    <OrderStatusBadge status={h.to_status} />
                    <span className="text-xs text-slate-400">{formatDate(h.created_at, true)}</span>
                  </div>
                  {h.note && <p className="mt-1 text-sm text-slate-700">{h.note}</p>}
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}
