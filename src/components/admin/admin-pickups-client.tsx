"use client";

import { useMemo, useState } from "react";
import {
  Calendar,
  Clock,
  Eye,
  EyeOff,
  FileDown,
  MapPin,
  Phone,
  Plus,
  Search,
  Trash2,
  Truck,
  UserCheck,
  Edit3,
} from "lucide-react";
import { toast } from "sonner";
import { PickupStatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PICKUP_SCHEDULE_STATUS_META, PICKUP_STATUS_META } from "@/lib/constants";
import { formatDate, formatDateRange } from "@/lib/utils";
import type { PickupStatus } from "@/types";

export interface SerializedAdminPickup {
  id: string;
  parcelId: string;
  parcelRef: string;
  parcelName: string;
  weightKg: number;
  address: string;
  address2: string | null;
  postalCode: string;
  city: string;
  contactName: string;
  contactPhone: string;
  preferredDate: string | null;
  preferredSlot: string | null;
  status: PickupStatus;
  isDemo: boolean;
  assignedAgent: { id: string; firstName: string; lastName: string; phone: string | null } | null;
}

export interface SerializedPickupSchedule {
  id: string;
  title: string;
  city: string;
  postalCode: string | null;
  region: string | null;
  meetingPoint: string;
  collectionDate: string;
  collectionEndDate: string | null;
  startTime: string;
  endTime: string;
  driverName: string | null;
  contactPhone: string | null;
  notes: string | null;
  status: "OPEN" | "FULL" | "COMPLETED" | "CANCELLED";
  isPublished: boolean;
  isDemo: boolean;
}

export function AdminPickupsClient({
  initialPickups,
  initialSchedules,
  agents,
}: {
  initialPickups: SerializedAdminPickup[];
  initialSchedules: SerializedPickupSchedule[];
  agents: { id: string; firstName: string; lastName: string; phone: string | null }[];
}) {
  const [activeTab, setActiveTab] = useState<"schedules" | "requests">("schedules");

  // Pickup requests state
  const [pickups, setPickups] = useState(initialPickups);
  const [selectedId, setSelectedId] = useState<string | null>(pickups[0]?.id ?? null);
  const [searchReq, setSearchReq] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [updating, setUpdating] = useState(false);

  // Schedules state
  const [schedules, setSchedules] = useState<SerializedPickupSchedule[]>(initialSchedules);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<SerializedPickupSchedule | null>(null);
  const [savingSchedule, setSavingSchedule] = useState(false);

  // Schedule form fields
  const [title, setTitle] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [region, setRegion] = useState("");
  const [meetingPoint, setMeetingPoint] = useState("");
  const [collectionDate, setCollectionDate] = useState("");
  const [collectionEndDate, setCollectionEndDate] = useState("");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("13:00");
  const [driverName, setDriverName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [schedStatus, setSchedStatus] = useState<"OPEN" | "FULL" | "COMPLETED" | "CANCELLED">("OPEN");
  const [isPublished, setIsPublished] = useState(true);

  const openNewScheduleModal = () => {
    setEditingSchedule(null);
    setTitle("");
    setCity("");
    setPostalCode("");
    setRegion("");
    setMeetingPoint("");
    setCollectionDate("");
    setCollectionEndDate("");
    setStartTime("09:00");
    setEndTime("13:00");
    setDriverName(agents[0] ? `${agents[0].firstName} ${agents[0].lastName}` : "");
    setContactPhone(agents[0]?.phone || "");
    setNotes("");
    setSchedStatus("OPEN");
    setIsPublished(true);
    setModalOpen(true);
  };

  const openEditScheduleModal = (s: SerializedPickupSchedule) => {
    setEditingSchedule(s);
    setTitle(s.title);
    setCity(s.city);
    setPostalCode(s.postalCode || "");
    setRegion(s.region || "");
    setMeetingPoint(s.meetingPoint);
    setCollectionDate(new Date(s.collectionDate).toISOString().slice(0, 10));
    setCollectionEndDate(
      s.collectionEndDate ? new Date(s.collectionEndDate).toISOString().slice(0, 10) : ""
    );
    setStartTime(s.startTime);
    setEndTime(s.endTime);
    setDriverName(s.driverName || "");
    setContactPhone(s.contactPhone || "");
    setNotes(s.notes || "");
    setSchedStatus(s.status);
    setIsPublished(s.isPublished);
    setModalOpen(true);
  };

  const handleSaveSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSchedule(true);
    try {
      const payload = {
        title,
        city,
        postalCode: postalCode || null,
        region: region || null,
        meetingPoint,
        collectionDate,
        collectionEndDate: collectionEndDate || null,
        startTime,
        endTime,
        driverName: driverName || null,
        contactPhone: contactPhone || null,
        notes: notes || null,
        status: schedStatus,
        isPublished,
      };

      const url = editingSchedule
        ? `/api/pickup-schedules/${editingSchedule.id}`
        : "/api/pickup-schedules";
      const method = editingSchedule ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Erreur lors de l'enregistrement.");
        return;
      }

      if (editingSchedule) {
        setSchedules((prev) => prev.map((item) => (item.id === data.id ? data : item)));
        toast.success("Programme de collecte mis à jour !");
      } else {
        setSchedules((prev) =>
          [...prev, data].sort(
            (a, b) =>
              new Date(a.collectionDate).getTime() - new Date(b.collectionDate).getTime()
          )
        );
        toast.success("Nouveau programme de collecte créé !");
      }
      setModalOpen(false);
    } catch {
      toast.error("Erreur réseau.");
    } finally {
      setSavingSchedule(false);
    }
  };

  const togglePublishSchedule = async (s: SerializedPickupSchedule) => {
    try {
      const res = await fetch(`/api/pickup-schedules/${s.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !s.isPublished }),
      });
      if (res.ok) {
        const updated = await res.json();
        setSchedules((prev) => prev.map((item) => (item.id === s.id ? updated : item)));
        toast.success(
          updated.isPublished
            ? "Affiché sur la landing page."
            : "Masqué de la landing page."
        );
      }
    } catch {
      toast.error("Erreur lors de la mise à jour.");
    }
  };

  const deleteSchedule = async (id: string) => {
    if (!confirm("Supprimer ce programme de collecte ?")) return;
    try {
      const res = await fetch(`/api/pickup-schedules/${id}`, { method: "DELETE" });
      if (res.ok) {
        setSchedules((prev) => prev.filter((item) => item.id !== id));
        toast.success("Programme supprimé.");
      }
    } catch {
      toast.error("Erreur lors de la suppression.");
    }
  };

  const filteredPickups = useMemo(() => {
    const term = searchReq.trim().toLowerCase();
    return pickups.filter((p) => {
      const matchesStatus = statusFilter === "ALL" || p.status === statusFilter;
      const matchesSearch =
        !term ||
        p.parcelRef.toLowerCase().includes(term) ||
        p.city.toLowerCase().includes(term) ||
        p.postalCode.toLowerCase().includes(term) ||
        p.address.toLowerCase().includes(term) ||
        p.contactName.toLowerCase().includes(term);
      return matchesStatus && matchesSearch;
    });
  }, [pickups, searchReq, statusFilter]);

  const selected = useMemo(
    () => pickups.find((p) => p.id === selectedId) ?? filteredPickups[0] ?? null,
    [pickups, selectedId, filteredPickups]
  );

  const updatePickup = async (params: {
    status: PickupStatus;
    agentId?: string;
    slot?: string;
  }) => {
    if (!selected) return;
    setUpdating(true);
    try {
      const res = await fetch(`/api/pickups/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: params.status,
          agentId: params.agentId || selected.assignedAgent?.id || undefined,
          scheduledSlot: params.slot || selected.preferredSlot || undefined,
        }),
      });
      if (res.ok) {
        setPickups((prev) =>
          prev.map((p) =>
            p.id === selected.id
              ? {
                  ...p,
                  status: params.status,
                  assignedAgent:
                    agents.find((a) => a.id === params.agentId) || p.assignedAgent,
                }
              : p
          )
        );
        toast.success("Collecte mise à jour avec succès !");
      } else {
        toast.error("Erreur lors de la mise à jour");
      }
    } catch {
      toast.error("Erreur réseau");
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-1">
        <div className="flex gap-5 overflow-x-auto whitespace-nowrap">
          <button
            type="button"
            onClick={() => setActiveTab("schedules")}
            className={`pb-3 text-sm font-semibold transition-colors flex items-center gap-2 border-b-2 whitespace-nowrap shrink-0 touch-manipulation ${
              activeTab === "schedules"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <Calendar className="w-4 h-4" />
            Programme des Collectes ({schedules.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("requests")}
            className={`pb-3 text-sm font-semibold transition-colors flex items-center gap-2 border-b-2 whitespace-nowrap shrink-0 touch-manipulation ${
              activeTab === "requests"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <Truck className="w-4 h-4" />
            Demandes d&apos;Enlèvement Clients ({pickups.length})
          </button>
        </div>

        {activeTab === "schedules" && (
          <Button
            onClick={openNewScheduleModal}
            size="sm"
            className="bg-[#0F2B5B] hover:bg-[#0B2249] text-white text-xs gap-1.5 mb-2 w-full sm:w-auto h-10 sm:h-9 touch-manipulation"
          >
            <Plus className="w-4 h-4" />
            Nouveau Programme de Collecte
          </Button>
        )}
      </div>

      {/* TAB 1: SCHEDULED COLLECTION PROGRAMS */}
      {activeTab === "schedules" && (
        <div className="space-y-4">
          {schedules.length === 0 ? (
            <div className="surface-card rounded-2xl p-12 text-center space-y-3">
              <Calendar className="size-10 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-700">
                Aucun programme de collecte enregistré
              </p>
              <p className="text-xs text-slate-500">
                Ajoutez vos prochaines dates et villes de passage pour les afficher automatiquement sur la landing page.
              </p>
              <Button onClick={openNewScheduleModal} size="sm" className="bg-blue-600 text-white">
                <Plus className="w-4 h-4 mr-1" /> Créer un programme
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {schedules.map((s) => {
                const meta = PICKUP_SCHEDULE_STATUS_META[s.status] || PICKUP_SCHEDULE_STATUS_META.OPEN;
                return (
                  <div
                    key={s.id}
                    className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1 rounded-lg bg-sky-50 border border-sky-200 px-2.5 py-1 text-xs font-bold text-[#0F2B5B]">
                              <Calendar className="size-3.5 text-sky-600" />
                              {formatDateRange(s.collectionDate, s.collectionEndDate)}
                            </span>
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600">
                              <Clock className="size-3.5 text-slate-400" />
                              {s.startTime} - {s.endTime}
                            </span>
                          </div>
                          <h3 className="font-bold text-[#0F2B5B] text-base mt-2.5">
                            {s.title}
                          </h3>
                        </div>
                        <Badge variant="outline" className={`text-[10px] shrink-0 ${meta.badgeClass}`}>
                          {meta.label}
                        </Badge>
                      </div>

                      <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 space-y-1.5 text-xs">
                        <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                          <MapPin className="size-3.5 text-orange-500 shrink-0" />
                          {s.city} {s.postalCode ? `(${s.postalCode})` : ""}{" "}
                          {s.region ? `— ${s.region}` : ""}
                        </div>
                        <p className="text-slate-600 leading-relaxed">{s.meetingPoint}</p>
                      </div>

                      {(s.driverName || s.contactPhone) && (
                        <div className="text-xs text-slate-600 flex flex-wrap items-center gap-3">
                          {s.driverName && (
                            <span className="inline-flex items-center gap-1">
                              <UserCheck className="size-3.5 text-sky-600" />
                              {s.driverName}
                            </span>
                          )}
                          {s.contactPhone && (
                            <span className="inline-flex items-center gap-1">
                              <Phone className="size-3.5 text-emerald-600" />
                              {s.contactPhone}
                            </span>
                          )}
                        </div>
                      )}

                      {s.notes && (
                        <p className="text-xs text-slate-500 italic">{s.notes}</p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => togglePublishSchedule(s)}
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg border transition-colors ${
                          s.isPublished
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                            : "bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        {s.isPublished ? (
                          <>
                            <Eye className="size-3.5" /> Visible site public
                          </>
                        ) : (
                          <>
                            <EyeOff className="size-3.5" /> Masqué
                          </>
                        )}
                      </button>

                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openEditScheduleModal(s)}
                          className="h-8 w-8 p-0 text-slate-600 hover:text-blue-600"
                          title="Modifier"
                        >
                          <Edit3 className="size-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteSchedule(s.id)}
                          className="h-8 w-8 p-0 text-rose-500 hover:text-rose-700 hover:bg-rose-50"
                          title="Supprimer"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: CLIENT PICKUP REQUESTS (MANUAL ADDRESS, NO GOOGLE MAPS) */}
      {activeTab === "requests" && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="relative w-full sm:w-96">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="Filtrer par ville, code postal, référence, contact..."
                value={searchReq}
                onChange={(e) => setSearchReq(e.target.value)}
                className="pl-10 text-sm"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-xs text-slate-500 font-medium">Statut :</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="text-xs font-medium border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white text-slate-700"
              >
                <option value="ALL">Tous ({pickups.length})</option>
                <option value="REQUESTED">Demandée</option>
                <option value="SCHEDULED">Planifiée</option>
                <option value="IN_PROGRESS">En cours</option>
                <option value="COMPLETED">Récupérée</option>
                <option value="FAILED">Échec / À replanifier</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: Pickup selector list */}
            <div className="lg:col-span-7 surface-card rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between border-b pb-3">
                <h3 className="text-sm font-bold text-[#0F2B5B]">
                  Demandes de collecte ({filteredPickups.length})
                </h3>
                <span className="text-xs text-slate-500">
                  Cliquez pour inspecter et affecter
                </span>
              </div>

              <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
                {filteredPickups.length === 0 ? (
                  <p className="py-12 text-center text-xs text-slate-400">
                    Aucune demande correspondant aux filtres.
                  </p>
                ) : (
                  filteredPickups.map((p) => {
                    const isSelected = selected?.id === p.id;
                    return (
                      <div
                        key={p.id}
                        onClick={() => setSelectedId(p.id)}
                        className={`cursor-pointer rounded-xl border p-3 transition-all flex items-start justify-between gap-3 ${
                          isSelected
                            ? "border-sky-500 bg-sky-50/70 shadow-xs ring-1 ring-sky-300"
                            : "border-slate-200 bg-white hover:bg-slate-50"
                        }`}
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-[#0F2B5B]">
                              {p.parcelRef}
                            </span>
                            <span className="text-xs text-slate-700 truncate font-medium">
                              {p.parcelName}
                            </span>
                          </div>
                          <div className="text-xs text-slate-500 flex items-center gap-2">
                            <MapPin className="size-3 text-slate-400 shrink-0" />
                            <span>
                              {p.city} ({p.postalCode}) • {p.address}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-400">
                            Contact : {p.contactName} ({p.contactPhone})
                          </div>
                        </div>
                        <PickupStatusBadge status={p.status} />
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Right: Selected pickup action card */}
            <div className="lg:col-span-5 surface-card rounded-2xl p-6 space-y-5 flex flex-col justify-between">
              {selected ? (
                <div className="space-y-4">
                  <div className="border-b pb-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-sky-600">
                      Détail de la collecte
                    </span>
                    <h3 className="text-lg font-bold text-[#0F2B5B] mt-0.5">
                      {selected.parcelRef} — {selected.city}
                    </h3>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {selected.address}
                      {selected.address2 ? `, ${selected.address2}` : ""},{" "}
                      {selected.postalCode} {selected.city}
                    </p>
                  </div>

                  <div className="space-y-2 text-xs text-slate-700">
                    <div className="flex justify-between py-1 border-b">
                      <span className="text-slate-400">Contact sur place</span>
                      <span className="font-semibold">
                        {selected.contactName} ({selected.contactPhone})
                      </span>
                    </div>
                    <div className="flex justify-between py-1 border-b">
                      <span className="text-slate-400">Date souhaitée</span>
                      <span className="font-semibold">
                        {formatDate(selected.preferredDate)}
                      </span>
                    </div>
                    <div className="flex justify-between py-1 border-b">
                      <span className="text-slate-400">Créneau</span>
                      <span className="font-semibold">
                        {selected.preferredSlot || "Non précisé"}
                      </span>
                    </div>
                    <div className="flex justify-between py-1 border-b">
                      <span className="text-slate-400">Chauffeur actuel</span>
                      <span className="font-semibold text-sky-700">
                        {selected.assignedAgent
                          ? `${selected.assignedAgent.firstName} ${selected.assignedAgent.lastName}`
                          : "Non assigné"}
                      </span>
                    </div>
                  </div>

                  {/* Action Form */}
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                    <div className="text-xs font-bold text-[#0F2B5B]">
                      Planification &amp; Assignation Chauffeur
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] text-slate-500 block">
                        Affecter un agent de collecte
                      </label>
                      <Select
                        value={selected.assignedAgent?.id || "NONE"}
                        onValueChange={(val) => {
                          if (val && val !== "NONE") {
                            updatePickup({ status: "SCHEDULED", agentId: val });
                          }
                        }}
                      >
                        <SelectTrigger className="w-full bg-white text-xs h-8">
                          <SelectValue placeholder="Choisir un chauffeur..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="NONE">Aucun chauffeur</SelectItem>
                          {agents.map((ag) => (
                            <SelectItem key={ag.id} value={ag.id}>
                              {ag.firstName} {ag.lastName}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] text-slate-500 block">
                        Changer le statut
                      </label>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {(["SCHEDULED", "IN_PROGRESS", "COMPLETED", "FAILED"] as PickupStatus[]).map(
                          (st) => (
                            <button
                              key={st}
                              type="button"
                              disabled={updating || selected.status === st}
                              onClick={() => updatePickup({ status: st })}
                              className={`rounded-lg px-2.5 py-1 text-xs font-semibold border transition-colors ${
                                selected.status === st
                                  ? "bg-[#0F2B5B] text-white border-[#0F2B5B]"
                                  : "bg-white text-slate-700 hover:bg-slate-100 border-slate-300"
                              }`}
                            >
                              {PICKUP_STATUS_META[st].label}
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="py-20 text-center text-sm text-slate-400">
                  Sélectionnez une collecte pour afficher les détails.
                </div>
              )}

              {selected && (
                <div className="pt-3 border-t flex justify-end">
                  <a
                    href={`/api/documents/pickup-slip/${selected.parcelId}?download=1`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F2B5B] hover:bg-slate-50"
                  >
                    <FileDown className="size-3.5 text-sky-600" />
                    Imprimer le bon de collecte PDF
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* CREATE / EDIT PICKUP SCHEDULE MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-[#0F2B5B] flex items-center gap-2">
                <Calendar className="w-5 h-5 text-sky-600" />
                {editingSchedule
                  ? "Modifier le programme de collecte"
                  : "Nouveau programme de collecte"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveSchedule} className="mt-4 space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Intitulé de la tournée / collecte *
                </label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex : Tournée Grand Lyon & Villeurbanne"
                  required
                  className="text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Ville *
                  </label>
                  <Input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Lyon"
                    required
                    className="text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Code postal
                  </label>
                  <Input
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="69002"
                    className="text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Région / Dpt
                  </label>
                  <Input
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    placeholder="Rhône (69)"
                    className="text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Lieu précis / Point de passage *
                </label>
                <Input
                  value={meetingPoint}
                  onChange={(e) => setMeetingPoint(e.target.value)}
                  placeholder="Secteur Part-Dieu & enlèvements à domicile Grand Lyon"
                  required
                  className="text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Date de début *
                  </label>
                  <Input
                    type="date"
                    value={collectionDate}
                    onChange={(e) => setCollectionDate(e.target.value)}
                    required
                    className="text-xs h-10"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Date de fin (intervalle)
                  </label>
                  <Input
                    type="date"
                    value={collectionEndDate}
                    min={collectionDate || undefined}
                    onChange={(e) => setCollectionEndDate(e.target.value)}
                    className="text-xs h-10"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Heure début *
                  </label>
                  <Input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    required
                    className="text-xs h-10"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Heure fin *
                  </label>
                  <Input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    required
                    className="text-xs h-10"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Chauffeur / Responsable
                  </label>
                  <Input
                    value={driverName}
                    onChange={(e) => setDriverName(e.target.value)}
                    placeholder="Thomas Moreau"
                    className="text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Téléphone permanence
                  </label>
                  <Input
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="+33 6 33 44 55 66"
                    className="text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 items-center">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Statut
                  </label>
                  <select
                    value={schedStatus}
                    onChange={(e) => setSchedStatus(e.target.value as any)}
                    className="w-full text-xs font-medium border border-slate-200 rounded-lg p-2 bg-white"
                  >
                    <option value="OPEN">Ouvert aux réservations</option>
                    <option value="FULL">Complet</option>
                    <option value="COMPLETED">Effectué</option>
                    <option value="CANCELLED">Annulé</option>
                  </select>
                </div>

                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 pt-5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isPublished}
                    onChange={(e) => setIsPublished(e.target.checked)}
                    className="size-4 accent-blue-600"
                  />
                  Publier sur la landing page
                </label>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Informations &amp; consignes
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  placeholder="Consignes pour les expéditeurs..."
                  className="w-full text-xs border border-slate-200 rounded-lg p-2.5"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setModalOpen(false)}
                  className="text-xs"
                >
                  Annuler
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={savingSchedule}
                  className="bg-[#0F2B5B] hover:bg-[#0B2249] text-white text-xs"
                >
                  {savingSchedule ? "Enregistrement..." : "Enregistrer le programme"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
