import { useState } from 'react';
import { ExternalLink, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { CardGridSkeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { useCategories, usePublicPortfolio } from '../hooks/usePublicData';
import type { PortfolioItem } from '@/types/database';
import { getErrorMessage } from '@/lib/utils';

export function PortfolioPage() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeItem, setActiveItem] = useState<PortfolioItem | null>(null);

  const { data: categories = [] } = useCategories();
  const {
    data: portfolio = [],
    isLoading,
    error,
    refetch,
  } = usePublicPortfolio({ categorySlug: selectedCategory });

  return (
    <div className="py-14">
      <div className="container-page">
        <div className="max-w-3xl">
          <Badge variant="blue">Showcase Karya</Badge>
          <h1 className="mt-3 text-4xl font-extrabold text-navy-900">Portfolio Alfizar Studio</h1>
          <p className="mt-3 text-base text-slate-600">
            Studi kasus proyek digital yang telah kami selesaikan bersama berbagai brand dan perusahaan.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
              selectedCategory === 'all'
                ? 'bg-navy-900 text-white'
                : 'border border-slate-200 bg-white text-navy-800 hover:bg-slate-50'
            }`}
          >
            Semua Karya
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

        <div className="mt-10">
          {isLoading ? (
            <CardGridSkeleton count={6} />
          ) : error ? (
            <ErrorState message={getErrorMessage(error)} onRetry={() => void refetch()} />
          ) : portfolio.length === 0 ? (
            <EmptyState
              title="Belum Ada Portfolio pada Kategori Ini"
              description="Tambahkan karya portfolio melalui Admin Dashboard → Portfolio."
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {portfolio.map((item) => (
                <article
                  key={item.id}
                  onClick={() => setActiveItem(item)}
                  className="card-surface group cursor-pointer overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-card"
                >
                  <div className="h-52 overflow-hidden bg-navy-900">
                    {item.cover_image_url ? (
                      <img
                        src={item.cover_image_url}
                        alt={item.title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-gradient-to-br from-navy-900 to-electric-800 text-electric-300">
                        <Sparkles className="h-10 w-10" />
                      </div>
                    )}
                  </div>
                  <div className="p-6">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="font-semibold text-electric-600">
                        {item.category?.name || 'Case Study'}
                      </span>
                      {item.completed_year && <span>{item.completed_year}</span>}
                    </div>
                    <h2 className="mt-2 text-lg font-bold text-navy-900 group-hover:text-electric-600">
                      {item.title}
                    </h2>
                    <p className="mt-1 text-xs font-medium text-slate-500">Klien: {item.client_name}</p>
                    <p className="mt-2.5 line-clamp-2 text-sm text-slate-600">{item.summary}</p>
                    {item.tags.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {item.tags.slice(0, 3).map((tag) => (
                          <Badge key={tag} variant="neutral">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>

      <Modal
        open={Boolean(activeItem)}
        onClose={() => setActiveItem(null)}
        title={activeItem?.title || ''}
        description={
          activeItem ? `Klien: ${activeItem.client_name}${activeItem.completed_year ? ` • ${activeItem.completed_year}` : ''}` : ''
        }
        size="lg"
        footer={
          activeItem?.project_url ? (
            <a href={activeItem.project_url} target="_blank" rel="noopener noreferrer">
              <Button rightIcon={<ExternalLink className="h-4 w-4" />}>Kunjungi Proyek</Button>
            </a>
          ) : undefined
        }
      >
        {activeItem && (
          <div className="space-y-5">
            {activeItem.cover_image_url && (
              <img
                src={activeItem.cover_image_url}
                alt={activeItem.title}
                className="max-h-80 w-full rounded-xl object-cover"
              />
            )}
            <p className="text-sm font-medium text-navy-900">{activeItem.summary}</p>
            {activeItem.description && (
              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">
                {activeItem.description}
              </p>
            )}
            {activeItem.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {activeItem.tags.map((tag) => (
                  <Badge key={tag} variant="blue">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
