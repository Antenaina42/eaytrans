"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Boxes,
  Plus,
  Search,
  Lock,
  Unlock,
  Ship,
  FileSpreadsheet,
  ArrowRight,
  TrendingUp,
  Scale,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Box,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatVolume, formatWeight, formatDate } from "@/lib/utils";
import { CONTAINER_TYPE_META } from "@/lib/constants";

interface ContainersClientProps {
  initialContainers: any[];
  templates: any[];
}

export function AdminContainersClient({
  initialContainers,
  templates,
}: ContainersClientProps) {
  const [containers, setContainers] = useState(initialContainers);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Create form state
  const [containerNumber, setContainerNumber] = useState("");
  const [type, setType] = useState("TWENTY_FT");
  const [capacityM3, setCapacityM3] = useState("33.2");
  const [maxWeightKg, setMaxWeightKg] = useState("21700");
  const [departurePort, setDeparturePort] = useState("Port du Havre (FRLEH)");
  const [arrivalPort, setArrivalPort] = useState("Port de Toamasina (MGTMM)");
  const [targetDepartureDate, setTargetDepartureDate] = useState("");

  const handleTypeChange = (selectedType: string) => {
    setType(selectedType);
    if (selectedType === "TWENTY_FT") {
      setCapacityM3("33.2");
      setMaxWeightKg("21700");
    } else if (selectedType === "FORTY_FT") {
      setCapacityM3("67.7");
      setMaxWeightKg("26680");
    } else if (selectedType === "FORTY_FT_HC") {
      setCapacityM3("76.3");
      setMaxWeightKg("26580");
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/containers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          containerNumber,
          type,
          capacityM3: parseFloat(capacityM3),
          maxWeightKg: parseFloat(maxWeightKg),
          departurePort,
          arrivalPort,
          targetDepartureDate: targetDepartureDate ? new Date(targetDepartureDate).toISOString() : null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Erreur lors de la création du conteneur");
      }

      setContainers((prev) => [data, ...prev]);
      setModalOpen(false);
      setContainerNumber("");
      setTargetDepartureDate("");
    } catch (err: any) {
      setErrorMsg(err.message || "Une erreur est survenue");
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = containers.filter((c) => {
    const term = search.toLowerCase();
    return (
      c.containerNumber.toLowerCase().includes(term) ||
      c.departurePort?.toLowerCase().includes(term) ||
      c.arrivalPort?.toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Gestion des Conteneurs Maritimes
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Groupage, optimisation volumétrique 3D, verrouillage des lots et manifestes douaniers.
          </p>
        </div>

        <Button
          onClick={() => setModalOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white gap-2 text-sm shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Nouveau Conteneur
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Total conteneurs
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{containers.length}</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            En empotage (Ouvert)
          </p>
          <p className="text-2xl font-bold text-amber-600 mt-1">
            {containers.filter((c) => c.status === "LOADING" || c.status === "PLANNING").length}
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Plombés / Verrouillés
          </p>
          <p className="text-2xl font-bold text-blue-600 mt-1">
            {containers.filter((c) => c.isLocked || c.status === "SEALED").length}
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            En transit maritime
          </p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">
            {containers.filter((c) => c.status === "IN_TRANSIT" || c.status === "SHIPPED").length}
          </p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder="Rechercher par n° de conteneur, port..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 text-sm"
          />
        </div>
      </div>

      {/* Containers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((container) => {
          const metrics = container.metrics || {};
          const fillPercent = metrics.volumeFillPercent || 0;
          const isHighFill = fillPercent >= 80;

          return (
            <div
              key={container.id}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                {/* Header row */}
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                      <Boxes className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-mono font-bold text-slate-900 text-sm">
                        {container.containerNumber}
                      </h3>
                      <span className="text-[11px] text-slate-400 block">
                        {(CONTAINER_TYPE_META as Record<string, { label: string }>)[container.type]?.label ||
                          container.customTypeName ||
                          "Conteneur Spécial"}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {container.isLocked ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold bg-rose-50 text-rose-700 px-2 py-0.5 rounded-full border border-rose-200">
                        <Lock className="w-3 h-3" /> Verrouillé
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full border border-emerald-200">
                        <Unlock className="w-3 h-3" /> Ouvert
                      </span>
                    )}
                  </div>
                </div>

                {/* Ports */}
                <div className="mt-3 flex items-center justify-between text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl">
                  <span className="font-medium truncate max-w-[45%]">
                    {container.departurePort || "Le Havre"}
                  </span>
                  <span className="text-slate-400">➔</span>
                  <span className="font-medium truncate max-w-[45%] text-right">
                    {container.arrivalPort || "Toamasina"}
                  </span>
                </div>

                {/* Progress & metrics */}
                <div className="mt-4 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-medium">Remplissage volume</span>
                    <span
                      className={`font-mono font-bold ${
                        isHighFill ? "text-amber-600" : "text-blue-600"
                      }`}
                    >
                      {fillPercent}%
                    </span>
                  </div>

                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isHighFill ? "bg-amber-500" : "bg-blue-600"
                      }`}
                      style={{ width: `${Math.min(fillPercent, 100)}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] text-slate-500">
                    <div>
                      Volume :{" "}
                      <span className="font-semibold text-slate-800">
                        {formatVolume(container.usedVolumeM3)} / {formatVolume(container.capacityM3)}
                      </span>
                    </div>
                    <div className="text-right">
                      Poids :{" "}
                      <span className="font-semibold text-slate-800">
                        {formatWeight(container.usedWeightKg)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Parcels count */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span className="flex items-center gap-1.5 font-medium text-slate-700">
                    <Box className="w-3.5 h-3.5 text-blue-500" />
                    {container._count?.parcels || container.parcels?.length || 0} colis affectés
                  </span>

                  {container.sealNumber && (
                    <span className="font-mono text-[11px] text-slate-400">
                      Plomb : {container.sealNumber}
                    </span>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  render={
                    <a
                      href={`/api/documents/container-manifest/${container.id}?download=1`}
                      target="_blank"
                      rel="noreferrer"
                    />
                  }
                  className="shrink-0 text-xs h-8 px-3 gap-1.5"
                  title="Télécharger le manifeste de chargement PDF"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-slate-600" />
                  Manifeste
                </Button>

                <Button
                  size="sm"
                  render={<Link href={`/admin/conteneurs/${container.id}`} />}
                  className="flex-1 min-w-0 justify-center bg-blue-600 hover:bg-blue-700 text-white text-xs h-8 px-3 gap-1.5 font-semibold"
                >
                  <span className="truncate">Gérer &amp; Vue 3D</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center">
          <Boxes className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-medium text-slate-700">Aucun conteneur trouvé</p>
          <p className="text-xs text-slate-400 mt-1">
            Créez votre premier conteneur d'exportation pour commencer le groupage de colis.
          </p>
        </div>
      )}

      {/* CREATE CONTAINER MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Boxes className="w-5 h-5 text-blue-600" />
                Nouveau Conteneur Maritime
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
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

            <form onSubmit={handleCreateSubmit} className="mt-4 space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Numéro de conteneur ISO (Ex : MSKU1234567) *
                </label>
                <Input
                  value={containerNumber}
                  onChange={(e) => setContainerNumber(e.target.value.toUpperCase())}
                  placeholder="MSKU9876543"
                  required
                  className="font-mono uppercase text-sm font-bold"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Type de conteneur standard *
                </label>
                <select
                  value={type}
                  onChange={(e) => handleTypeChange(e.target.value)}
                  className="w-full text-xs font-medium border border-slate-200 rounded-lg p-2.5 bg-white text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                >
                  <option value="TWENTY_FT">20 Pieds Standard (33.2 m³ — 21 700 kg max)</option>
                  <option value="FORTY_FT">40 Pieds Standard (67.7 m³ — 26 680 kg max)</option>
                  <option value="FORTY_FT_HC">40 Pieds High Cube (76.3 m³ — 26 580 kg max)</option>
                  <option value="CUSTOM">Format Personnalisé</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Capacité max (m³) *
                  </label>
                  <Input
                    type="number"
                    step="0.1"
                    min="1"
                    value={capacityM3}
                    onChange={(e) => setCapacityM3(e.target.value)}
                    required
                    className="text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Charge utile max (kg) *
                  </label>
                  <Input
                    type="number"
                    step="100"
                    min="500"
                    value={maxWeightKg}
                    onChange={(e) => setMaxWeightKg(e.target.value)}
                    required
                    className="text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Port de départ
                  </label>
                  <Input
                    value={departurePort}
                    onChange={(e) => setDeparturePort(e.target.value)}
                    className="text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Port d'arrivée
                  </label>
                  <Input
                    value={arrivalPort}
                    onChange={(e) => setArrivalPort(e.target.value)}
                    className="text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Date de départ estimée (Optionnel)
                </label>
                <Input
                  type="date"
                  value={targetDepartureDate}
                  onChange={(e) => setTargetDepartureDate(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setModalOpen(false)}
                  disabled={submitting}
                  className="text-xs"
                >
                  Annuler
                </Button>
                <Button
                  type="submit"
                  disabled={submitting}
                  className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
                >
                  {submitting ? "Création..." : "Créer le conteneur"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
