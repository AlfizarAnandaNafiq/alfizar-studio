import { Link } from 'react-router-dom';
import { ArrowRight, Award, Cpu, ShieldCheck, Target, Users } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useSiteSettings } from '../hooks/usePublicData';

const values = [
  {
    icon: Target,
    title: 'Berorientasi Hasil Bisnis',
    desc: 'Setiap keputusan desain dan engineering diarahkan untuk meningkatkan kepercayaan brand dan konversi.',
  },
  {
    icon: Cpu,
    title: 'Arsitektur Modern & Skalabel',
    desc: 'Kami membangun produk digital dengan teknologi mutakhir yang cepat, aman, dan mudah dikembangkan.',
  },
  {
    icon: ShieldCheck,
    title: 'Transparansi & Keamanan Penuh',
    desc: 'Sistem pelacakan proyek real-time serta penyimpanan aset privat menjaga kerahasiaan data bisnis Anda.',
  },
  {
    icon: Users,
    title: 'Kolaborasi Tanpa Hambatan',
    desc: 'Komunikasi terstruktur bersama tim strategis, desainer, dan engineer berpengalaman di satu portal.',
  },
];

export function AboutPage() {
  const { data: siteData } = useSiteSettings();
  const about = siteData?.contents['about.story'];

  return (
    <div className="py-14">
      <div className="container-page space-y-16">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <Badge variant="blue">Tentang Alfizar Studio</Badge>
            <h1 className="text-4xl font-extrabold leading-tight text-navy-900">
              {about?.title || 'Mitra Strategis Transformasi Digital & Kreatif'}
            </h1>
            <p className="text-base leading-relaxed text-slate-600">
              {about?.content ||
                'Didirikan dengan standar engineering dan estetika desain tingkat tinggi, Alfizar Studio menggabungkan riset bisnis, arsitektur modern, serta eksekusi kreatif yang terukur.'}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/booking">
                <Button rightIcon={<ArrowRight className="h-4 w-4" />}>Mulai Proyek Bersama Kami</Button>
              </Link>
              <Link to="/services">
                <Button variant="outline">Lihat Layanan</Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-navy-900 p-8 text-white shadow-xl space-y-6">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-electric-600 text-white">
                  <Award className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Didirikan Sejak</p>
                  <p className="text-xl font-extrabold text-white">
                    {String(about?.metadata?.founded_year || '2022')}
                  </p>
                </div>
              </div>
              <div className="border-t border-white/10 pt-5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-electric-400">Visi</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                  {String(
                    about?.metadata?.vision ||
                      'Menjadi studio digital kreatif terpercaya di Asia Tenggara dengan standar kualitas global.'
                  )}
                </p>
              </div>
              <div className="border-t border-white/10 pt-5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-electric-400">Misi</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                  {String(
                    about?.metadata?.mission ||
                      'Menghadirkan solusi digital kreatif yang presisi, skalabel, dan berdampak langsung pada pertumbuhan bisnis klien.'
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>

        <section className="space-y-8">
          <div className="max-w-2xl">
            <Badge variant="navy">Prinsip Kami</Badge>
            <h2 className="mt-3 text-3xl font-extrabold text-navy-900">
              Mengapa Brand Memilih Alfizar Studio
            </h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v) => {
              const Icon = v.icon;
              return (
                <div key={v.title} className="card-surface p-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-electric-50 text-electric-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-navy-900">{v.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{v.desc}</p>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
