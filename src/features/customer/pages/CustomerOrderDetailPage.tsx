import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CreditCard,
  Download,
  ExternalLink,
  FileText,
  Upload,
  Lock,
} from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { OrderStatusBadge, PaymentStatusBadge, PaymentSummaryBadge } from '@/components/ui/StatusBadge';
import { FileUpload } from '@/components/ui/FileUpload';
import { Skeleton } from '@/components/ui/Skeleton';
import { ErrorState } from '@/components/ui/ErrorState';
import { useToast } from '@/components/ui/ToastProvider';
import { useAuth } from '@/features/auth/AuthContext';
import { useCustomerOrderDetail } from '../hooks/useCustomerData';
import { uploadCustomerOrderFile } from '../services/customerService';
import { getPrivateFileSignedUrl } from '@/lib/storage';
import { formatCurrency, formatDate, formatFileSize, getErrorMessage } from '@/lib/utils';

export function CustomerOrderDetailPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const toast = useToast();

  const { data, isLoading, error, refetch } = useCustomerOrderDetail(orderId);
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const handleOpenSignedFile = async (fileId: string, filePath: string) => {
    setDownloadingId(fileId);
    try {
      const signedUrl = await getPrivateFileSignedUrl('order-files', filePath, 300);
      window.open(signedUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      toast.error('Gagal membuka file privat', getErrorMessage(err));
    } finally {
      setDownloadingId(null);
    }
  };

  const handleUploadFiles = async () => {
    if (!orderId || !user || newFiles.length === 0) return;
    setUploading(true);
    try {
      for (const file of newFiles) {
        await uploadCustomerOrderFile({
          orderId,
          userId: user.id,
          file,
          category: 'reference',
        });
      }
      setNewFiles([]);
      await queryClient.invalidateQueries({ queryKey: ['customer', 'order-detail', orderId] });
      toast.success('File berhasil diunggah', 'Dokumen tersimpan aman di private storage.');
    } catch (err) {
      toast.error('Upload gagal', getErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-44" />
        <Skeleton className="h-44 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <ErrorState
        message={error ? getErrorMessage(error) : 'Pesanan tidak ditemukan.'}
        onRetry={() => void refetch()}
      />
    );
  }

  const { order, history, files, payments } = data;

  return (
    <div className="space-y-6">
      <Link
        to="/dashboard/orders"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-navy-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Pesanan Saya
      </Link>

      {/* Header Summary */}
      <div className="card-surface p-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-lg bg-navy-900 px-3 py-1 font-mono text-xs font-bold text-white">
                {order.order_number}
              </span>
              <OrderStatusBadge status={order.status} />
              <PaymentSummaryBadge status={order.payment_status} />
            </div>
            <h1 className="mt-3 text-2xl font-extrabold text-navy-900">{order.project_title}</h1>
            <p className="mt-1 text-sm text-slate-500">
              {order.service?.title || 'Layanan'} {order.package?.name ? `• Paket ${order.package.name}` : ''}
              {order.brand_name ? ` • Brand: ${order.brand_name}` : ''}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {order.payment_status !== 'paid' && order.status !== 'Cancelled' && (
              <Link to={`/dashboard/payments?order=${order.id}`}>
                <Button leftIcon={<CreditCard className="h-4 w-4" />}>Bayar / Upload Bukti</Button>
              </Link>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left column */}
        <div className="space-y-6 lg:col-span-8">
          {/* Brief */}
          <div className="card-surface p-6 space-y-4">
            <h2 className="text-base font-bold text-navy-900">Brief Proyek</h2>
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {order.project_brief}
            </p>
            {order.customer_notes && (
              <div className="rounded-xl bg-slate-50 p-4 text-xs text-slate-600">
                <p className="font-semibold text-navy-900">Catatan Anda:</p>
                <p className="mt-1">{order.customer_notes}</p>
              </div>
            )}
            {order.reference_links.length > 0 && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Link Referensi
                </p>
                <ul className="mt-2 space-y-1.5">
                  {order.reference_links.map((link, idx) => (
                    <li key={idx}>
                      <a
                        href={link.startsWith('http') ? link : `https://${link}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-electric-600 hover:underline"
                      >
                        {link} <ExternalLink className="h-3 w-3" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Private Order Files */}
          <div className="card-surface p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-navy-900">File Proyek & Deliverables</h2>
                <p className="text-xs text-slate-500">
                  Seluruh file disimpan di private storage & diunduh menggunakan Signed URL sementara.
                </p>
              </div>
              <Badge variant="navy">
                <Lock className="mr-1 h-3 w-3" />
                Private
              </Badge>
            </div>

            {files.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500">
                Belum ada file terlampir pada pesanan ini.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                {files.map((f) => (
                  <li key={f.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                    <div className="flex min-w-0 items-center gap-3">
                      <FileText className="h-4 w-4 shrink-0 text-electric-600" />
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-navy-900">{f.file_name}</p>
                        <p className="text-xs text-slate-500">
                          Kategori: {f.file_category} • {formatFileSize(f.file_size)} •{' '}
                          {formatDate(f.created_at, true)}
                        </p>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      loading={downloadingId === f.id}
                      onClick={() => handleOpenSignedFile(f.id, f.file_path)}
                      leftIcon={<Download className="h-3.5 w-3.5" />}
                    >
                      Unduh
                    </Button>
                  </li>
                ))}
              </ul>
            )}

            {order.status !== 'Cancelled' && (
              <div className="border-t border-slate-100 pt-4 space-y-3">
                <FileUpload
                  label="Tambah Lampiran Referensi / Revisi"
                  multiple
                  maxSizeMB={25}
                  files={newFiles}
                  onChange={setNewFiles}
                />
                {newFiles.length > 0 && (
                  <Button
                    size="sm"
                    loading={uploading}
                    onClick={handleUploadFiles}
                    leftIcon={<Upload className="h-4 w-4" />}
                  >
                    Unggah {newFiles.length} File
                  </Button>
                )}
              </div>
            )}
          </div>

          {/* Status History */}
          <div className="card-surface p-6">
            <h2 className="text-base font-bold text-navy-900">Histori Status Pesanan</h2>
            <ol className="mt-4 space-y-4 border-l-2 border-electric-200 pl-5">
              {history.map((item) => (
                <li key={item.id} className="relative">
                  <span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full bg-electric-600 ring-4 ring-white" />
                  <div className="flex flex-wrap items-center gap-2">
                    <OrderStatusBadge status={item.to_status} />
                    <span className="text-xs text-slate-400">{formatDate(item.created_at, true)}</span>
                  </div>
                  {item.note && <p className="mt-1.5 text-sm text-slate-700">{item.note}</p>}
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Right Column: Commercial Summary & Payments */}
        <div className="space-y-6 lg:col-span-4">
          <div className="card-surface p-6 space-y-4">
            <h2 className="text-base font-bold text-navy-900">Ringkasan Biaya</h2>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Harga Dasar</span>
                <span className="font-semibold text-navy-900">{formatCurrency(order.base_price)}</span>
              </div>
              {order.discount_amount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>Diskon Promo</span>
                  <span className="font-semibold">- {formatCurrency(order.discount_amount)}</span>
                </div>
              )}
              {order.quoted_price !== null && (
                <div className="flex justify-between">
                  <span className="text-slate-500">Penawaran Resmi (Quoted)</span>
                  <span className="font-semibold text-navy-900">
                    {formatCurrency(order.quoted_price)}
                  </span>
                </div>
              )}
              <div className="flex justify-between border-t border-slate-100 pt-3 text-base">
                <span className="font-bold text-navy-900">Harga Final</span>
                <span className="font-extrabold text-electric-700">
                  {formatCurrency(order.final_price)}
                </span>
              </div>
            </div>

            {order.target_deadline && (
              <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
                <Calendar className="h-4 w-4 text-electric-600" />
                Target Deadline: <strong className="text-navy-900">{formatDate(order.target_deadline)}</strong>
              </div>
            )}
          </div>

          <div className="card-surface p-6 space-y-4">
            <h2 className="text-base font-bold text-navy-900">Riwayat Pembayaran</h2>
            {payments.length === 0 ? (
              <p className="text-xs text-slate-500">Belum ada transaksi pembayaran tercatat.</p>
            ) : (
              <ul className="space-y-3">
                {payments.map((pay) => (
                  <li key={pay.id} className="rounded-xl border border-slate-200 p-3.5 text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-navy-900">{pay.invoice_number}</span>
                      <PaymentStatusBadge status={pay.status} />
                    </div>
                    <p className="text-sm font-extrabold text-navy-900">{formatCurrency(pay.amount)}</p>
                    <p className="text-slate-500">
                      {pay.payment_method} {pay.payment_provider ? `• ${pay.payment_provider}` : ''}
                    </p>
                    {pay.admin_notes && (
                      <p className="rounded-lg bg-slate-50 p-2 text-slate-600">
                        Catatan Admin: {pay.admin_notes}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
