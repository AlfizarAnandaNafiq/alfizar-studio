import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/features/auth/AuthContext';
import type { ListQueryParams } from '@/types/common';
import {
  fetchCustomerOrderDetail,
  fetchCustomerOrders,
  fetchCustomerPayments,
  fetchNotifications,
  fetchUnreadNotificationsCount,
} from '../services/customerService';

export function useCustomerOrders(params: ListQueryParams = {}) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['customer', 'orders', user?.id, params],
    queryFn: () => fetchCustomerOrders(user!.id, params),
    enabled: Boolean(user?.id),
  });
}

export function useCustomerOrderDetail(orderId: string | undefined) {
  return useQuery({
    queryKey: ['customer', 'order-detail', orderId],
    queryFn: () => fetchCustomerOrderDetail(orderId!),
    enabled: Boolean(orderId),
  });
}

export function useCustomerPayments() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['customer', 'payments', user?.id],
    queryFn: () => fetchCustomerPayments(user!.id),
    enabled: Boolean(user?.id),
  });
}

export function useNotifications() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['notifications', user?.id],
    queryFn: () => fetchNotifications(user!.id),
    enabled: Boolean(user?.id),
  });
}

export function useUnreadNotificationsCount() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['notifications', 'unread-count', user?.id],
    queryFn: () => fetchUnreadNotificationsCount(user!.id),
    enabled: Boolean(user?.id),
    refetchInterval: 30000,
  });
}
