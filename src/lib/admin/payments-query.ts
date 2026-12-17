import { PaymentProvider, PaymentStatus, Prisma } from '@prisma/client';

export const PAGE_SIZE = 25;

export const STUDENT_TYPE_NAMES = [
  'Student Inscription',
  'Student Re-Inscription',
  'Student Monthly Tuition',
];

export const STATUS_LABELS: Record<PaymentStatus, string> = {
  PENDING: 'Pendiente',
  APPROVED: 'Aprobado',
  DECLINED: 'Rechazado',
  CANCELLED: 'Cancelado',
  FAILED: 'Fallido',
};

export const FREQUENCY_LABELS: Record<string, string> = {
  ONE_TIME: 'Única',
  WEEKLY: 'Semanal',
  EVERY_TWO_WEEKS: 'Quincenal',
  MONTHLY: 'Mensual',
};

export interface PaymentFilters {
  q?: string;
  status?: string;
  provider?: string;
  category?: string; // 'donaciones' | 'estudiantes'
  from?: string; // yyyy-mm-dd
  to?: string; // yyyy-mm-dd
  page?: string;
}

type RawParams = Record<string, string | string[] | undefined>;

export function parseFilters(params: RawParams): PaymentFilters {
  const pick = (k: string) => {
    const v = params[k];
    return (Array.isArray(v) ? v[0] : v) || undefined;
  };
  return {
    q: pick('q'),
    status: pick('status'),
    provider: pick('provider'),
    category: pick('category'),
    from: pick('from'),
    to: pick('to'),
    page: pick('page'),
  };
}

function parseDate(value: string | undefined, endOfDay: boolean): Date | undefined {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  // Dates are interpreted in Dominican Republic time (UTC-4, no DST)
  return new Date(`${value}T${endOfDay ? '23:59:59.999' : '00:00:00.000'}-04:00`);
}

export function buildWhere(f: PaymentFilters): Prisma.DonationWhereInput {
  const and: Prisma.DonationWhereInput[] = [];

  if (f.status && f.status in PaymentStatus) {
    and.push({ status: f.status as PaymentStatus });
  }
  if (f.provider && f.provider in PaymentProvider) {
    and.push({ paymentProvider: f.provider as PaymentProvider });
  }
  if (f.category === 'estudiantes') {
    and.push({ donationType: { name: { in: STUDENT_TYPE_NAMES } } });
  } else if (f.category === 'donaciones') {
    and.push({ donationType: { name: { notIn: STUDENT_TYPE_NAMES } } });
  }

  const from = parseDate(f.from, false);
  const to = parseDate(f.to, true);
  if (from || to) {
    and.push({ createdAt: { ...(from && { gte: from }), ...(to && { lte: to }) } });
  }

  const q = f.q?.trim();
  if (q) {
    and.push({
      OR: [
        { donorName: { contains: q, mode: 'insensitive' } },
        { donorEmail: { contains: q, mode: 'insensitive' } },
        { orderNumber: { contains: q, mode: 'insensitive' } },
        { comment: { contains: q, mode: 'insensitive' } },
        { authorizationCode: { contains: q, mode: 'insensitive' } },
      ],
    });
  }

  return and.length ? { AND: and } : {};
}

export function formatMoney(value: Prisma.Decimal | number | string): string {
  return Number(value).toLocaleString('es-DO', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function formatDate(value: Date | null | undefined): string {
  if (!value) return '—';
  return value.toLocaleString('es-DO', {
    timeZone: 'America/Santo_Domingo',
    dateStyle: 'short',
    timeStyle: 'short',
  });
}

export function currencyFor(provider: PaymentProvider): string {
  return provider === 'STRIPE' ? 'USD' : 'DOP';
}
