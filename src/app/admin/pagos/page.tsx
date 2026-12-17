import Link from 'next/link';
import { PaymentStatus } from '@prisma/client';
import { prisma } from '@/lib/db/prisma';
import { logoutAction } from '../actions';
import {
  FREQUENCY_LABELS,
  PAGE_SIZE,
  STATUS_LABELS,
  STUDENT_TYPE_NAMES,
  buildWhere,
  currencyFor,
  formatDate,
  formatMoney,
  parseFilters,
} from '@/lib/admin/payments-query';

const STATUS_STYLES: Record<PaymentStatus, string> = {
  APPROVED: 'bg-green-100 text-green-800',
  PENDING: 'bg-yellow-100 text-yellow-800',
  DECLINED: 'bg-red-100 text-red-800',
  CANCELLED: 'bg-gray-200 text-gray-700',
  FAILED: 'bg-red-100 text-red-800',
};

export default async function AdminPaymentsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filters = parseFilters(await searchParams);
  const where = buildWhere(filters);
  const page = Math.max(1, Number(filters.page) || 1);

  const [rows, total, byStatus, approvedByProvider] = await Promise.all([
    prisma.donation.findMany({
      where,
      include: { donationType: true },
      orderBy: { createdAt: 'desc' },
      take: PAGE_SIZE,
      skip: (page - 1) * PAGE_SIZE,
    }),
    prisma.donation.count({ where }),
    prisma.donation.groupBy({ by: ['status'], where, _count: { _all: true } }),
    prisma.donation.groupBy({
      by: ['paymentProvider'],
      where: { AND: [where, { status: PaymentStatus.APPROVED }] },
      _sum: { amount: true },
    }),
  ]);

  const countFor = (s: PaymentStatus) => byStatus.find((b) => b.status === s)?._count._all ?? 0;
  const sumFor = (p: 'AZUL' | 'STRIPE') =>
    approvedByProvider.find((b) => b.paymentProvider === p)?._sum.amount ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const qs = (overrides: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const merged = { ...filters, ...overrides };
    Object.entries(merged).forEach(([k, v]) => v && p.set(k, v));
    const s = p.toString();
    return s ? `?${s}` : '';
  };

  const inputCls = 'rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 bg-white';

  return (
    <main className="mx-auto max-w-7xl px-4 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-pccs-primary">Pagos recibidos por la web</h1>
        <div className="flex gap-3">
          <a
            href={`/admin/pagos/export${qs({ page: undefined })}`}
            className="rounded-lg border border-pccs-primary px-4 py-2 text-sm font-semibold text-pccs-primary hover:bg-pccs-primary hover:text-white"
          >
            Exportar CSV
          </a>
          <form action={logoutAction}>
            <button className="rounded-lg bg-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-300">
              Salir
            </button>
          </form>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Kpi label="Aprobado AZUL (DOP)" value={`RD$ ${formatMoney(sumFor('AZUL'))}`} />
        <Kpi label="Aprobado Stripe (USD)" value={`US$ ${formatMoney(sumFor('STRIPE'))}`} />
        <Kpi label="Aprobados" value={String(countFor('APPROVED'))} />
        <Kpi label="Pendientes" value={String(countFor('PENDING'))} />
        <Kpi
          label="Rechazados / fallidos / cancelados"
          value={String(countFor('DECLINED') + countFor('FAILED') + countFor('CANCELLED'))}
        />
      </div>

      {/* Filters */}
      <form method="get" className="flex flex-wrap items-end gap-3 rounded-xl bg-white p-4 shadow">
        <label className="flex flex-col text-xs text-gray-600">
          Buscar
          <input name="q" defaultValue={filters.q} placeholder="Nombre, email, orden…" className={inputCls} />
        </label>
        <label className="flex flex-col text-xs text-gray-600">
          Estado
          <select name="status" defaultValue={filters.status ?? ''} className={inputCls}>
            <option value="">Todos</option>
            {Object.entries(STATUS_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col text-xs text-gray-600">
          Pasarela
          <select name="provider" defaultValue={filters.provider ?? ''} className={inputCls}>
            <option value="">Todas</option>
            <option value="AZUL">AZUL</option>
            <option value="STRIPE">Stripe</option>
          </select>
        </label>
        <label className="flex flex-col text-xs text-gray-600">
          Tipo
          <select name="category" defaultValue={filters.category ?? ''} className={inputCls}>
            <option value="">Todos</option>
            <option value="donaciones">Donaciones</option>
            <option value="estudiantes">Pagos estudiantiles</option>
          </select>
        </label>
        <label className="flex flex-col text-xs text-gray-600">
          Desde
          <input type="date" name="from" defaultValue={filters.from} className={inputCls} />
        </label>
        <label className="flex flex-col text-xs text-gray-600">
          Hasta
          <input type="date" name="to" defaultValue={filters.to} className={inputCls} />
        </label>
        <button className="rounded-lg bg-pccs-primary px-5 py-2 text-sm font-semibold text-white">Filtrar</button>
        <Link href="/admin/pagos" className="px-2 py-2 text-sm text-gray-500 underline">Limpiar</Link>
      </form>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl bg-white shadow">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-100 text-left text-xs uppercase text-gray-600">
            <tr>
              <th className="px-4 py-3">Fecha</th>
              <th className="px-4 py-3">Nombre</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Concepto</th>
              <th className="px-4 py-3 text-right">Monto</th>
              <th className="px-4 py-3">Pasarela</th>
              <th className="px-4 py-3">Frecuencia</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3">Orden</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-gray-800">
            {rows.length === 0 && (
              <tr>
                <td colSpan={9} className="px-4 py-10 text-center text-gray-500">
                  No hay pagos con estos filtros.
                </td>
              </tr>
            )}
            {rows.map((d) => (
              <tr key={d.id} className="hover:bg-gray-50">
                <td className="whitespace-nowrap px-4 py-3">{formatDate(d.createdAt)}</td>
                <td className="px-4 py-3">
                  <Link href={`/admin/pagos/${d.id}`} className="font-semibold text-pccs-primary hover:underline">
                    {d.donorName}
                  </Link>
                </td>
                <td className="px-4 py-3">{d.donorEmail}</td>
                <td className="px-4 py-3">
                  {d.donationType.name}
                  {STUDENT_TYPE_NAMES.includes(d.donationType.name) && (
                    <span className="ml-2 rounded bg-blue-100 px-1.5 py-0.5 text-xs text-blue-800">Estudiante</span>
                  )}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right font-mono">
                  {currencyFor(d.paymentProvider)} {formatMoney(d.amount)}
                </td>
                <td className="px-4 py-3">{d.paymentProvider}</td>
                <td className="px-4 py-3">{FREQUENCY_LABELS[d.frequency] ?? d.frequency}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-1 text-xs font-semibold ${STATUS_STYLES[d.status]}`}>
                    {STATUS_LABELS[d.status]}
                  </span>
                </td>
                <td className="px-4 py-3 font-mono text-xs">{d.orderNumber}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between text-sm text-gray-600">
        <span>
          {total} pago{total === 1 ? '' : 's'} · página {page} de {totalPages}
        </span>
        <div className="flex gap-2">
          {page > 1 && (
            <Link href={`/admin/pagos${qs({ page: String(page - 1) })}`} className="rounded border bg-white px-3 py-1">
              ← Anterior
            </Link>
          )}
          {page < totalPages && (
            <Link href={`/admin/pagos${qs({ page: String(page + 1) })}`} className="rounded border bg-white px-3 py-1">
              Siguiente →
            </Link>
          )}
        </div>
      </div>
    </main>
  );
}

function Kpi({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-white p-4 shadow">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="mt-1 text-xl font-bold text-gray-900">{value}</p>
    </div>
  );
}
