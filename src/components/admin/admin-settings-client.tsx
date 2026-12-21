"use client";

import { useState } from "react";
import {
  Settings,
  Building2,
  Bell,
  Sliders,
  FileText,
  Save,
  CheckCircle2,
  AlertTriangle,
  Mail,
  MessageSquare,
  Smartphone,
  Anchor,
  Clock,
  Warehouse,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";

interface SettingsClientProps {
  initialData: {
    settings: any;
    warehouses: any[];
    docTemplates: any[];
    containerTemplates: any[];
    channels: any;
  };
}

export function AdminSettingsClient({ initialData }: SettingsClientProps) {
  const [activeTab, setActiveTab] = useState<"company" | "alerts" | "channels" | "docs">("company");
  const [settings, setSettings] = useState(initialData.settings || {});
  const [docTemplates, setDocTemplates] = useState(initialData.docTemplates || []);
  const [channels, setChannels] = useState(initialData.channels || {});

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Company fields
  const [companyName, setCompanyName] = useState(settings.companyName || "Exportation Plateforme");
  const [email, setEmail] = useState(settings.email || "contact@exportation-plateforme.com");
  const [phone, setPhone] = useState(settings.phone || "+33 1 48 00 00 00");
  const [whatsapp, setWhatsapp] = useState(settings.whatsapp || "+33 6 00 00 00 00");
  const [address, setAddress] = useState(settings.address || "12 Rue de la Logistique");
  const [city, setCity] = useState(settings.city || "Le Havre");
  const [postalCode, setPostalCode] = useState(settings.postalCode || "76600");
  const [country, setCountry] = useState(settings.country || "France");
  const [registrationNumber, setRegistrationNumber] = useState(settings.registrationNumber || "912 345 678 00012");
  const [vatNumber, setVatNumber] = useState(settings.vatNumber || "FR 12 912345678");
  const [defaultDeparturePort, setDefaultDeparturePort] = useState(settings.defaultDeparturePort || "Port du Havre (FRLEH)");
  const [defaultArrivalPort, setDefaultArrivalPort] = useState(settings.defaultArrivalPort || "Port de Toamasina (MGTMM)");
  const [warehouseOpeningHours, setWarehouseOpeningHours] = useState(settings.warehouseOpeningHours || "Du Lundi au Vendredi de 8h30 à 18h00");
  const [warehouseAddress, setWarehouseAddress] = useState(settings.warehouseAddress || "Hangar B, Zone Portuaire, 76600 Le Havre");
  const [dropOffInstructions, setDropOffInstructions] = useState(settings.dropOffInstructions || "Présenter la référence colis à l'accueil du quai de déchargement n°4.");

  // Alerts
  const [alert50, setAlert50] = useState(settings.containerAlertThreshold50 !== false);
  const [alert75, setAlert75] = useState(settings.containerAlertThreshold75 !== false);
  const [alert90, setAlert90] = useState(settings.containerAlertThreshold90 !== false);

  // Channels
  const [emailEnabled, setEmailEnabled] = useState(settings.emailProviderEnabled === true);
  const [whatsappEnabled, setWhatsappEnabled] = useState(settings.whatsappProviderEnabled === true);
  const [smsEnabled, setSmsEnabled] = useState(settings.smsProviderEnabled === true);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName,
          email,
          phone,
          whatsapp,
          address,
          city,
          postalCode,
          country,
          registrationNumber,
          vatNumber,
          defaultDeparturePort,
          defaultArrivalPort,
          warehouseOpeningHours,
          warehouseAddress,
          dropOffInstructions,
          containerAlertThreshold50: alert50,
          containerAlertThreshold75: alert75,
          containerAlertThreshold90: alert90,
          emailProviderEnabled: emailEnabled,
          whatsappProviderEnabled: whatsappEnabled,
          smsProviderEnabled: smsEnabled,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Erreur lors de la sauvegarde");
      }

      setSettings(data);
      setSuccessMsg("Paramètres sauvegardés avec succès !");
      setTimeout(() => setSuccessMsg(""), 3500);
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
            Paramètres de la Plateforme
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Coordonnées légales, ports par défaut, alertes conteneurs et passerelles de communication.
          </p>
        </div>

        <Button
          onClick={handleSaveSettings}
          disabled={submitting}
          className="bg-blue-600 hover:bg-blue-700 text-white gap-2 text-sm shadow-sm"
        >
          <Save className="w-4 h-4" />
          {submitting ? "Sauvegarde..." : "Enregistrer les modifications"}
        </Button>
      </div>

      {/* Notifications */}
      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-50 text-rose-700 text-xs border border-rose-200 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          {errorMsg}
        </div>
      )}

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 text-emerald-700 text-xs border border-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {successMsg}
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-6">
        <button
          onClick={() => setActiveTab("company")}
          className={`pb-3 text-sm font-semibold transition-colors flex items-center gap-2 border-b-2 ${
            activeTab === "company"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Building2 className="w-4 h-4" /> Coordonnées & Logistique
        </button>

        <button
          onClick={() => setActiveTab("alerts")}
          className={`pb-3 text-sm font-semibold transition-colors flex items-center gap-2 border-b-2 ${
            activeTab === "alerts"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Sliders className="w-4 h-4" /> Seuils Conteneurs
        </button>

        <button
          onClick={() => setActiveTab("channels")}
          className={`pb-3 text-sm font-semibold transition-colors flex items-center gap-2 border-b-2 ${
            activeTab === "channels"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Bell className="w-4 h-4" /> Passerelles de Notification
        </button>

        <button
          onClick={() => setActiveTab("docs")}
          className={`pb-3 text-sm font-semibold transition-colors flex items-center gap-2 border-b-2 ${
            activeTab === "docs"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <FileText className="w-4 h-4" /> Modèles de Documents
        </button>
      </div>

      {/* TAB 1: COMPANY & LOGISTICS */}
      {activeTab === "company" && (
        <form onSubmit={handleSaveSettings} className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-base pb-3 border-b border-slate-100 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-blue-600" />
              Identité de l'Entreprise
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Raison sociale *
                </label>
                <Input
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  required
                  className="text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Email de contact officiel *
                </label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Téléphone principal
                </label>
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Ligne WhatsApp support client
                </label>
                <Input
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  N° SIRET / RCS
                </label>
                <Input
                  value={registrationNumber}
                  onChange={(e) => setRegistrationNumber(e.target.value)}
                  className="text-xs font-mono"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  N° TVA Intracommunautaire
                </label>
                <Input
                  value={vatNumber}
                  onChange={(e) => setVatNumber(e.target.value)}
                  className="text-xs font-mono"
                />
              </div>
            </div>
          </div>

          {/* Logistics Ports & Warehouse info */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-base pb-3 border-b border-slate-100 flex items-center gap-2">
              <Anchor className="w-5 h-5 text-blue-600" />
              Paramètres Maritimes & Dépôt Entrepôt
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Port de départ par défaut (France)
                </label>
                <Input
                  value={defaultDeparturePort}
                  onChange={(e) => setDefaultDeparturePort(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Port d'arrivée par défaut (Madagascar)
                </label>
                <Input
                  value={defaultArrivalPort}
                  onChange={(e) => setDefaultArrivalPort(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Adresse principale de dépôt entrepôt
                </label>
                <Input
                  value={warehouseAddress}
                  onChange={(e) => setWarehouseAddress(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Horaires d'ouverture pour les dépôts
                </label>
                <Input
                  value={warehouseOpeningHours}
                  onChange={(e) => setWarehouseOpeningHours(e.target.value)}
                  className="text-xs"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Consignes communiquées aux clients pour le dépôt direct
              </label>
              <textarea
                value={dropOffInstructions}
                onChange={(e) => setDropOffInstructions(e.target.value)}
                rows={2}
                className="w-full text-xs border border-slate-200 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
              />
            </div>
          </div>
        </form>
      )}

      {/* TAB 2: ALERTS & THRESHOLDS */}
      {activeTab === "alerts" && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5">
          <h3 className="font-bold text-slate-900 text-base pb-3 border-b border-slate-100 flex items-center gap-2">
            <Sliders className="w-5 h-5 text-blue-600" />
            Seuils d'Alerte de Remplissage des Conteneurs
          </h3>
          <p className="text-xs text-slate-500">
            Dès qu'un conteneur atteint l'un de ces seuils lors de l'affectation des colis,
            des notifications automatiques sont transmises à l'équipe logistique pour planifier la fermeture du lot.
          </p>

          <div className="space-y-4 pt-2">
            <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200">
              <div>
                <div className="font-semibold text-slate-900 text-sm">Alerte 50% de volume</div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Notification informative : le conteneur a franchi la moitié de sa capacité.
                </p>
              </div>
              <input
                type="checkbox"
                checked={alert50}
                onChange={(e) => setAlert50(e.target.checked)}
                className="w-5 h-5 accent-blue-600"
              />
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200">
              <div>
                <div className="font-semibold text-slate-900 text-sm">Alerte 75% de volume</div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Notification d'anticipation : début de la préparation du dossier douanier et du fret maritime.
                </p>
              </div>
              <input
                type="checkbox"
                checked={alert75}
                onChange={(e) => setAlert75(e.target.checked)}
                className="w-5 h-5 accent-blue-600"
              />
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200">
              <div>
                <div className="font-semibold text-slate-900 text-sm">Alerte 90% de volume (Presque plein)</div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Alerte prioritaire : bloquer l'ajout de colis volumineux et programmer le scellement.
                </p>
              </div>
              <input
                type="checkbox"
                checked={alert90}
                onChange={(e) => setAlert90(e.target.checked)}
                className="w-5 h-5 accent-blue-600"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CHANNELS */}
      {activeTab === "channels" && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5">
          <h3 className="font-bold text-slate-900 text-base pb-3 border-b border-slate-100 flex items-center gap-2">
            <Bell className="w-5 h-5 text-blue-600" />
            Canaux de Diffusion des Notifications
          </h3>
          <p className="text-xs text-slate-500">
            Configurez les canaux utilisés pour alerter les clients à chaque étape clé (validation colis, collecte, réception, embarquement conteneur, arrivée Madagascar).
          </p>

          <div className="space-y-4 pt-2">
            <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-semibold text-slate-900 text-sm">Notifications par Email (SMTP / Resend)</div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Envoi automatique des confirmations, reçus et factures PDF.
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={emailEnabled}
                onChange={(e) => setEmailEnabled(e.target.checked)}
                className="w-5 h-5 accent-blue-600"
              />
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-semibold text-slate-900 text-sm">Notifications WhatsApp (Twilio / Meta API)</div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Messages instantanés aux clients en France et à Madagascar avec lien de tracking.
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={whatsappEnabled}
                onChange={(e) => setWhatsappEnabled(e.target.checked)}
                className="w-5 h-5 accent-blue-600"
              />
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-semibold text-slate-900 text-sm">Notifications par SMS</div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Alertes SMS prioritaires lors de la mise à disposition du colis à Toamasina ou Antananarivo.
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={smsEnabled}
                onChange={(e) => setSmsEnabled(e.target.checked)}
                className="w-5 h-5 accent-blue-600"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: DOC TEMPLATES */}
      {activeTab === "docs" && (
        <div className="space-y-4">
          {docTemplates.map((tpl: any) => (
            <div key={tpl.id} className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-600" />
                  <h4 className="font-bold text-slate-900 text-sm">{tpl.name}</h4>
                  <Badge variant="outline" className="text-xs font-mono">
                    {tpl.type}
                  </Badge>
                </div>
                <Badge
                  variant={tpl.isActive ? "default" : "secondary"}
                  className="text-xs"
                >
                  {tpl.isActive ? "Actif" : "Inactif"}
                </Badge>
              </div>

              <div className="mt-3 text-xs text-slate-600 space-y-2">
                {tpl.legalMentions && (
                  <div>
                    <span className="font-semibold text-slate-700 block">Mentions légales de pied de page :</span>
                    <p className="text-slate-500 italic mt-0.5">{tpl.legalMentions}</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
