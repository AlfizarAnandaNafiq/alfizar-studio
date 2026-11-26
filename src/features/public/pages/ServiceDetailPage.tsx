import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Layers, RefreshCw } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { useServiceDetail } from '../hooks/usePublicData';
import { formatCurrency, getErrorMessage } from '@/lib/utils';

export function ServiceDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: service, isLoading, error, refetch } = useServiceDetail(slug);

  if (isLoading) {
    return (
      <div className="container-page py-14 space-y-6">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-64 w-full rounded-3xl" />
        <div className="grid gap-6 md:grid-cols-3">
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container-page py-14">
        <ErrorState message={getErrorMessage(error)} onRetry={() => void refetch()} />
      </div>
    );
  }

  if (!service) {
    return (
      <div className="container-page py-14">
        <EmptyState
          title="Layanan Tidak Ditemukan"
          description="Layanan yang Anda cari tidak tersedia atau telah dinonaktifkan."
          action={
            <Link to="/services">
              <Button>Kembali ke Katalog Layanan</Button>
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="py-12">
      <div className="container-page space-y-12">
        <Link
          to="/services"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-navy-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Semua Layanan
        </Link>

        {/* Overview Header */}
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-5">
            {service.category?.name && <Badge variant="blue">{service.category.name}</Badge>}
            <h1 className="text-3xl font-extrabold text-navy-900 sm:text-4xl">{service.title}</h1>
            <p className="text-base leading-relaxed text-slate-600">{service.short_description}</p>
            <div className="prose prose-slate max-w-none whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {service.description}
            </div>

            <div className="grid gap-4 pt-4 sm:grid-cols-2">
              {service.deliverables.length > 0 && (
                <div className="card-surface p-5">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-navy-900">
                    Deliverables
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm text-slate-600">
                    {service.deliverables.map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-electric-600" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {service.features.length > 0 && (
                <div className="card-surface p-5">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-navy-900">
                    Keunggulan Layanan
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm text-slate-600">
                    {service.features.map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="card-surface overflow-hidden">
              <div className="h-64 bg-navy-900">
                {service.thumbnail_url ? (
                  <img
                    src={service.thumbnail_url}
                    alt={service.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-gradient-to-br from-navy-900 to-electric-800">
                    <Layers className="h-14 w-14 text-electric-300" />
                  </div>
                )}
              </div>
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-500">Mulai dari</p>
                    <p className="text-2xl font-extrabold text-navy-900">
                      {formatCurrency(service.starting_price)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-medium text-slate-500">Estimasi Pengerjaan</p>
                    <p className="inline-flex items-center gap-1 text-sm font-bold text-navy-900">
                      <Clock className="h-4 w-4 text-electric-600" />
                      {service.estimated_days} Hari Kerja
                    </p>
                  </div>
                </div>
                <Link to={`/booking?service=${service.id}`} className="block">
                  <Button className="w-full" size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                    Booking Layanan Ini
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Packages Comparison */}
        <section className="space-y-6">
          <div>
            <Badge variant="navy">Pilihan Paket</Badge>
            <h2 className="mt-2 text-2xl font-extrabold text-navy-900 sm:text-3xl">
              Pilih Paket Sesuai Skala Kebutuhan Anda
            </h2>
          </div>

          {!service.packages || service.packages.length === 0 ? (
            <div className="card-surface flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-base font-bold text-navy-900">Custom Scope Quotation</h3>
                <p className="mt-1 text-sm text-slate-600">
                  Layanan ini menggunakan skema penawaran fleksibel sesuai brief proyek Anda.
                </p>
              </div>
              <Link to={`/booking?service=${service.id}`}>
                <Button rightIcon={<ArrowRight className="h-4 w-4" />}>Ajukan Brief Custom</Button>
              </Link>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-3">
              {service.packages.map((pkg) => (
                <div
                  key={pkg.id}
                  className={`flex flex-col rounded-2xl border p-6 transition-all ${
                    pkg.is_popular
                      ? 'border-electric-600 bg-navy-900 text-white shadow-xl'
                      : 'border-slate-200 bg-white text-navy-900 shadow-soft'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3
                      className={`text-lg font-bold ${pkg.is_popular ? 'text-white' : 'text-navy-900'}`}
                    >
                      {pkg.name}
                    </h3>
                    {pkg.is_popular && (
                      <span className="rounded-full bg-electric-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                        Populer
                      </span>
                    )}
                  </div>
                  {pkg.description && (
                    <p
                      className={`mt-2 text-xs leading-relaxed ${
                        pkg.is_popular ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {pkg.description}
                    </p>
                  )}

                  <p
                    className={`mt-5 text-3xl font-extrabold ${
                      pkg.is_popular ? 'text-white' : 'text-navy-900'
                    }`}
                  >
                    {formatCurrency(pkg.price)}
                  </p>

                  <div
                    className={`mt-3 flex items-center gap-4 text-xs ${
                      pkg.is_popular ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-electric-400" />
                      {pkg.delivery_days} hari
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <RefreshCw className="h-3.5 w-3.5 text-electric-400" />
                      {pkg.revisions}x revisi
                    </span>
                  </div>

                  <ul className="mt-6 flex-1 space-y-2.5 text-sm">
                    {pkg.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-electric-500" />
                        <span className={pkg.is_popular ? 'text-slate-200' : 'text-slate-700'}>
                          {feat}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <Link
                    to={`/booking?service=${service.id}&package=${pkg.id}`}
                    className="mt-6 block"
                  >
                    <Button
                      variant={pkg.is_popular ? 'primary' : 'secondary'}
                      className="w-full"
                      rightIcon={<ArrowRight className="h-4 w-4" />}
                    >
                      Pilih Paket {pkg.name}
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
