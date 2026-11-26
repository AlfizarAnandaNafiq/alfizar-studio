import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, ArrowRight, CreditCard, FileText } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { OrderStatusBadge } from '@/components/ui/StatusBadge';
import { Skeleton } from '@/components/ui/Skeleton';
import { useCustomerOrderDetail } from '@/features/customer/hooks/useCustomerData';
import { useSiteSettings } from '@/features/public/hooks/usePublicData';
import type { Order } from '@/types/database';
import { formatCurrency, formatDate } from '@/lib/utils';

export function BookingSuccessPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const location = useLocation();
  const stateOrder = (location.state as { order?: Order } | null)?.order;
  const { data: detail, isLoading } = useCustomerOrderDetail(orderId);
  const { data: siteSettings } = useSiteSettings();

  const order = detail?.order || stateOrder;

  if (isLoading && !order) {
    return (
      <div className="container-page max-w-2xl py-16 space-y-4">
        <Skeleton className="h-48 w-full rounded-3xl" />
      </div>
    );
  }

  return (
    <div className="py-16">
      <div className="container-page max-w-3xl">
        <div className="card-surface overflow-hidden">
          <div className="bg-navy-900 px-8 py-10 text-center text-white">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400 ring-1 ring-emerald-400/30">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <h1 className="mt-5 text-3xl font-extrabold text-white">Booking Berhasil Dibuat!</h1>
            <p className="mt-2 text-sm text-slate-300">
              Tim Alfizar Studio telah menerima brief proyek Anda dan segera meninjau kebutuhan Anda.
            </p>
            {order && (
              <div className="mt-6 inline-flex flex-col items-center rounded-2xl border border-white/15 bg-white/10 px-6 py-3">
                <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-300">
                  Nomor Pesanan Unik
                </span>
                <span className="mt-0.5 font-mono text-2xl font-extrabold tracking-wide text-electric-300">
                  {order.order_number}
                </span>
              </div>
            )}
          </div>

          <div className="p-8 space-y-6">
            {order && (
              <div className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:grid-cols-2 text-sm">
                <div>
                  <p className="text-xs text-slate-500">Judul Proyek</p>
                  <p className="mt-0.5 font-bold text-navy-900">{order.project_title}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Status Saat Ini</p>
                  <div className="mt-1">
                    <OrderStatusBadge status={order.status} />
                  </div>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Tanggal Booking</p>
                  <p className="mt-0.5 font-semibold text-navy-900">{formatDate(order.created_at, true)}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Total Estimasi</p>
                  <p className="mt-0.5 font-extrabold text-navy-900">
                    {formatCurrency(order.final_price)}
                  </p>
                </div>
              </div>
            )}

            {siteSettings?.paymentAccounts && (
              <div className="rounded-2xl border border-electric-100 bg-electric-50/60 p-5 space-y-3">
                <h2 className="text-sm font-bold text-navy-900">Informasi Pembayaran Resmi</h2>
                <p className="text-xs text-slate-600">
                  Setelah pesanan Anda berstatus <strong>Quoted</strong> atau{' '}
                  <strong>Awaiting Payment</strong>, Anda dapat mengunggah bukti transfer melalui menu
                  Pembayaran di dashboard.
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {siteSettings.paymentAccounts.accounts.map((acc) => (
                    <div key={acc.account_number} className="rounded-xl bg-white p-3.5 text-xs shadow-sm">
                      <p className="font-bold text-navy-900">{acc.bank}</p>
                      <p className="mt-0.5 font-mono text-sm font-extrabold text-electric-700">
                        {acc.account_number}
                      </p>
                      <p className="mt-0.5 text-slate-500">a.n. {acc.account_holder}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              {orderId && (
                <Link to={`/dashboard/orders/${orderId}`}>
                  <Button leftIcon={<FileText className="h-4 w-4" />}>Lihat Detail Pesanan</Button>
                </Link>
              )}
              <Link to="/dashboard/payments">
                <Button variant="secondary" leftIcon={<CreditCard className="h-4 w-4" />}>
                  Ke Halaman Pembayaran
                </Button>
              </Link>
              <Link to="/dashboard">
                <Button variant="outline" rightIcon={<ArrowRight className="h-4 w-4" />}>
                  Ke Dashboard
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
