"use client";

import { useState } from "react";
import {
  FileText,
  Download,
  Search,
  Printer,
  QrCode,
  FileSpreadsheet,
  Receipt,
  Boxes,
  PackageCheck,
  Ship,
  Eye,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

interface AdminDocumentsClientProps {
  parcels: any[];
  containers: any[];
  invoices: any[];
}

export function AdminDocumentsClient({
  parcels,
  containers,
  invoices,
}: AdminDocumentsClientProps) {
  const [activeTab, setActiveTab] = useState<"labels" | "receptions" | "manifests" | "invoices">("labels");
  const [search, setSearch] = useState("");

  const filteredParcels = parcels.filter((p) => {
    const term = search.toLowerCase();
    const label = (p.name || p.title || "").toLowerCase();
    return (
      p.reference.toLowerCase().includes(term) ||
      label.includes(term) ||
      p.clientProfile?.user?.lastName?.toLowerCase().includes(term)
    );
  });

  const filteredContainers = containers.filter((c) => {
    const term = search.toLowerCase();
    return (
      c.containerNumber.toLowerCase().includes(term) ||
      c.departurePort?.toLowerCase().includes(term) ||
      c.arrivalPort?.toLowerCase().includes(term)
    );
  });

  const filteredInvoices = invoices.filter((i) => {
    const term = search.toLowerCase();
    return (
      i.invoiceNumber.toLowerCase().includes(term) ||
      i.clientProfile?.user?.lastName?.toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Centre d'Édition des Documents Officiels
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          Génération temps réel et impression de tous les documents certifiés (QR codes, conformité douanière & transport maritime).
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-6">
        <button
          onClick={() => setActiveTab("labels")}
          className={`pb-3 text-sm font-semibold transition-colors flex items-center gap-2 border-b-2 ${
            activeTab === "labels"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <QrCode className="w-4 h-4" /> Étiquettes Colis ({parcels.length})
        </button>

        <button
          onClick={() => setActiveTab("receptions")}
          className={`pb-3 text-sm font-semibold transition-colors flex items-center gap-2 border-b-2 ${
            activeTab === "receptions"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <PackageCheck className="w-4 h-4" /> Bons de Réception
        </button>

        <button
          onClick={() => setActiveTab("manifests")}
          className={`pb-3 text-sm font-semibold transition-colors flex items-center gap-2 border-b-2 ${
            activeTab === "manifests"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <FileSpreadsheet className="w-4 h-4" /> Manifestes Conteneur ({containers.length})
        </button>

        <button
          onClick={() => setActiveTab("invoices")}
          className={`pb-3 text-sm font-semibold transition-colors flex items-center gap-2 border-b-2 ${
            activeTab === "invoices"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Receipt className="w-4 h-4" /> Factures & Règlements ({invoices.length})
        </button>
      </div>

      {/* Search */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder="Rechercher par référence, client..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 text-sm"
          />
        </div>
      </div>

      {/* TAB 1 & 2: PARCELS (LABELS & RECEPTION RECEIPTS) */}
      {(activeTab === "labels" || activeTab === "receptions") && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50/80 text-xs font-semibold uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4">Réf. Colis</th>
                  <th className="py-3.5 px-4">Désignation</th>
                  <th className="py-3.5 px-4">Expéditeur</th>
                  <th className="py-3.5 px-4">Statut</th>
                  <th className="py-3.5 px-4 text-right">Document PDF</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredParcels.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-blue-600">
                      {p.reference}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-900">
                      {p.name || p.title}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700">
                      {p.clientProfile?.user?.firstName} {p.clientProfile?.user?.lastName}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant="outline" className="text-xs">
                        {p.status}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {activeTab === "labels" ? (
                        <Button
                          size="sm"
                          render={<a href={`/api/documents/parcel-sheet/${p.id}?download=1`} target="_blank" rel="noreferrer" />}
                          className="bg-blue-600 hover:bg-blue-700 text-white text-xs gap-1.5 h-8"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          Fiche Signalétique PDF
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          render={<a href={`/api/documents/reception-slip/${p.id}?download=1`} target="_blank" rel="noreferrer" />}
                          className="text-xs gap-1.5 h-8"
                        >
                          <FileText className="w-3.5 h-3.5 text-blue-600" />
                          Attestation Réception PDF (Signée)
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: MANIFESTS */}
      {activeTab === "manifests" && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50/80 text-xs font-semibold uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4">N° Conteneur</th>
                  <th className="py-3.5 px-4">Type</th>
                  <th className="py-3.5 px-4">Ports</th>
                  <th className="py-3.5 px-4">N° Plomb</th>
                  <th className="py-3.5 px-4">Colis empotés</th>
                  <th className="py-3.5 px-4 text-right">Manifeste Officiel</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredContainers.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      {c.containerNumber}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-500">{c.type}</td>
                    <td className="py-3.5 px-4 text-xs text-slate-700">
                      {c.departurePort || "Le Havre"} ➔ {c.arrivalPort || "Toamasina"}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-500">
                      {c.sealNumber || "Non scellé"}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-800 text-xs">
                      {c._count?.parcels || 0} colis
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Button
                        size="sm"
                        render={<a href={`/api/documents/container-manifest/${c.id}?download=1`} target="_blank" rel="noreferrer" />}
                        className="bg-slate-900 hover:bg-slate-800 text-white text-xs gap-1.5 h-8"
                      >
                        <FileSpreadsheet className="w-3.5 h-3.5" />
                        Télécharger Manifeste PDF
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: INVOICES */}
      {activeTab === "invoices" && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50/80 text-xs font-semibold uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4">N° Facture</th>
                  <th className="py-3.5 px-4">Client</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4">Montant TTC</th>
                  <th className="py-3.5 px-4 text-right">Facture PDF</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-blue-600">
                      {inv.invoiceNumber}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-900">
                      {inv.clientProfile?.user?.firstName} {inv.clientProfile?.user?.lastName}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-500">
                      {formatDate(inv.createdAt)}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      {inv.total} {inv.currency || "EUR"}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        render={<a href={`/api/documents/invoice/${inv.id}?download=1`} target="_blank" rel="noreferrer" />}
                        className="text-xs gap-1.5 h-8"
                      >
                        <Download className="w-3.5 h-3.5 text-slate-600" />
                        Télécharger Facture PDF
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
