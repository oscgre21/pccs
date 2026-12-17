import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { ADMIN_COOKIE, verifySessionToken } from '@/lib/admin/session';
import {
  FREQUENCY_LABELS,
  STATUS_LABELS,
  buildWhere,
  currencyFor,
  parseFilters,
} from '@/lib/admin/payments-query';

export const dynamic = 'force-dynamic';

function csvCell(value: unknown): string {
  let s = value == null ? '' : String(value);
  // Prevent CSV formula injection in spreadsheet apps
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET(request: NextRequest) {
  // Defense in depth: middleware already protects /admin/*
  if (!(await verifySessionToken(request.cookies.get(ADMIN_COOKIE)?.value))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const params = Object.fromEntries(request.nextUrl.searchParams.entries());
  const where = buildWhere(parseFilters(params));

  const rows = await prisma.donation.findMany({
    where,
    include: { donationType: true },
    orderBy: { createdAt: 'desc' },
    take: 50000,
  });

  const header = [
    'Fecha', 'Nombre', 'Email', 'Teléfono', 'Concepto', 'Moneda', 'Monto', 'Pasarela',
    'Frecuencia', 'Estado', 'Orden', 'Autorización', 'Comentario', 'Aprobado',
  ];
  const lines = rows.map((d) =>
    [
      d.createdAt.toISOString(),
      d.donorName,
      d.donorEmail,
      d.donorPhone,
      d.donationType.name,
      currencyFor(d.paymentProvider),
      Number(d.amount).toFixed(2),
      d.paymentProvider,
      FREQUENCY_LABELS[d.frequency] ?? d.frequency,
      STATUS_LABELS[d.status],
      d.orderNumber,
      d.authorizationCode,
      d.comment,
      d.approvedAt?.toISOString(),
    ].map(csvCell).join(',')
  );

  const csv = '\uFEFF' + [header.map(csvCell).join(','), ...lines].join('\r\n');
  const date = new Date().toISOString().slice(0, 10);

  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="pagos-pccs-${date}.csv"`,
      'Cache-Control': 'no-store',
    },
  });
}
