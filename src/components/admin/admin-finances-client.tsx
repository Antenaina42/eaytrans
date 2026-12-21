"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CreditCard,
  FileText,
  Plus,
  Search,
  DollarSign,
  TrendingUp,
  Receipt,
  FileCheck,
  CheckCircle2,
  AlertTriangle,
  Download,
  Coins,
  ArrowRight,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/utils";

interface FinancesClientProps {
  initialData: {
    tariffs: any[];
    invoices: any[];
    quotes: any[];
    payments: any[];
    exchangeRates: any[];
    clients: any[];
    parcels: any[];
  };
}

export function AdminFinancesClient({ initialData }: FinancesClientProps) {
  const [activeTab, setActiveTab] = useState<"invoices" | "quotes" | "payments" | "tariffs">("invoices");
  const [invoices, setInvoices] = useState(initialData.invoices);
  const [quotes, setQuotes] = useState(initialData.quotes);
  const [payments, setPayments] = useState(initialData.payments);
  const [tariffs, setTariffs] = useState(initialData.tariffs);
  const [exchangeRates, setExchangeRates] = useState(initialData.exchangeRates);

  const [search, setSearch] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Invoice creation modal
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const [clientProfileId, setClientProfileId] = useState(initialData.clients[0]?.id || "");
  const [itemDesc, setItemDesc] = useState("Transport maritime colis standard");
  const [itemQty, setItemQty] = useState("1");
  const [itemPrice, setItemPrice] = useState("120");
  const [taxRate, setTaxRate] = useState("20");

  // Payment record modal
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<any | null>(null);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("VIREMENT");
  const [paymentRef, setPaymentRef] = useState("");

  // Calculate totals
  const totalBilled = invoices.reduce((sum, inv) => sum + (parseFloat(inv.total) || 0), 0);
  const totalCollected = payments.reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0);
  const pendingCollection = Math.max(0, totalBilled - totalCollected);
  const currentRate = exchangeRates[0]?.rate || 4950;

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientProfileId) return;
    setSubmitting(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/finances/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientProfileId,
          currency: "EUR",
          taxRate: parseFloat(taxRate) || 0,
          discount: 0,
          items: [
            {
              description: itemDesc,
              quantity: parseFloat(itemQty) || 1,
              unitPrice: parseFloat(itemPrice) || 0,
            },
          ],
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Erreur lors de la génération");
      }

      setInvoices((prev) => [data, ...prev]);
      setInvoiceModalOpen(false);
      setSuccessMsg("Facture émise avec succès !");
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err: any) {
      setErrorMsg(err.message || "Erreur");
    } finally {
      setSubmitting(false);
    }
  };

  const openPaymentModal = (invoice: any) => {
    setSelectedInvoice(invoice);
    const paidSoFar = (invoice.payments || []).reduce(
      (sum: number, p: any) => sum + (parseFloat(p.amount) || 0),
      0
    );
    const remaining = Math.max(0, (parseFloat(invoice.total) || 0) - paidSoFar);
    setPaymentAmount(remaining.toFixed(2));
    setPaymentMethod("VIREMENT");
    setPaymentRef("");
    setErrorMsg("");
    setPaymentModalOpen(true);
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoice) return;
    setSubmitting(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/finances/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invoiceId: selectedInvoice.id,
          amount: parseFloat(paymentAmount),
          currency: selectedInvoice.currency || "EUR",
          method: paymentMethod,
          reference: paymentRef || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Erreur lors de l'enregistrement");
      }

      setPayments((prev) => [data.payment, ...prev]);
      setInvoices((prev) =>
        prev.map((inv) =>
          inv.id === selectedInvoice.id
            ? {
                ...inv,
                status: data.invoiceStatus,
                payments: [...(inv.payments || []), data.payment],
              }
            : inv
        )
      );
      setPaymentModalOpen(false);
      setSuccessMsg("Encaissement enregistré !");
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err: any) {
      setErrorMsg(err.message || "Erreur");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Gestion Financière & Tarification
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Facturation automatisée au m³ ou poids réel, devis, encaissements et conversion EUR/MGA.
          </p>
        </div>

        <Button
          onClick={() => setInvoiceModalOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white gap-2 text-sm shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Nouvelle Facture
        </Button>
      </div>

      {/* Notifications */}
      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 text-emerald-700 text-xs border border-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {successMsg}
        </div>
      )}

      {/* Financial KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Total Facturé
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            {formatCurrency(totalBilled, "EUR")}
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Total Encaissé
          </p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">
            {formatCurrency(totalCollected, "EUR")}
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Reste à Recouvrer
          </p>
          <p className="text-2xl font-bold text-amber-600 mt-1">
            {formatCurrency(pendingCollection, "EUR")}
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Taux de Change EUR/MGA
          </p>
          <p className="text-2xl font-bold text-blue-600 mt-1 font-mono">
            {currentRate.toLocaleString("fr-FR")} Ar
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-6">
        <button
          onClick={() => setActiveTab("invoices")}
          className={`pb-3 text-sm font-semibold transition-colors flex items-center gap-2 border-b-2 ${
            activeTab === "invoices"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Receipt className="w-4 h-4" /> Factures ({invoices.length})
        </button>

        <button
          onClick={() => setActiveTab("quotes")}
          className={`pb-3 text-sm font-semibold transition-colors flex items-center gap-2 border-b-2 ${
            activeTab === "quotes"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <FileText className="w-4 h-4" /> Devis ({quotes.length})
        </button>

        <button
          onClick={() => setActiveTab("payments")}
          className={`pb-3 text-sm font-semibold transition-colors flex items-center gap-2 border-b-2 ${
            activeTab === "payments"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <CreditCard className="w-4 h-4" /> Règlements ({payments.length})
        </button>

        <button
          onClick={() => setActiveTab("tariffs")}
          className={`pb-3 text-sm font-semibold transition-colors flex items-center gap-2 border-b-2 ${
            activeTab === "tariffs"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Coins className="w-4 h-4" /> Grille Tarifaire ({tariffs.length})
        </button>
      </div>

      {/* TAB 1: INVOICES */}
      {activeTab === "invoices" && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50/80 text-xs font-semibold uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4">N° Facture</th>
                  <th className="py-3.5 px-4">Client</th>
                  <th className="py-3.5 px-4">Date d'émission</th>
                  <th className="py-3.5 px-4">Total TTC</th>
                  <th className="py-3.5 px-4">Statut</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-blue-600">
                      {inv.invoiceNumber}
                    </td>
                    <td className="py-3.5 px-4 text-slate-900 font-medium">
                      {inv.clientProfile?.user?.firstName} {inv.clientProfile?.user?.lastName}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-500">
                      {formatDate(inv.createdAt)}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      {formatCurrency(inv.total, inv.currency || "EUR")}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge
                        variant={
                          inv.status === "PAID"
                            ? "default"
                            : inv.status === "PARTIALLY_PAID"
                            ? "secondary"
                            : "outline"
                        }
                        className={
                          inv.status === "PAID"
                            ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                            : inv.status === "PARTIALLY_PAID"
                            ? "bg-amber-100 text-amber-800 border-amber-200"
                            : "bg-slate-100 text-slate-700"
                        }
                      >
                        {inv.status === "PAID"
                          ? "Payée"
                          : inv.status === "PARTIALLY_PAID"
                          ? "Partiellement payée"
                          : "En attente"}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="ghost"
                          size="sm"
                          render={<a href={`/api/documents/invoice/${inv.id}?download=1`} target="_blank" rel="noreferrer" />}
                          title="Télécharger PDF"
                          className="h-8 w-8 p-0"
                        >
                          <Download className="w-4 h-4 text-slate-600" />
                        </Button>

                        {inv.status !== "PAID" && (
                          <Button
                            size="sm"
                            onClick={() => openPaymentModal(inv)}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs gap-1 h-8"
                          >
                            <CreditCard className="w-3.5 h-3.5" />
                            Régler
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: QUOTES */}
      {activeTab === "quotes" && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50/80 text-xs font-semibold uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4">N° Devis</th>
                  <th className="py-3.5 px-4">Client</th>
                  <th className="py-3.5 px-4">Date création</th>
                  <th className="py-3.5 px-4">Total estimé</th>
                  <th className="py-3.5 px-4">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {quotes.map((q) => (
                  <tr key={q.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      {q.quoteNumber}
                    </td>
                    <td className="py-3.5 px-4 text-slate-900 font-medium">
                      {q.clientProfile?.user?.firstName} {q.clientProfile?.user?.lastName}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-500">
                      {formatDate(q.createdAt)}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      {formatCurrency(q.total, q.currency || "EUR")}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant="outline" className="text-xs">
                        {q.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: PAYMENTS */}
      {activeTab === "payments" && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50/80 text-xs font-semibold uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4">Facture</th>
                  <th className="py-3.5 px-4">Client</th>
                  <th className="py-3.5 px-4">Mode de règlement</th>
                  <th className="py-3.5 px-4">Réf. transaction</th>
                  <th className="py-3.5 px-4 text-right">Montant</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-4 text-xs text-slate-500">
                      {formatDate(p.paidAt)}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-semibold text-blue-600">
                      {p.invoice?.invoiceNumber}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-900">
                      {p.clientProfile?.user?.firstName} {p.clientProfile?.user?.lastName}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant="secondary" className="text-xs">
                        {p.method}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-500">
                      {p.reference || "—"}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-emerald-600 text-right">
                      +{formatCurrency(p.amount, p.currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: TARIFFS */}
      {activeTab === "tariffs" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {tariffs.map((t) => (
            <div
              key={t.id}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h3 className="font-bold text-slate-900 text-base">{t.name}</h3>
                  {t.isDefault && (
                    <Badge className="bg-blue-100 text-blue-800 border-blue-200 text-xs">
                      Tarif par défaut
                    </Badge>
                  )}
                </div>
                {t.description && (
                  <p className="text-xs text-slate-500 mt-2">{t.description}</p>
                )}

                <div className="mt-4 grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-xl text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">
                      Prix au m³
                    </span>
                    <span className="text-lg font-bold text-slate-900 font-mono">
                      {t.pricePerM3 ? `${t.pricePerM3} €` : "—"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">
                      Prix au kg
                    </span>
                    <span className="text-lg font-bold text-slate-900 font-mono">
                      {t.pricePerKg ? `${t.pricePerKg} €` : "—"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE INVOICE MODAL */}
      {invoiceModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Receipt className="w-5 h-5 text-blue-600" />
                Émettre une Facture
              </h3>
              <button
                onClick={() => setInvoiceModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            {errorMsg && (
              <div className="mt-4 p-3 rounded-xl bg-rose-50 text-rose-700 text-xs border border-rose-200 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleCreateInvoice} className="mt-4 space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Client à facturer *
                </label>
                <select
                  value={clientProfileId}
                  onChange={(e) => setClientProfileId(e.target.value)}
                  className="w-full text-xs font-medium border border-slate-200 rounded-lg p-2.5 bg-white text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                  required
                >
                  {initialData.clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.user?.firstName} {c.user?.lastName} ({c.user?.email})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Désignation de la prestation *
                </label>
                <Input
                  value={itemDesc}
                  onChange={(e) => setItemDesc(e.target.value)}
                  required
                  className="text-xs"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Quantité (m³ ou u)
                  </label>
                  <Input
                    type="number"
                    step="0.01"
                    value={itemQty}
                    onChange={(e) => setItemQty(e.target.value)}
                    required
                    className="text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Prix unitaire HT (€)
                  </label>
                  <Input
                    type="number"
                    step="0.01"
                    value={itemPrice}
                    onChange={(e) => setItemPrice(e.target.value)}
                    required
                    className="text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    TVA (%)
                  </label>
                  <Input
                    type="number"
                    value={taxRate}
                    onChange={(e) => setTaxRate(e.target.value)}
                    className="text-xs font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setInvoiceModalOpen(false)}
                  className="text-xs"
                >
                  Annuler
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={submitting}
                  className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
                >
                  {submitting ? "Génération..." : "Créer la facture"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RECORD PAYMENT MODAL */}
      {paymentModalOpen && selectedInvoice && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-emerald-600" />
                Enregistrer un Règlement
              </h3>
              <button
                onClick={() => setPaymentModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-500 mt-2">
              Facture <span className="font-mono font-bold text-blue-600">{selectedInvoice.invoiceNumber}</span> • Client :{" "}
              {selectedInvoice.clientProfile?.user?.lastName}
            </p>

            <form onSubmit={handlePaymentSubmit} className="mt-4 space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Montant encaissé (€) *
                </label>
                <Input
                  type="number"
                  step="0.01"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  required
                  className="text-sm font-mono font-bold"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Mode de paiement *
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full text-xs font-medium border border-slate-200 rounded-lg p-2.5 bg-white text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                >
                  <option value="VIREMENT">Virement bancaire</option>
                  <option value="CARTE">Carte bancaire (Stripe)</option>
                  <option value="ESPECES">Espèces (En agence)</option>
                  <option value="MOBILE_MONEY">Mobile Money (Mvola / Orange Money)</option>
                  <option value="CHEQUE">Chèque</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Référence de transaction / N° chèque
                </label>
                <Input
                  value={paymentRef}
                  onChange={(e) => setPaymentRef(e.target.value)}
                  placeholder="Ex : VIR-202603-994"
                  className="text-xs font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setPaymentModalOpen(false)}
                  className="text-xs"
                >
                  Annuler
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={submitting}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                >
                  {submitting ? "Enregistrement..." : "Valider l'encaissement"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
