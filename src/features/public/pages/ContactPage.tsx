import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, MapPin, Phone, Clock, MessageCircle, Send } from 'lucide-react';
import { contactSchema, type ContactFormValues } from '@/schemas';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/ToastProvider';
import { useSiteSettings } from '../hooks/usePublicData';
import { buildWhatsAppUrl } from '@/lib/utils';

export function ContactPage() {
  const { data: siteData } = useSiteSettings();
  const toast = useToast();
  const general = siteData?.general;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = (values: ContactFormValues) => {
    const message = [
      `Halo ${general?.studio_name || 'Alfizar Studio'},`,
      `Nama: ${values.full_name}`,
      values.company ? `Perusahaan/Brand: ${values.company}` : null,
      `Email: ${values.email}`,
      `No. HP: ${values.phone}`,
      `Subjek: ${values.subject}`,
      '',
      values.message,
    ]
      .filter(Boolean)
      .join('\n');

    const url = buildWhatsAppUrl(message, general?.whatsapp_number);
    window.open(url, '_blank', 'noopener,noreferrer');
    toast.success('Mengarahkan ke WhatsApp', 'Pesan konsultasi Anda siap dikirim ke tim kami.');
    reset();
  };

  return (
    <div className="py-14">
      <div className="container-page">
        <div className="max-w-2xl">
          <Badge variant="blue">Kontak & Konsultasi</Badge>
          <h1 className="mt-3 text-4xl font-extrabold text-navy-900">Hubungi Tim Alfizar Studio</h1>
          <p className="mt-3 text-base text-slate-600">
            Diskusikan kebutuhan website, branding, atau desain produk digital Anda secara langsung bersama
            konsultan kami.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-3xl bg-navy-900 p-8 text-white space-y-6">
              <h2 className="text-xl font-bold text-white">Informasi Studio</h2>
              <ul className="space-y-4 text-sm text-slate-300">
                <li className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-electric-400" />
                  <div>
                    <p className="text-xs text-slate-400">Email Resmi</p>
                    <p className="font-semibold text-white">
                      {general?.email || 'hello@alfizarstudio.com'}
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-electric-400" />
                  <div>
                    <p className="text-xs text-slate-400">Telepon / WhatsApp</p>
                    <p className="font-semibold text-white">
                      {general?.phone || '+62 895-6160-74556'}
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-electric-400" />
                  <div>
                    <p className="text-xs text-slate-400">Lokasi</p>
                    <p className="font-semibold text-white">
                      {general?.address || 'Jakarta Selatan, Indonesia'}
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-electric-400" />
                  <div>
                    <p className="text-xs text-slate-400">Jam Operasional</p>
                    <p className="font-semibold text-white">
                      {general?.working_hours || 'Senin - Jumat, 09.00 - 18.00 WIB'}
                    </p>
                  </div>
                </li>
              </ul>

              <a
                href={buildWhatsAppUrl(
                  'Halo Alfizar Studio, saya ingin menjadwalkan konsultasi proyek.',
                  general?.whatsapp_number
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-emerald-600"
              >
                <MessageCircle className="h-5 w-5" />
                Chat Langsung via WhatsApp
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="card-surface p-8">
              <h2 className="text-xl font-bold text-navy-900">Kirim Pesan Konsultasi</h2>
              <p className="mt-1 text-sm text-slate-500">
                Isi formulir ini untuk langsung terhubung dengan tim kami via WhatsApp dengan ringkasan
                proyek terformat rapi.
              </p>

              <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Nama Lengkap"
                    placeholder="Nama Anda"
                    error={errors.full_name?.message}
                    required
                    {...register('full_name')}
                  />
                  <Input
                    label="Email"
                    type="email"
                    placeholder="email@domain.com"
                    error={errors.email?.message}
                    required
                    {...register('email')}
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Nomor WhatsApp"
                    placeholder="0895616074556"
                    error={errors.phone?.message}
                    required
                    {...register('phone')}
                  />
                  <Input
                    label="Perusahaan / Brand"
                    placeholder="Opsional"
                    error={errors.company?.message}
                    {...register('company')}
                  />
                </div>
                <Input
                  label="Subjek Konsultasi"
                  placeholder="Misal: Pembuatan Website Company Profile & Branding"
                  error={errors.subject?.message}
                  required
                  {...register('subject')}
                />
                <Textarea
                  label="Detail Kebutuhan"
                  rows={5}
                  placeholder="Ceritakan tujuan proyek, target waktu, dan kebutuhan utama Anda..."
                  error={errors.message?.message}
                  required
                  {...register('message')}
                />
                <Button
                  type="submit"
                  size="lg"
                  loading={isSubmitting}
                  leftIcon={<Send className="h-4 w-4" />}
                >
                  Kirim via WhatsApp
                </Button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
