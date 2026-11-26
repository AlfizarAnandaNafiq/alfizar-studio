import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Lock, ShieldCheck, Tag, ArrowRight } from 'lucide-react';
import { bookingSchema, type BookingFormValues } from '@/schemas';
import { useAuth } from '@/features/auth/AuthContext';
import { usePublicServices } from '@/features/public/hooks/usePublicData';
import { createBookingOrder, validatePromotionCode } from '../services/bookingService';
import type { PromoValidationResult } from '@/types/database';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { FileUpload } from '@/components/ui/FileUpload';
import { useToast } from '@/components/ui/ToastProvider';
import { formatCurrency, getErrorMessage, parseMultilineList } from '@/lib/utils';

export function BookingPage() {
  const [searchParams] = useSearchParams();
  const initialServiceId = searchParams.get('service') || '';
  const initialPackageId = searchParams.get('package') || '';

  const { user, loading: authLoading } = useAuth();
  const { data: services = [], isLoading: loadingServices } = usePublicServices();
  const navigate = useNavigate();
  const toast = useToast();

  const [briefFiles, setBriefFiles] = useState<File[]>([]);
  const [promoResult, setPromoResult] = useState<PromoValidationResult | null>(null);
  const [checkingPromo, setCheckingPromo] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      service_id: initialServiceId,
      package_id: initialPackageId,
      project_title: '',
      brand_name: '',
      project_brief: '',
      reference_links_text: '',
      target_deadline: '',
      promotion_code: '',
      customer_notes: '',
    },
  });

  const selectedServiceId = watch('service_id');
  const selectedPackageId = watch('package_id');
  const promoCode = watch('promotion_code');

  const selectedService = useMemo(
    () => services.find((s) => s.id === selectedServiceId) || null,
    [services, selectedServiceId]
  );

  const availablePackages = useMemo(
    () => selectedService?.packages ?? [],
    [selectedService]
  );

  const selectedPackage = useMemo(
    () => availablePackages.find((p) => p.id === selectedPackageId) || null,
    [availablePackages, selectedPackageId]
  );

  useEffect(() => {
    if (selectedService && selectedPackageId) {
      const exists = (selectedService.packages ?? []).some((p) => p.id === selectedPackageId);
      if (!exists) setValue('package_id', '');
    }
  }, [selectedService, selectedPackageId, setValue]);

  const basePrice = selectedPackage?.price ?? selectedService?.starting_price ?? 0;
  const discountAmount = promoResult?.valid ? promoResult.discount_amount ?? 0 : 0;
  const estimatedFinal = Math.max(basePrice - discountAmount, 0);

  const handleApplyPromo = async () => {
    if (!promoCode?.trim()) {
      toast.info('Masukkan kode promo terlebih dahulu');
      return;
    }
    if (basePrice <= 0) {
      toast.info('Pilih layanan terlebih dahulu sebelum menggunakan kode promo');
      return;
    }
    setCheckingPromo(true);
    try {
      const res = await validatePromotionCode(promoCode.trim(), basePrice);
      setPromoResult(res);
      if (res.valid) {
        toast.success('Kode promo valid', `Potongan ${formatCurrency(res.discount_amount)}`);
      } else {
        toast.error('Kode promo tidak valid', res.message || 'Periksa kembali kode Anda.');
      }
    } catch (err) {
      toast.error('Gagal memvalidasi promo', getErrorMessage(err));
    } finally {
      setCheckingPromo(false);
    }
  };

  const onSubmit = async (values: BookingFormValues) => {
    if (!user) {
      navigate('/login', { state: { from: `/booking?service=${values.service_id}&package=${values.package_id || ''}` } });
      return;
    }
    try {
      const order = await createBookingOrder({
        userId: user.id,
        service_id: values.service_id,
        package_id: values.package_id || null,
        project_title: values.project_title,
        project_brief: values.project_brief,
        brand_name: values.brand_name || null,
        reference_links: parseMultilineList(values.reference_links_text || ''),
        target_deadline: values.target_deadline || null,
        promotion_code: promoResult?.valid ? values.promotion_code?.trim() : null,
        customer_notes: values.customer_notes || null,
        files: briefFiles,
      });

      toast.success('Booking berhasil dibuat!', `Nomor Pesanan: ${order.order_number}`);
      navigate(`/booking/success/${order.id}`, { state: { order } });
    } catch (err) {
      toast.error('Booking gagal diproses', getErrorMessage(err));
    }
  };

  return (
    <div className="py-12">
      <div className="container-page">
        <div className="max-w-3xl">
          <Badge variant="blue">Project Booking</Badge>
          <h1 className="mt-3 text-3xl font-extrabold text-navy-900 sm:text-4xl">
            Formulir Pemesanan Proyek Digital
          </h1>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Lengkapi detail proyek Anda. Sistem akan menerbitkan nomor pesanan unik otomatis berformat{' '}
            <span className="font-mono font-bold text-navy-900">AS-YYYY-XXXXX</span>.
          </p>
        </div>

        {!authLoading && !user && (
          <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-electric-200 bg-electric-50 p-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <Lock className="mt-0.5 h-5 w-5 shrink-0 text-electric-600" />
              <div>
                <p className="text-sm font-bold text-navy-900">
                  Masuk atau Daftar untuk Mengirim Booking
                </p>
                <p className="text-xs text-slate-600">
                  Akun pelanggan dibutuhkan agar pesanan, file brief privat, dan status tracking tersimpan
                  aman hanya untuk Anda.
                </p>
              </div>
            </div>
            <div className="flex shrink-0 gap-2">
              <Link to="/login" state={{ from: `/booking${window.location.search}` }}>
                <Button size="sm" variant="secondary">
                  Masuk
                </Button>
              </Link>
              <Link to="/register">
                <Button size="sm">Daftar Akun</Button>
              </Link>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Form Fields */}
          <div className="space-y-6 lg:col-span-8">
            <div className="card-surface p-6 space-y-5">
              <h2 className="text-lg font-bold text-navy-900">1. Layanan & Paket</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <Select
                  label="Pilih Layanan"
                  required
                  placeholder={loadingServices ? 'Memuat layanan...' : '-- Pilih Layanan --'}
                  options={services.map((s) => ({
                    value: s.id,
                    label: `${s.title} (${formatCurrency(s.starting_price)})`,
                  }))}
                  error={errors.service_id?.message}
                  {...register('service_id')}
                />
                <Select
                  label="Pilih Paket (Opsional)"
                  placeholder={
                    availablePackages.length > 0
                      ? '-- Custom / Tanpa Paket --'
                      : 'Tidak ada paket khusus'
                  }
                  disabled={availablePackages.length === 0}
                  options={availablePackages.map((p) => ({
                    value: p.id,
                    label: `${p.name} — ${formatCurrency(p.price)} (${p.delivery_days} hari)`,
                  }))}
                  error={errors.package_id?.message}
                  {...register('package_id')}
                />
              </div>
            </div>

            <div className="card-surface p-6 space-y-5">
              <h2 className="text-lg font-bold text-navy-900">2. Detail & Brief Proyek</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Judul Proyek"
                  placeholder="Misal: Redesign Website Corporate PT Nusantara"
                  required
                  error={errors.project_title?.message}
                  {...register('project_title')}
                />
                <Input
                  label="Nama Brand / Perusahaan"
                  placeholder="Misal: Nusantara Tech"
                  error={errors.brand_name?.message}
                  {...register('brand_name')}
                />
              </div>

              <Textarea
                label="Project Brief & Tujuan Bisnis"
                rows={5}
                required
                placeholder="Jelaskan latar belakang bisnis, target audiens, fitur atau desain yang diharapkan, serta KPI utama proyek..."
                error={errors.project_brief?.message}
                {...register('project_brief')}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Target Deadline"
                  type="date"
                  min={new Date().toISOString().split('T')[0]}
                  error={errors.target_deadline?.message}
                  {...register('target_deadline')}
                />
                <Input
                  label="Catatan Tambahan"
                  placeholder="Jam diskusi yang nyaman, preferensi gaya visual, dll."
                  error={errors.customer_notes?.message}
                  {...register('customer_notes')}
                />
              </div>

              <Textarea
                label="Link Referensi (Opsional)"
                rows={3}
                placeholder="Pisahkan dengan baris baru atau koma, misal: https://stripe.com, https://linear.app"
                error={errors.reference_links_text?.message}
                {...register('reference_links_text')}
              />

              <FileUpload
                label="Lampiran Brief / Brand Asset (Private Storage)"
                multiple
                maxSizeMB={25}
                files={briefFiles}
                onChange={setBriefFiles}
                hint="File disimpan di private storage terenkripsi & hanya bisa diakses melalui Signed URL."
              />
            </div>
          </div>

          {/* Sticky Summary */}
          <div className="lg:col-span-4">
            <div className="card-surface sticky top-24 p-6 space-y-5">
              <h2 className="text-lg font-bold text-navy-900">Ringkasan Pemesanan</h2>

              <div className="space-y-3 border-y border-slate-100 py-4 text-sm">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Layanan</span>
                  <span className="text-right font-semibold text-navy-900">
                    {selectedService?.title || '-'}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Paket</span>
                  <span className="text-right font-semibold text-navy-900">
                    {selectedPackage?.name || 'Custom Scope'}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Estimasi Harga Dasar</span>
                  <span className="font-semibold text-navy-900">{formatCurrency(basePrice)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between gap-2 text-emerald-600">
                    <span>Diskon Promo ({promoResult?.code})</span>
                    <span className="font-semibold">- {formatCurrency(discountAmount)}</span>
                  </div>
                )}
              </div>

              {/* Promo Code */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Kode Promo
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="CONTOH: ALFIZAR10"
                    className="input-base py-2 uppercase"
                    {...register('promotion_code')}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    loading={checkingPromo}
                    onClick={handleApplyPromo}
                    leftIcon={<Tag className="h-3.5 w-3.5" />}
                  >
                    Cek
                  </Button>
                </div>
                {promoResult && (
                  <p
                    className={`text-xs font-medium ${
                      promoResult.valid ? 'text-emerald-600' : 'text-red-600'
                    }`}
                  >
                    {promoResult.valid
                      ? `Promo "${promoResult.title}" diterapkan!`
                      : promoResult.message}
                  </p>
                )}
              </div>

              <div className="rounded-xl bg-navy-900 p-4 text-white">
                <p className="text-xs text-slate-300">Total Estimasi Awal</p>
                <p className="mt-1 text-2xl font-extrabold text-white">
                  {formatCurrency(estimatedFinal)}
                </p>
                <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">
                  Harga final dikunci oleh sistem & diverifikasi oleh tim Alfizar Studio pada tahap
                  Quoted.
                </p>
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full"
                loading={isSubmitting}
                disabled={!user}
                rightIcon={<ArrowRight className="h-4 w-4" />}
              >
                {user ? 'Kirim Booking Proyek' : 'Masuk Terlebih Dahulu'}
              </Button>

              <div className="flex items-start gap-2 text-xs text-slate-500">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-electric-600" />
                <span>
                  Perhitungan harga & nomor pesanan diproses secara atomik dan aman melalui RPC database
                  server.
                </span>
              </div>

              {briefFiles.length > 0 && (
                <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  {briefFiles.length} file brief siap diunggah ke private storage.
                </div>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
