import { Badge, type BadgeVariant } from './Badge';
import type { OrderStatus, PaymentStatus, PaymentSummaryStatus } from '@/types/database';

const orderStatusMap: Record<OrderStatus, BadgeVariant> = {
  Pending: 'neutral',
  Reviewed: 'blue',
  Quoted: 'purple',
  'Awaiting Payment': 'warning',
  Paid: 'success',
  'In Progress': 'blue',
  Revision: 'warning',
  Completed: 'success',
  Cancelled: 'danger',
};

const paymentStatusMap: Record<PaymentStatus, { label: string; variant: BadgeVariant }> = {
  pending: { label: 'Menunggu', variant: 'neutral' },
  submitted: { label: 'Perlu Verifikasi', variant: 'warning' },
  verified: { label: 'Terverifikasi', variant: 'success' },
  rejected: { label: 'Ditolak', variant: 'danger' },
  refunded: { label: 'Refund', variant: 'purple' },
};

const paymentSummaryMap: Record<PaymentSummaryStatus, { label: string; variant: BadgeVariant }> = {
  unpaid: { label: 'Belum Dibayar', variant: 'neutral' },
  pending_verification: { label: 'Menunggu Verifikasi', variant: 'warning' },
  partial: { label: 'Sebagian', variant: 'blue' },
  paid: { label: 'Lunas', variant: 'success' },
  refunded: { label: 'Dikembalikan', variant: 'purple' },
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge variant={orderStatusMap[status] ?? 'neutral'}>{status}</Badge>;
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const cfg = paymentStatusMap[status] ?? { label: status, variant: 'neutral' as BadgeVariant };
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
}

export function PaymentSummaryBadge({ status }: { status: PaymentSummaryStatus }) {
  const cfg = paymentSummaryMap[status] ?? { label: status, variant: 'neutral' as BadgeVariant };
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
}
