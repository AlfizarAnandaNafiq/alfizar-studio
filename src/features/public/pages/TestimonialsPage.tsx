import { Link } from 'react-router-dom';
import { Star, ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { CardGridSkeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { usePublicTestimonials } from '../hooks/usePublicData';
import { getErrorMessage } from '@/lib/utils';

export function TestimonialsPage() {
  const { data: testimonials = [], isLoading, error, refetch } = usePublicTestimonials(false);

  const avgRating =
    testimonials.length > 0
      ? (testimonials.reduce((acc, item) => acc + item.rating, 0) / testimonials.length).toFixed(1)
      : '5.0';

  return (
    <div className="py-14">
      <div className="container-page space-y-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <Badge variant="blue">Ulasan Klien</Badge>
            <h1 className="mt-3 text-4xl font-extrabold text-navy-900">
              Testimoni Klien Alfizar Studio
            </h1>
            <p className="mt-3 text-base text-slate-600">
              Pengalaman nyata para founder, marketing lead, dan perusahaan yang telah bermitra dengan
              kami.
            </p>
          </div>
          {testimonials.length > 0 && (
            <div className="card-surface flex items-center gap-4 px-6 py-4">
              <div className="text-3xl font-extrabold text-navy-900">{avgRating}</div>
              <div>
                <div className="flex items-center gap-0.5 text-amber-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="mt-0.5 text-xs text-slate-500">
                  Dari {testimonials.length} ulasan terpublikasi
                </p>
              </div>
            </div>
          )}
        </div>

        {isLoading ? (
          <CardGridSkeleton count={6} />
        ) : error ? (
          <ErrorState message={getErrorMessage(error)} onRetry={() => void refetch()} />
        ) : testimonials.length === 0 ? (
          <EmptyState
            title="Belum Ada Testimoni"
            description="Testimoni klien yang dipublikasikan melalui Admin Dashboard akan tampil di sini."
            action={
              <Link to="/booking">
                <Button rightIcon={<ArrowRight className="h-4 w-4" />}>Jadilah Klien Kami</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((item) => (
              <article key={item.id} className="card-surface flex flex-col justify-between p-6">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {Array.from({ length: item.rating }).map((_, idx) => (
                        <Star key={idx} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    {item.service?.title && <Badge variant="blue">{item.service.title}</Badge>}
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-slate-700">“{item.content}”</p>
                </div>

                <div className="mt-6 flex items-center gap-3 border-t border-slate-100 pt-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-navy-900 text-sm font-bold text-white">
                    {item.client_name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-navy-900">{item.client_name}</p>
                    <p className="text-xs text-slate-500">
                      {[item.client_role, item.client_company].filter(Boolean).join(' • ') ||
                        'Klien Alfizar Studio'}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
