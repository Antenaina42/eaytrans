"use client";

import { useState } from "react";
import {
  History,
  Download,
  Search,
  Filter,
  User,
  ShieldAlert,
  Clock,
  Layers,
  FileCode,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

interface JournalClientProps {
  initialLogs: any[];
}

export function AdminJournalClient({ initialLogs }: JournalClientProps) {
  const [logs, setLogs] = useState(initialLogs);
  const [search, setSearch] = useState("");
  const [entityFilter, setEntityFilter] = useState("ALL");

  const filtered = logs.filter((log) => {
    const term = search.toLowerCase();
    const matchesSearch =
      log.action.toLowerCase().includes(term) ||
      log.entity.toLowerCase().includes(term) ||
      log.user?.firstName?.toLowerCase().includes(term) ||
      log.user?.lastName?.toLowerCase().includes(term) ||
      log.user?.email?.toLowerCase().includes(term);

    const matchesEntity = entityFilter === "ALL" || log.entity === entityFilter;

    return matchesSearch && matchesEntity;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Journal d'Audit & Traçabilité
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Historique immuable de toutes les opérations : pesées certifiées, scellements, expéditions et encaissements.
          </p>
        </div>

        <Button
          variant="outline"
          render={<a href="/api/admin/logs?export=backup" download />}
          className="text-xs gap-1.5 shadow-xs"
        >
          <Download className="w-4 h-4 text-slate-600" />
          Exporter Sauvegarde JSON
        </Button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder="Rechercher action, entité, collaborateur..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 text-sm"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs text-slate-500 font-medium">Entité :</span>
          <select
            value={entityFilter}
            onChange={(e) => setEntityFilter(e.target.value)}
            className="text-xs font-medium border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
          >
            <option value="ALL">Toutes les entités ({logs.length})</option>
            <option value="Parcel">Colis (Parcel)</option>
            <option value="Container">Conteneur (Container)</option>
            <option value="WarehouseReception">Réception Entrepôt</option>
            <option value="Shipment">Expédition (Shipment)</option>
            <option value="Invoice">Facturation (Invoice)</option>
            <option value="User">Utilisateurs (User)</option>
            <option value="CompanySettings">Paramètres (Settings)</option>
          </select>
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50/80 text-xs font-semibold uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4">Date & Heure</th>
                <th className="py-3.5 px-4">Action</th>
                <th className="py-3.5 px-4">Entité / Réf.</th>
                <th className="py-3.5 px-4">Collaborateur</th>
                <th className="py-3.5 px-4">Détails JSON</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3.5 px-4 text-xs text-slate-500 whitespace-nowrap">
                    {formatDate(log.createdAt)}
                  </td>
                  <td className="py-3.5 px-4">
                    <Badge variant="outline" className="font-mono text-[11px] text-blue-700 bg-blue-50/50">
                      {log.action}
                    </Badge>
                  </td>
                  <td className="py-3.5 px-4 text-xs font-medium text-slate-900">
                    <div>{log.entity}</div>
                    {log.entityId && (
                      <span className="font-mono text-[10px] text-slate-400">
                        ID: {log.entityId.slice(0, 12)}...
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-700">
                    {log.user ? (
                      <div>
                        <div className="font-semibold text-slate-900">
                          {log.user.firstName} {log.user.lastName}
                        </div>
                        <div className="text-[10px] text-slate-400">{log.user.role}</div>
                      </div>
                    ) : (
                      <span className="text-slate-400 italic">Système</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-xs">
                    {log.details ? (
                      <pre className="font-mono text-[11px] bg-slate-50 p-2 rounded-lg border border-slate-100 text-slate-700 max-w-sm overflow-x-auto">
                        {typeof log.details === "object"
                          ? JSON.stringify(log.details, null, 2)
                          : log.details}
                      </pre>
                    ) : (
                      <span className="text-slate-400 text-xs">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
