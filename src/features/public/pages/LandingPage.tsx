import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Layers,
  ShieldCheck,
  Sparkles,
  Star,
  ExternalLink,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { CardGridSkeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import {
  usePublicPortfolio,
  usePublicServices,
  usePublicTestimonials,
  useSiteSettings,
} from '../hooks/usePublicData';
import { formatCurrency } from '@/lib/utils';

const workflowSteps = [
  {
    step: '01',
    title: 'Pilih Layanan & Kirim Brief',
    desc: 'Pilih paket sesuai kebutuhan brand Anda, lampirkan dokumen brief privat, dan dapatkan nomor pesanan unik AS-YYYY-XXXXX.',
  },
  {
    step: '02',
    title: 'Review & Penawaran Resmi',
    desc: 'Tim strategis Alfizar Studio meninjau ruang lingkup proyek dan memberikan penawaran transparan di dashboard Anda.',
  },
  {
    step: '03',
    title: 'Produksi Terpantau Real-Time',
    desc: 'Pantau setiap tahapan mulai dari Paid, In Progress, hingga Revision lengkap dengan histori status dan file deliverable.',
  },
  {
    step: '04',
    title: 'Serah Terima & Dukungan',
    desc: 'Unduh seluruh aset final melalui tautan terenkripsi dan nikmati garansi dukungan pasca-peluncuran.',
  },
];

export function LandingPage() {
  const { data: siteData } = useSiteSettings();
  const { data: services = [], isLoading: loadingServices } = usePublicServices({
    featuredOnly: false,
  });
  const { data: portfolio = [], isLoading: loadingPortfolio } = usePublicPortfolio({
    featuredOnly: false,
  });
  const { data: testimonials = [], isLoading: loadingTestimonials } = usePublicTestimonials(false);

  const heroContent = siteData?.contents['hero.main'];
  const featuredServices = services.slice(0, 6);
  const featuredPortfolio = portfolio.slice(0, 3);
  const featuredTestimonials = testimonials.slice(0, 3);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-navy-900 py-20 text-white lg:py-28">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(37,99,235,0.28),_transparent_55%),radial-gradient(ellipse_at_bottom_left,_rgba(14,165,233,0.16),_transparent_50%)]" />
        <div className="container-page relative z-10">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-electric-400/30 bg-electric-500/15 px-3.5 py-1.5 text-xs font-semibold text-electric-300">
                <Sparkles className="h-3.5 w-3.5" />
                {String(heroContent?.metadata?.badge || 'Creative Digital Agency')}
              </span>
              <h1 className="text-4xl font-extrabold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-6xl">
                {heroContent?.title ||
                  'Wujudkan Identitas Digital Kelas Enterprise untuk Brand Anda'}
              </h1>
              <p className="max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                {heroContent?.content ||
                  'Alfizar Studio membantu perusahaan, startup, dan brand modern membangun website berperforma tinggi, desain UI/UX presisi, dan identitas visual yang mendorong pertumbuhan nyata.'}
              </p>
              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link to="/booking">
                  <Button size="lg" rightIcon={<ArrowRight className="h-5 w-5" />}>
                    {String(heroContent?.metadata?.primary_cta || 'Mulai Booking Proyek')}
                  </Button>
                </Link>
                <Link to="/portfolio">
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-white/20 bg-white/5 text-white hover:bg-white/10"
                  >
                    {String(heroContent?.metadata?.secondary_cta || 'Lihat Portfolio')}
                  </Button>
                </Link>
              </div>
              <div className="grid grid-cols-3 gap-6 border-t border-white/10 pt-8 text-sm">
                <div>
                  <p className="text-2xl font-extrabold text-white">100%</p>
                  <p className="mt-0.5 text-xs text-slate-400">Transparansi Tracking</p>
                </div>
                <div>
                  <p className="text-2xl font-extrabold text-electric-400">SLA</p>
                  <p className="mt-0.5 text-xs text-slate-400">Garansi Ketepatan Waktu</p>
                </div>
                <div>
                  <p className="text-2xl font-extrabold text-white">Private</p>
                  <p className="mt-0.5 text-xs text-slate-400">Penyimpanan Aset Aman</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-md shadow-2xl">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-electric-600 text-white">
                      <Layers className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">Order Management System</p>
                      <p className="text-sm font-bold text-white">Alfizar Client Portal</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-emerald-500/20 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
                    Live Tracking
                  </span>
                </div>

                <div className="mt-5 space-y-3.5">
                  {[
                    {
                      icon: ShieldCheck,
                      title: 'Keamanan Data & File Privat',
                      desc: 'Dokumen brief & deliverable disimpan terenkripsi dengan Signed URL.',
                    },
                    {
                      icon: Clock,
                      title: 'Nomor Pesanan Otomatis',
                      desc: 'Setiap proyek tercatat rapi dengan kode unik AS-YYYY-XXXXX.',
                    },
                    {
                      icon: CheckCircle2,
                      title: 'Alur Kerja Terstruktur',
                      desc: 'Dari Pending, Reviewed, Quoted, Paid, In Progress hingga Completed.',
                    },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.title}
                        className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-navy-800/70 p-4"
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-electric-600/20 text-electric-400">
                          <Icon className="h-5 w-5" />
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-white">{item.title}</h3>
                          <p className="mt-0.5 text-xs leading-relaxed text-slate-300">{item.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-20">
        <div className="container-page">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <Badge variant="blue">Layanan Unggulan</Badge>
              <h2 className="mt-3 text-3xl font-extrabold text-navy-900 sm:text-4xl">
                Solusi Digital Kreatif End-to-End
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
                Pilih layanan yang dirancang khusus untuk mempercepat pertumbuhan bisnis Anda.
              </p>
            </div>
            <Link to="/services">
              <Button variant="outline" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Semua Layanan
              </Button>
            </Link>
          </div>

          <div className="mt-10">
            {loadingServices ? (
              <CardGridSkeleton count={3} />
            ) : featuredServices.length === 0 ? (
              <EmptyState
                title="Layanan Belum Ditambahkan"
                description="Tambahkan layanan melalui Admin Dashboard → Services agar tampil otomatis di halaman publik."
                action={
                  <Link to="/admin/services">
                    <Button variant="secondary" size="sm">
                      Kelola Layanan di Admin
                    </Button>
                  </Link>
                }
              />
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {featuredServices.map((svc) => (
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
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-navy-900 via-navy-800 to-electric-900">
                          <Layers className="h-12 w-12 text-electric-400/70" />
                        </div>
                      )}
                      {svc.category?.name && (
                        <span className="absolute left-3.5 top-3.5 rounded-full bg-navy-950/80 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                          {svc.category.name}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <h3 className="text-lg font-bold text-navy-900 group-hover:text-electric-600">
                        {svc.title}
                      </h3>
                      <p className="mt-2 line-clamp-2 flex-1 text-sm text-slate-600">
                        {svc.short_description}
                      </p>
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
                            Detail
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
      </section>

      {/* Workflow Section */}
      <section className="border-y border-slate-200/80 bg-white py-20">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="navy">Alur Pemesanan</Badge>
            <h2 className="mt-3 text-3xl font-extrabold text-navy-900 sm:text-4xl">
              Proses Kerja Cepat, Terukur & Transparan
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              Setiap tahapan dapat Anda pantau langsung dari Customer Dashboard Alfizar Studio.
            </p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {workflowSteps.map((item) => (
              <div key={item.step} className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-6">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-electric-600 text-sm font-extrabold text-white">
                  {item.step}
                </span>
                <h3 className="mt-4 text-base font-bold text-navy-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Portfolio Preview */}
      <section className="py-20">
        <div className="container-page">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <Badge variant="blue">Karya Pilihan</Badge>
              <h2 className="mt-3 text-3xl font-extrabold text-navy-900 sm:text-4xl">
                Portfolio Terbaru Kami
              </h2>
            </div>
            <Link to="/portfolio">
              <Button variant="outline" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Lihat Semua Karya
              </Button>
            </Link>
          </div>

          <div className="mt-10">
            {loadingPortfolio ? (
              <CardGridSkeleton count={3} />
            ) : featuredPortfolio.length === 0 ? (
              <EmptyState
                title="Portfolio Belum Dipublikasikan"
                description="Publikasikan proyek unggulan Anda melalui Admin Dashboard → Portfolio."
              />
            ) : (
              <div className="grid gap-6 md:grid-cols-3">
                {featuredPortfolio.map((item) => (
                  <article key={item.id} className="card-surface overflow-hidden">
                    <div className="h-52 bg-navy-900">
                      {item.cover_image_url ? (
                        <img
                          src={item.cover_image_url}
                          alt={item.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-gradient-to-br from-navy-900 to-electric-800 text-electric-300">
                          <Sparkles className="h-10 w-10" />
                        </div>
                      )}
                    </div>
                    <div className="p-6">
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                        <span className="font-semibold text-electric-600">
                          {item.category?.name || 'Digital Project'}
                        </span>
                        {item.completed_year && <span>{item.completed_year}</span>}
                      </div>
                      <h3 className="mt-2 text-lg font-bold text-navy-900">{item.title}</h3>
                      <p className="mt-1 text-xs font-medium text-slate-500">Klien: {item.client_name}</p>
                      <p className="mt-2.5 line-clamp-2 text-sm text-slate-600">{item.summary}</p>
                      {item.project_url && (
                        <a
                          href={item.project_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-electric-600 hover:text-electric-700"
                        >
                          Kunjungi Live Project <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Testimonials Preview */}
      <section className="border-t border-slate-200/80 bg-white py-20">
        <div className="container-page">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <Badge variant="blue">Kepercayaan Klien</Badge>
              <h2 className="mt-3 text-3xl font-extrabold text-navy-900 sm:text-4xl">
                Apa Kata Klien Kami
              </h2>
            </div>
            <Link to="/testimonials">
              <Button variant="outline" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Semua Testimoni
              </Button>
            </Link>
          </div>

          <div className="mt-10">
            {loadingTestimonials ? (
              <CardGridSkeleton count={3} />
            ) : featuredTestimonials.length === 0 ? (
              <EmptyState
                title="Belum Ada Testimoni Dipublikasikan"
                description="Tambahkan ulasan klien terverifikasi melalui Admin Dashboard → Testimonials."
              />
            ) : (
              <div className="grid gap-6 md:grid-cols-3">
                {featuredTestimonials.map((item) => (
                  <div key={item.id} className="card-surface flex flex-col justify-between p-6">
                    <div>
                      <div className="flex items-center gap-1 text-amber-400">
                        {Array.from({ length: item.rating }).map((_, idx) => (
                          <Star key={idx} className="h-4 w-4 fill-current" />
                        ))}
                      </div>
                      <p className="mt-4 text-sm leading-relaxed text-slate-700">“{item.content}”</p>
                    </div>
                    <div className="mt-6 border-t border-slate-100 pt-4">
                      <p className="text-sm font-bold text-navy-900">{item.client_name}</p>
                      <p className="text-xs text-slate-500">
                        {[item.client_role, item.client_company].filter(Boolean).join(' • ') ||
                          'Verified Client'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20">
        <div className="container-page">
          <div className="relative overflow-hidden rounded-3xl bg-navy-900 px-8 py-14 text-center text-white sm:px-14">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(37,99,235,0.35),_transparent_65%)]" />
            <div className="relative z-10 mx-auto max-w-2xl">
              <h2 className="text-3xl font-extrabold text-white sm:text-4xl">
                Siap Memulai Proyek Digital Anda Bersama Alfizar Studio?
              </h2>
              <p className="mt-3 text-sm text-slate-300 sm:text-base">
                Ajukan brief proyek Anda sekarang dan dapatkan estimasi resmi beserta ruang kerja tracking
                khusus klien.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link to="/booking">
                  <Button size="lg" rightIcon={<ArrowRight className="h-5 w-5" />}>
                    Booking Proyek Sekarang
                  </Button>
                </Link>
                <Link to="/contact">
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-white/25 bg-white/5 text-white hover:bg-white/10"
                  >
                    Konsultasi Gratis
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
