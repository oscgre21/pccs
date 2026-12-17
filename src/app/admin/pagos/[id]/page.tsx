import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getDonationById } from '@/lib/db/donation.service';
import {
  FREQUENCY_LABELS,
  STATUS_LABELS,
  currencyFor,
  formatDate,
  formatMoney,
} from '@/lib/admin/payments-query';

export default async function AdminPaymentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const d = await getDonationById(id);
  if (!d) notFound();

  const fields: [string, string | null | undefined][] = [
    ['Estado', STATUS_LABELS[d.status]],
    ['Monto', `${currencyFor(d.paymentProvider)} ${formatMoney(d.amount)}`],
    ['Concepto', d.donationType.name],
    ['Pasarela', d.paymentProvider],
    ['Frecuencia', FREQUENCY_LABELS[d.frequency] ?? d.frequency],
    ['Nombre', d.donorName],
    ['Email', d.donorEmail],
    ['Teléfono', d.donorPhone],
    ['Comentario', d.comment],
    ['Número de orden', d.orderNumber],
    ['Código de autorización', d.authorizationCode],
    ['AZUL Order ID', d.azulOrderId],
    ['RRN', d.rrn],
    ['ISO code', d.isoCode],
    ['Código de respuesta', d.responseCode],
    ['Mensaje de respuesta', d.responseMessage],
    ['Error', d.errorDescription],
    ['Stripe Payment Intent', d.stripePaymentIntentId],
    ['Stripe Subscription', d.stripeSubscriptionId],
    ['Próximo cobro', d.nextPaymentDate ? formatDate(d.nextPaymentDate) : null],
    ['Creado', formatDate(d.createdAt)],
    ['Aprobado', d.approvedAt ? formatDate(d.approvedAt) : null],
    ['Rechazado', d.declinedAt ? formatDate(d.declinedAt) : null],
    ['Cancelado', d.cancelledAt ? formatDate(d.cancelledAt) : null],
  ];

  return (
    <main className="mx-auto max-w-4xl px-4 space-y-6">
      <Link href="/admin/pagos" className="text-sm text-pccs-primary underline">
        ← Volver a pagos
      </Link>
      <h1 className="text-2xl font-bold text-pccs-primary">Pago {d.orderNumber}</h1>

      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 rounded-xl bg-white p-6 shadow text-sm">
        {fields
          .filter(([, v]) => v)
          .map(([k, v]) => (
            <div key={k} className="border-b border-gray-100 pb-2">
              <dt className="text-xs text-gray-500">{k}</dt>
              <dd className="break-words text-gray-900">{v}</dd>
            </div>
          ))}
        {d.validationErrors.length > 0 && (
          <div className="sm:col-span-2">
            <dt className="text-xs text-gray-500">Errores de validación</dt>
            <dd className="text-red-700">{d.validationErrors.join(' · ')}</dd>
          </div>
        )}
      </dl>

      <section className="rounded-xl bg-white p-6 shadow">
        <h2 className="mb-3 font-semibold text-gray-900">Historial de estados</h2>
        <ul className="space-y-2 text-sm text-gray-800">
          {d.statusHistory.map((h) => (
            <li key={h.id} className="flex flex-wrap gap-2">
              <span className="text-gray-500">{formatDate(h.createdAt)}</span>
              <span>
                {h.previousStatus ? `${STATUS_LABELS[h.previousStatus]} → ` : ''}
                <strong>{STATUS_LABELS[h.newStatus]}</strong>
              </span>
              {h.reason && <span className="text-gray-500">({h.reason})</span>}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
