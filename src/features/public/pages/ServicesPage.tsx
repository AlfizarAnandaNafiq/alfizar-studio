import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Layers, Search } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { CardGridSkeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { useCategories, usePublicServices } from '../hooks/usePublicData';
import { formatCurrency, getErrorMessage } from '@/lib/utils';

export function ServicesPage() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [search, setSearch] = useState('');

  const { data: categories = [] } = useCategories();
  const {
    data: services = [],
    isLoading,
    error,
    refetch,
  } = usePublicServices({ categorySlug: selectedCategory, search });

  return (
    <div className="py-14">
      <div className="container-page">
        <div className="max-w-3xl">
          <Badge variant="blue">Katalog Layanan</Badge>
          <h1 className="mt-3 text-4xl font-extrabold text-navy-900">
            Layanan Digital Kreatif Profesional
          </h1>
          <p className="mt-3 text-base text-slate-600">
            Jelajahi seluruh layanan Alfizar Studio lengkap dengan paket transparan, estimasi pengerjaan,
            dan daftar deliverable terukur.
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-navy-900 text-white'
                  : 'border border-slate-200 bg-white text-navy-800 hover:bg-slate-50'
              }`}
            >
              Semua Kategori
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                  selectedCategory === cat.slug
                    ? 'bg-electric-600 text-white'
                    : 'border border-slate-200 bg-white text-navy-800 hover:bg-slate-50'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="relative w-full md:max-w-xs">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari layanan..."
              className="input-base pl-10"
            />
          </div>
        </div>

        <div className="mt-10">
          {isLoading ? (
            <CardGridSkeleton count={6} />
          ) : error ? (
            <ErrorState message={getErrorMessage(error)} onRetry={() => void refetch()} />
          ) : services.length === 0 ? (
            <EmptyState
              title="Tidak Ada Layanan Ditemukan"
              description="Coba ubah filter kategori atau kata kunci pencarian, atau tambahkan layanan baru melalui Admin Dashboard."
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((svc) => (
                <article
                  key={svc.id}
                  className="card-surface group flex flex-col overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-card"
                >
                  <div className="relative h-48 overflow-hidden bg-navy-900">
                    {svc.thumbnail_url ? (
                      <img
                        src={svc.thumbnail_url}
                        alt={svc.title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-gradient-to-br from-navy-900 to-electric-800">
                        <Layers className="h-12 w-12 text-electric-400/70" />
                      </div>
                    )}
                    {svc.category?.name && (
                      <span className="absolute left-3.5 top-3.5 rounded-full bg-navy-950/80 px-3 py-1 text-xs font-semibold text-white">
                        {svc.category.name}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <h2 className="text-lg font-bold text-navy-900 group-hover:text-electric-600">
                      {svc.title}
                    </h2>
                    <p className="mt-2 flex-1 text-sm text-slate-600">{svc.short_description}</p>
                    <div className="mt-4 flex items-center gap-4 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-electric-600" />
                        Est. {svc.estimated_days} hari
                      </span>
                      <span>{svc.packages?.length || 0} paket tersedia</span>
                    </div>
                    <div className="mt-5 flex items-end justify-between border-t border-slate-100 pt-4">
                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                          Mulai dari
                        </p>
                        <p className="text-lg font-extrabold text-navy-900">
                          {formatCurrency(svc.starting_price)}
                        </p>
                      </div>
                      <Link to={`/services/${svc.slug}`}>
                        <Button size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                          Lihat Detail
                        </Button>
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
