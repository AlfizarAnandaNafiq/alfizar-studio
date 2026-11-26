import { supabase } from '@/lib/supabase';
import { isSupabaseConfigured } from '@/config/env';
import type { Order, Payment } from '@/types/database';

export interface AdminAnalyticsData {
  totalOrders: number;
  activeOrders: number;
  completedOrders: number;
  totalCustomers: number;
  totalRevenue: number;
  pendingPaymentsCount: number;
  revenueByMonth: Array<{ month: string; revenue: number; orders: number }>;
  ordersByStatus: Array<{ status: string; count: number }>;
  recentOrders: Order[];
}

export async function fetchAdminAnalytics(): Promise<AdminAnalyticsData> {
  if (!isSupabaseConfigured) {
    return {
      totalOrders: 0,
      activeOrders: 0,
      completedOrders: 0,
      totalCustomers: 0,
      totalRevenue: 0,
      pendingPaymentsCount: 0,
      revenueByMonth: [],
      ordersByStatus: [],
      recentOrders: [],
    };
  }

  const [ordersRes, paymentsRes, customersRes] = await Promise.all([
    supabase
      .from('orders')
      .select('*, customer:profiles(id,full_name,email), service:services(id,title)')
      .is('deleted_at', null)
      .order('created_at', { ascending: false }),
    supabase.from('payments').select('*').order('created_at', { ascending: false }),
    supabase.from('profiles').select('id', { count: 'exact', head: true }).is('deleted_at', null),
  ]);

  if (ordersRes.error) throw new Error(ordersRes.error.message);
  if (paymentsRes.error) throw new Error(paymentsRes.error.message);

  const orders = (ordersRes.data ?? []) as Order[];
  const payments = (paymentsRes.data ?? []) as Payment[];

  const activeStatuses = new Set([
    'Pending',
    'Reviewed',
    'Quoted',
    'Awaiting Payment',
    'Paid',
    'In Progress',
    'Revision',
  ]);

  const totalRevenue = payments
    .filter((p) => p.status === 'verified')
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  const pendingPaymentsCount = payments.filter(
    (p) => p.status === 'submitted' || p.status === 'pending'
  ).length;

  const statusCounts = new Map<string, number>();
  for (const ord of orders) {
    statusCounts.set(ord.status, (statusCounts.get(ord.status) ?? 0) + 1);
  }

  // Last 6 months series
  const now = new Date();
  const months: Array<{ key: string; label: string; revenue: number; orders: number }> = [];
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = new Intl.DateTimeFormat('id-ID', { month: 'short', year: '2-digit' }).format(d);
    months.push({ key, label, revenue: 0, orders: 0 });
  }

  const monthMap = new Map(months.map((m) => [m.key, m]));
  for (const ord of orders) {
    const d = new Date(ord.created_at);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const bucket = monthMap.get(key);
    if (bucket) bucket.orders += 1;
  }
  for (const pay of payments) {
    if (pay.status !== 'verified') continue;
    const d = new Date(pay.verified_at || pay.created_at);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const bucket = monthMap.get(key);
    if (bucket) bucket.revenue += Number(pay.amount || 0);
  }

  return {
    totalOrders: orders.length,
    activeOrders: orders.filter((o) => activeStatuses.has(o.status)).length,
    completedOrders: orders.filter((o) => o.status === 'Completed').length,
    totalCustomers: customersRes.count ?? 0,
    totalRevenue,
    pendingPaymentsCount,
    revenueByMonth: months.map((m) => ({ month: m.label, revenue: m.revenue, orders: m.orders })),
    ordersByStatus: Array.from(statusCounts.entries()).map(([status, count]) => ({
      status,
      count,
    })),
    recentOrders: orders.slice(0, 6),
  };
}
