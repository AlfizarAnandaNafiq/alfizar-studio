import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { SortDirection } from '@/types/common';
import {
  createAdminRecord,
  deleteAdminRecord,
  fetchAdminList,
  updateAdminRecord,
  type TableQueryConfig,
} from '../services/adminCrudService';

export function useAdminCrud<T>(
  queryKey: string,
  config: TableQueryConfig,
  initialFilters: Record<string, string | boolean | undefined> = {}
) {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState(config.defaultSortBy || 'created_at');
  const [sortDir, setSortDir] = useState<SortDirection>('desc');
  const [filters, setFilters] = useState<Record<string, string | boolean | undefined>>(initialFilters);

  const listQuery = useQuery({
    queryKey: ['admin', queryKey, { page, search, sortBy, sortDir, filters }],
    queryFn: () =>
      fetchAdminList<T>(config, {
        page,
        pageSize: 10,
        search,
        sortBy,
        sortDir,
        filters,
      }),
  });

  const invalidate = async () => {
    await queryClient.invalidateQueries({ queryKey: ['admin', queryKey] });
    await queryClient.invalidateQueries({ queryKey: ['public'] });
  };

  const createMutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) => createAdminRecord<T>(config.table, payload),
    onSuccess: invalidate,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Record<string, unknown> }) =>
      updateAdminRecord<T>(config.table, id, payload),
    onSuccess: invalidate,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteAdminRecord(config.table, id, config.softDelete !== false),
    onSuccess: invalidate,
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

  const setFilter = (key: string, value: string | boolean | undefined) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const handleSearch = (val: string) => {
    setSearch(val);
    setPage(1);
  };

  return {
    ...listQuery,
    page,
    setPage,
    search,
    setSearch: handleSearch,
    sortBy,
    sortDir,
    handleSort,
    filters,
    setFilter,
    createMutation,
    updateMutation,
    deleteMutation,
    invalidate,
  };
}
