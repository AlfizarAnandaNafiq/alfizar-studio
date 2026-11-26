import { useQuery } from '@tanstack/react-query';
import {
  fetchActiveCategories,
  fetchPublicPortfolio,
  fetchPublicServices,
  fetchPublicTestimonials,
  fetchServiceBySlug,
  fetchSiteSettings,
} from '../services/publicService';

export function useCategories() {
  return useQuery({
    queryKey: ['public', 'categories'],
    queryFn: fetchActiveCategories,
  });
}

export function usePublicServices(params?: {
  categorySlug?: string;
  search?: string;
  featuredOnly?: boolean;
}) {
  return useQuery({
    queryKey: ['public', 'services', params],
    queryFn: () => fetchPublicServices(params),
  });
}

export function useServiceDetail(slug: string | undefined) {
  return useQuery({
    queryKey: ['public', 'service', slug],
    queryFn: () => fetchServiceBySlug(slug!),
    enabled: Boolean(slug),
  });
}

export function usePublicPortfolio(params?: { categorySlug?: string; featuredOnly?: boolean }) {
  return useQuery({
    queryKey: ['public', 'portfolio', params],
    queryFn: () => fetchPublicPortfolio(params),
  });
}

export function usePublicTestimonials(featuredOnly = false) {
  return useQuery({
    queryKey: ['public', 'testimonials', featuredOnly],
    queryFn: () => fetchPublicTestimonials(featuredOnly),
  });
}

export function useSiteSettings() {
  return useQuery({
    queryKey: ['public', 'site-settings'],
    queryFn: fetchSiteSettings,
    staleTime: 1000 * 60 * 5,
  });
}
