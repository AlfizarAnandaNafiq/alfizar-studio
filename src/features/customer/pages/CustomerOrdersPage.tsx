import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, PlusCircle } from 'lucide-react';
import { DataTable, type ColumnDef } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { OrderStatusBadge, PaymentSummaryBadge } from '@/components/ui/StatusBadge';
import { useCustomerOrders } from '../hooks/useCustomerData';
import { ORDER_STATUSES, type Order } from '@/types/database';
import type { SortDirection } from '@/types/common';
import { formatCurrency, formatDate, getErrorMessage } from '@/lib/utils';

export function CustomerOrdersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortDir, setSortDir] = useState<SortDirection>('desc');

  const { data, isLoading, error, refetch } = useCustomerOrders({
    page,
    pageSize: 10,
    search,
    sortBy,
    sortDir,
    filters: { status: statusFilter },
  });

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortDir('asc');
    }
    setPage(1);
  };

  const columns: ColumnDef<Order>[] = [
    {
      key: 'order_number',
      header: 'No. Pesanan',
      sortable: true,
      render: (row) => (
        <span className="font-mono text-xs font-bold text-electric-700">{row.order_number}</span>
      ),
    },
    {
      key: 'project_title',
      header: 'Proyek & Layanan',
      sortable: true,
      render: (row) => (
        <div>
          <p className="font-semibold text-navy-900">{row.project_title}</p>
          <p className="text-xs text-slate-500">
            {row.service?.title || '-'} {row.package?.name ? `• ${row.package.name}` : ''}
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (row) => <OrderStatusBadge status={row.status} />,
    },
    {
      key: 'payment_status',
      header: 'Pembayaran',
      render: (row) => <PaymentSummaryBadge status={row.payment_status} />,
    },
    {
      key: 'final_price',
      header: 'Total',
      sortable: true,
      render: (row) => <span className="font-bold text-navy-900">{formatCurrency(row.final_price)}</span>,
    },
    {
      key: 'created_at',
      header: 'Tanggal',
      sortable: true,
      render: (row) => <span className="text-xs text-slate-500">{formatDate(row.created_at)}</span>,
    },
    {
      key: 'actions',
      header: 'Aksi',
      render: (row) => (
        <Link to={`/dashboard/orders/${row.id}`}>
          <Button size="sm" variant="outline" leftIcon={<Eye className="h-3.5 w-3.5" />}>
            Detail
          </Button>
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Pesanan Saya</h1>
          <p className="mt-1 text-sm text-slate-500">
            Daftar lengkap seluruh pemesanan proyek digital Anda di Alfizar Studio.
          </p>
        </div>
        <Link to="/booking">
          <Button leftIcon={<PlusCircle className="h-4 w-4" />}>Booking Baru</Button>
        </Link>
      </div>

      <DataTable
        columns={columns}
        data={data?.data ?? []}
        rowKey={(row) => row.id}
        loading={isLoading}
        error={error ? getErrorMessage(error) : null}
        onRetry={() => void refetch()}
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Cari nomor AS-YYYY-XXXXX atau judul proyek..."
        filtersSlot={
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="input-base w-auto py-2 text-xs"
          >
            <option value="all">Semua Status</option>
            {ORDER_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        }
        sortBy={sortBy}
        sortDir={sortDir}
        onSortChange={handleSort}
        page={page}
        pageSize={10}
        total={data?.total ?? 0}
        onPageChange={setPage}
        emptyTitle="Belum Ada Pesanan"
        emptyDescription="Mulai booking proyek pertama Anda untuk melihat daftar pesanan di sini."
        emptyAction={
          <Link to="/booking">
            <Button size="sm">Booking Proyek</Button>
          </Link>
        }
      />
    </div>
  );
}
