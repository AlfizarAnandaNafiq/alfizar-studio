import { describe, expect, it } from 'vitest';
import {
  bookingSchema,
  loginSchema,
  promotionSchema,
  registerSchema,
  serviceSchema,
} from '@/schemas';
import { buildWhatsAppUrl, formatCurrency, parseMultilineList, slugify } from '@/lib/utils';
import { ORDER_STATUSES } from '@/types/database';

describe('Alfizar Studio Schemas & Utilities', () => {
  it('validates login and register schemas properly', () => {
    expect(loginSchema.safeParse({ email: 'client@alfizar.com', password: 'password123' }).success).toBe(true);
    expect(loginSchema.safeParse({ email: 'invalid-email', password: '123' }).success).toBe(false);

    const regMismatch = registerSchema.safeParse({
      full_name: 'Alfizar User',
      email: 'user@alfizar.com',
      phone: '08123456789',
      password: 'password123',
      confirm_password: 'differentpassword',
    });
    expect(regMismatch.success).toBe(false);
  });

  it('validates booking form schema', () => {
    const valid = bookingSchema.safeParse({
      service_id: '550e8400-e29b-41d4-a716-446655440000',
      project_title: 'Redesign Corporate Website',
      project_brief: 'Kami membutuhkan website corporate modern dengan fokus performa dan konversi.',
    });
    expect(valid.success).toBe(true);

    const tooShortBrief = bookingSchema.safeParse({
      service_id: '550e8400-e29b-41d4-a716-446655440000',
      project_title: 'Web',
      project_brief: 'Singkat',
    });
    expect(tooShortBrief.success).toBe(false);
  });

  it('validates service and promotion schemas', () => {
    expect(
      serviceSchema.safeParse({
        category_id: '550e8400-e29b-41d4-a716-446655440000',
        title: 'Web Development Enterprise',
        slug: 'web-development-enterprise',
        short_description: 'Website cepat dan skalabel untuk bisnis modern.',
        description: 'Layanan pengembangan website end-to-end dengan standar arsitektur modern.',
        starting_price: 5000000,
        estimated_days: 14,
      }).success
    ).toBe(true);

    expect(
      promotionSchema.safeParse({
        code: 'ALFIZAR15',
        title: 'Diskon Grand Launching',
        discount_type: 'percentage',
        discount_value: 15,
        min_order_amount: 1000000,
      }).success
    ).toBe(true);
  });

  it('contains all 9 required order workflow statuses', () => {
    expect(ORDER_STATUSES).toEqual([
      'Pending',
      'Reviewed',
      'Quoted',
      'Awaiting Payment',
      'Paid',
      'In Progress',
      'Revision',
      'Completed',
      'Cancelled',
    ]);
  });

  it('formats currency, slugs, lists, and WhatsApp URLs cleanly', () => {
    expect(slugify('Web & App Development!')).toBe('web-app-development');
    expect(parseMultilineList('React\nTypeScript, Tailwind CSS')).toEqual([
      'React',
      'TypeScript',
      'Tailwind CSS',
    ]);
    expect(formatCurrency(2500000)).toContain('2.500.000');
    expect(buildWhatsAppUrl('Halo Studio', '+62 895-6160-74556')).toBe(
      'https://wa.me/62895616074556?text=Halo%20Studio'
    );
  });
});
