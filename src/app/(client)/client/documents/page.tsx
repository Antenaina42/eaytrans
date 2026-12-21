import { redirect } from "next/navigation";
import { FileDown, FileText, Receipt, ShieldCheck } from "lucide-react";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { formatCurrency, formatDate } from "@/lib/utils";
import { InvoiceStatusBadge } from "@/components/shared/status-badge";

export const dynamic = "force-dynamic";

export default async function ClientDocumentsPage() {
  const user = await getCurrentUser();
  if (!user || !user.clientProfileId) {
    redirect("/connexion");
  }

  const [parcels, invoices, quotes] = await Promise.all([
    prisma.parcel.findMany({
      where: { clientProfileId: user.clientProfileId },
      orderBy: { createdAt: "desc" },
      include: { warehouseReception: true },
    }),
    prisma.invoice.findMany({
      where: { clientProfileId: user.clientProfileId },
      orderBy: { createdAt: "desc" },
      include: { payments: true },
    }),
    prisma.quote.findMany({
      where: { clientProfileId: user.clientProfileId },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0F2B5B]">Mes documents</h1>
        <p className="text-sm text-slate-600">
          Téléchargez vos reçus de dépôt, bons de réception en entrepôt, factures et devis officiels.
        </p>
      </div>

      {/* Factures & Devis */}
      <div className="surface-card rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#0F2B5B] flex items-center gap-2">
          <Receipt className="size-5 text-[#F97316]" />
          Factures &amp; Règlements
        </h2>
        {invoices.length === 0 ? (
          <p className="text-sm text-slate-500 py-3">Aucune facture émise.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b text-xs uppercase tracking-wider text-slate-400 text-left">
                <tr>
                  <th className="py-2.5 pr-4">Numéro</th>
                  <th className="py-2.5 pr-4">Date</th>
                  <th className="py-2.5 pr-4">Montant total</th>
                  <th className="py-2.5 pr-4">Statut</th>
                  <th className="py-2.5 text-right">Télécharger</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-4 font-mono text-xs font-bold text-[#0F2B5B]">
                      {inv.invoiceNumber}
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-600">
                      {formatDate(inv.createdAt)}
                    </td>
                    <td className="py-3 pr-4 font-bold text-slate-900">
                      {formatCurrency(inv.total, inv.currency)}
                    </td>
                    <td className="py-3 pr-4">
                      <InvoiceStatusBadge status={inv.status} />
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <a
                          href={`/api/documents/invoice/${inv.id}?download=1`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-[#0F2B5B] hover:bg-slate-100"
                        >
                          <FileDown className="size-3.5 text-sky-600" /> Facture PDF
                        </a>
                        {inv.payments.length > 0 && (
                          <a
                            href={`/api/documents/payment-receipt/${inv.id}?download=1`}
                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800 hover:bg-emerald-100"
                          >
                            <FileDown className="size-3.5" /> Reçu paiement
                          </a>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Devis */}
      {quotes.length > 0 && (
        <div className="surface-card rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#0F2B5B] flex items-center gap-2">
            <FileText className="size-5 text-sky-600" />
            Devis d&apos;expédition
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b text-xs uppercase tracking-wider text-slate-400 text-left">
                <tr>
                  <th className="py-2.5 pr-4">Numéro</th>
                  <th className="py-2.5 pr-4">Date</th>
                  <th className="py-2.5 pr-4">Montant</th>
                  <th className="py-2.5 pr-4">Validité</th>
                  <th className="py-2.5 text-right">Télécharger</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {quotes.map((q) => (
                  <tr key={q.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-4 font-mono text-xs font-bold text-[#0F2B5B]">
                      {q.quoteNumber}
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-600">
                      {formatDate(q.createdAt)}
                    </td>
                    <td className="py-3 pr-4 font-bold text-slate-900">
                      {formatCurrency(q.total, q.currency)}
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-600">
                      {q.validUntil ? `Jusqu'au ${formatDate(q.validUntil)}` : "30 jours"}
                    </td>
                    <td className="py-3 text-right">
                      <a
                        href={`/api/documents/quote/${q.id}?download=1`}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-[#0F2B5B] hover:bg-slate-100"
                      >
                        <FileDown className="size-3.5 text-sky-600" /> Devis PDF
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Reçus et attestations colis */}
      <div className="surface-card rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#0F2B5B] flex items-center gap-2">
          <ShieldCheck className="size-5 text-teal-600" />
          Reçus et attestations logistiques par colis
        </h2>
        {parcels.length === 0 ? (
          <p className="text-sm text-slate-500 py-3">Aucun colis déclaré.</p>
        ) : (
          <div className="divide-y">
            {parcels.map((p) => (
              <div
                key={p.id}
                className="py-3.5 flex flex-wrap items-center justify-between gap-3 hover:bg-slate-50/70 px-2 rounded-lg"
              >
                <div>
                  <div className="font-mono text-xs font-bold text-[#0F2B5B]">
                    {p.reference}
                  </div>
                  <div className="text-sm font-medium text-slate-900">{p.name}</div>
                  <div className="text-xs text-slate-400">
                    Déclaré le {formatDate(p.createdAt)}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={`/api/documents/declaration-receipt/${p.id}?download=1`}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                  >
                    <FileDown className="size-3.5 text-sky-600" /> Reçu de dépôt
                  </a>
                  {p.warehouseReception && (
                    <a
                      href={`/api/documents/reception-slip/${p.id}?download=1`}
                      className="inline-flex items-center gap-1 rounded-lg border border-teal-200 bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-800 hover:bg-teal-100"
                    >
                      <FileDown className="size-3.5" /> Attestation prise en charge (Signée)
                    </a>
                  )}
                  <a
                    href={`/api/documents/parcel-sheet/${p.id}?download=1`}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                  >
                    <FileDown className="size-3.5" /> Fiche signalétique
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
