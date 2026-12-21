"use client";

import { useState } from "react";
import { Mail, Phone, Search, Building2, UserX, UserCheck, Eye, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DemoBadge } from "@/components/shared/status-badge";
import { formatDate } from "@/lib/utils";

export interface SerializedClientItem {
  id: string;
  userId: string;
  clientRef: string;
  companyName: string | null;
  address: string | null;
  city: string | null;
  postalCode: string | null;
  notes: string | null;
  createdAt: string;
  isDemo: boolean;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string | null;
    isActive: boolean;
    isDemo: boolean;
    createdAt: string;
  };
  parcelsCount: number;
  invoicesCount: number;
}

export function AdminClientsClient({
  initialClients,
  initialQuery = "",
}: {
  initialClients: SerializedClientItem[];
  initialQuery?: string;
}) {
  const [clients, setClients] = useState(initialClients);
  const [query, setQuery] = useState(initialQuery);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const toggleActive = async (clientId: string, nextActive: boolean) => {
    setTogglingId(clientId);
    try {
      const res = await fetch(`/api/admin/clients/${clientId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: nextActive }),
      });
      if (res.ok) {
        setClients((prev) =>
          prev.map((c) =>
            c.id === clientId
              ? { ...c, user: { ...c.user, isActive: nextActive } }
              : c
          )
        );
        toast.success(
          `Compte client ${nextActive ? "réactivé" : "désactivé"}.`
        );
      } else {
        toast.error("Erreur lors de la modification du statut.");
      }
    } catch {
      toast.error("Erreur réseau");
    } finally {
      setTogglingId(null);
    }
  };

  const filtered = clients.filter((c) => {
    const q = query.toLowerCase();
    if (!q) return true;
    return (
      c.clientRef.toLowerCase().includes(q) ||
      c.user.firstName.toLowerCase().includes(q) ||
      c.user.lastName.toLowerCase().includes(q) ||
      c.user.email.toLowerCase().includes(q) ||
      (c.companyName && c.companyName.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-4">
      <div className="surface-card rounded-2xl p-4 max-w-md">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher par nom, email, société, réf..."
            className="pl-9 bg-slate-50"
          />
        </div>
      </div>

      <div className="surface-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 border-b text-slate-500 uppercase tracking-wider text-left">
              <tr>
                <th className="px-4 py-3">Réf Client</th>
                <th className="px-4 py-3">Nom &amp; Contact</th>
                <th className="px-4 py-3">Société / Ville</th>
                <th className="px-4 py-3">Colis</th>
                <th className="px-4 py-3">Factures</th>
                <th className="px-4 py-3">Inscrit le</th>
                <th className="px-4 py-3">Statut</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-mono font-bold text-[#0F2B5B]">
                    <div className="flex items-center gap-1.5">
                      {c.clientRef}
                      <DemoBadge isDemo={c.isDemo} />
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-900">
                      {c.user.firstName} {c.user.lastName}
                    </div>
                    <div className="text-slate-500 flex items-center gap-2 mt-0.5">
                      <span>{c.user.email}</span>
                      {c.user.phone && <span>• {c.user.phone}</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    <div>{c.companyName || "Particulier"}</div>
                    <div className="text-slate-400 text-[11px]">
                      {c.city ? `${c.city} (${c.postalCode || ""})` : "France"}
                    </div>
                  </td>
                  <td className="px-4 py-3 font-bold text-[#0F2B5B]">
                    {c.parcelsCount} colis
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {c.invoicesCount} doc(s)
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {formatDate(c.createdAt)}
                  </td>
                  <td className="px-4 py-3">
                    {c.user.isActive ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        <UserCheck className="size-3" /> Actif
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-red-700 font-semibold bg-red-50 px-2 py-0.5 rounded-full border border-red-200">
                        <UserX className="size-3" /> Inactif
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={togglingId === c.id}
                      onClick={() => toggleActive(c.id, !c.user.isActive)}
                      className="text-[11px] h-7"
                    >
                      {togglingId === c.id ? (
                        <Loader2 className="size-3 animate-spin" />
                      ) : c.user.isActive ? (
                        "Désactiver"
                      ) : (
                        "Réactiver"
                      )}
                    </Button>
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
