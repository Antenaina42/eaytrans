import type {
  ContainerStatus,
  ContainerType,
  InvoiceStatus,
  ParcelCategory,
  ParcelStatus,
  PickupStatus,
  ReceptionMode,
  ShipmentStatus,
  UserRole,
} from "@/generated/prisma/enums";

export const PARCEL_STATUS_META: Record<
  ParcelStatus,
  { label: string; badgeClass: string; stepIndex: number; description: string }
> = {
  DECLARED: {
    label: "Déclaré",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
    stepIndex: 0,
    description: "Déclaration enregistrée par le client.",
  },
  PENDING_VALIDATION: {
    label: "En attente de validation",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    stepIndex: 1,
    description: "En cours d'examen par nos équipes logistiques.",
  },
  ACCEPTED: {
    label: "Accepté",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
    stepIndex: 2,
    description: "Colis validé pour la prise en charge.",
  },
  AWAITING_PICKUP: {
    label: "En attente de récupération",
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
    stepIndex: 3,
    description: "Demande d'enlèvement en attente de planification.",
  },
  PICKUP_SCHEDULED: {
    label: "Collecte planifiée",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
    stepIndex: 3,
    description: "Un chauffeur est affecté avec un créneau confirmé.",
  },
  PICKED_UP: {
    label: "Récupéré",
    badgeClass: "bg-cyan-50 text-cyan-700 border-cyan-200",
    stepIndex: 4,
    description: "Colis enlevé et en route vers notre entrepôt français.",
  },
  RECEIVED_AT_WAREHOUSE: {
    label: "Reçu à l'entrepôt",
    badgeClass: "bg-teal-50 text-teal-700 border-teal-200",
    stepIndex: 5,
    description: "Colis réceptionné physiquement dans notre hub.",
  },
  IN_CONTROL: {
    label: "En contrôle",
    badgeClass: "bg-orange-50 text-orange-700 border-orange-200",
    stepIndex: 5,
    description: "Pesée, mesure réelle et vérification de conformité.",
  },
  STORED: {
    label: "Stocké",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    stepIndex: 6,
    description: "Colis contrôlé, mesuré et stocké prêt pour le groupage.",
  },
  ASSIGNED_TO_CONTAINER: {
    label: "Affecté à un conteneur",
    badgeClass: "bg-violet-50 text-violet-700 border-violet-200",
    stepIndex: 7,
    description: "Colis consolidé et affecté à un conteneur maritime.",
  },
  IN_TRANSIT: {
    label: "En cours d'expédition",
    badgeClass: "bg-blue-100 text-blue-800 border-blue-300",
    stepIndex: 8,
    description: "Conteneur expédié en mer vers Madagascar.",
  },
  ARRIVED_MADAGASCAR: {
    label: "Arrivé à Madagascar",
    badgeClass: "bg-purple-50 text-purple-700 border-purple-200",
    stepIndex: 9,
    description: "Conteneur débarqué au port malgache, formalités en cours.",
  },
  AVAILABLE_FOR_PICKUP: {
    label: "Disponible pour retrait",
    badgeClass: "bg-lime-50 text-lime-700 border-lime-200",
    stepIndex: 10,
    description: "Colis dédouané et prêt pour le retrait ou la remise.",
  },
  DELIVERED: {
    label: "Livré",
    badgeClass: "bg-green-100 text-green-800 border-green-300",
    stepIndex: 11,
    description: "Colis remis au destinataire final.",
  },
  REFUSED: {
    label: "Refusé",
    badgeClass: "bg-red-50 text-red-700 border-red-200",
    stepIndex: -1,
    description: "Colis refusé par le service logistique.",
  },
  CANCELLED: {
    label: "Annulé",
    badgeClass: "bg-zinc-100 text-zinc-600 border-zinc-200",
    stepIndex: -1,
    description: "Déclaration annulée.",
  },
};

export const ELIGIBLE_FOR_CONTAINER_STATUSES: ParcelStatus[] = [
  "RECEIVED_AT_WAREHOUSE",
  "IN_CONTROL",
  "STORED",
];

export const RECEPTION_MODE_META: Record<
  ReceptionMode,
  { label: string; shortLabel: string; description: string }
> = {
  HOME_PICKUP: {
    label: "Enlèvement à domicile",
    shortLabel: "Collecte domicile",
    description: "Notre équipe récupère votre colis directement à votre adresse en France.",
  },
  WAREHOUSE_DROP: {
    label: "Dépôt à l'entrepôt",
    shortLabel: "Dépôt entrepôt",
    description: "Déposez directement vos marchandises à notre plateforme logistique.",
  },
};

export const PARCEL_CATEGORY_META: Record<ParcelCategory, string> = {
  ELECTRONICS: "Électronique & Informatique",
  CLOTHING: "Vêtements & Textiles",
  FOOD_NON_PERISHABLE: "Alimentaire non périssable",
  FURNITURE: "Mobilier & Ameublement",
  HOUSEHOLD: "Électroménager & Maison",
  DOCUMENTS: "Documents & Courrier",
  AUTO_PARTS: "Pièces automobiles & Outillage",
  CONSTRUCTION: "Matériaux & Bricolage",
  COSMETICS: "Cosmétiques & Hygiène",
  OTHER: "Autre marchandise",
};

export const PICKUP_STATUS_META: Record<
  PickupStatus,
  { label: string; badgeClass: string; markerColor: string }
> = {
  REQUESTED: {
    label: "Demandée",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    markerColor: "#f59e0b",
  },
  SCHEDULED: {
    label: "Planifiée",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
    markerColor: "#0ea5e9",
  },
  IN_PROGRESS: {
    label: "En cours",
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
    markerColor: "#6366f1",
  },
  COMPLETED: {
    label: "Récupérée",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    markerColor: "#10b981",
  },
  CANCELLED: {
    label: "Annulée",
    badgeClass: "bg-zinc-100 text-zinc-600 border-zinc-200",
    markerColor: "#71717a",
  },
  FAILED: {
    label: "Échec / À replanifier",
    badgeClass: "bg-red-50 text-red-700 border-red-200",
    markerColor: "#ef4444",
  },
};

export const PICKUP_SCHEDULE_STATUS_META: Record<
  "OPEN" | "FULL" | "COMPLETED" | "CANCELLED",
  { label: string; badgeClass: string }
> = {
  OPEN: {
    label: "Ouvert aux réservations",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  FULL: {
    label: "Complet",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
  },
  COMPLETED: {
    label: "Effectué",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
  },
  CANCELLED: {
    label: "Annulé",
    badgeClass: "bg-red-50 text-red-700 border-red-200",
  },
};

export const CONTAINER_TYPE_META: Record<
  ContainerType,
  {
    label: string;
    defaultCapacityM3: number;
    defaultMaxWeightKg: number;
    innerLengthCm: number;
    innerWidthCm: number;
    innerHeightCm: number;
  }
> = {
  TWENTY_FT: {
    label: "20 pieds Standard",
    defaultCapacityM3: 33.2,
    defaultMaxWeightKg: 21700,
    innerLengthCm: 589,
    innerWidthCm: 235,
    innerHeightCm: 239,
  },
  FORTY_FT: {
    label: "40 pieds Standard",
    defaultCapacityM3: 67.7,
    defaultMaxWeightKg: 26680,
    innerLengthCm: 1203,
    innerWidthCm: 235,
    innerHeightCm: 239,
  },
  FORTY_FT_HC: {
    label: "40 pieds High Cube",
    defaultCapacityM3: 76.3,
    defaultMaxWeightKg: 26580,
    innerLengthCm: 1203,
    innerWidthCm: 235,
    innerHeightCm: 269,
  },
  CUSTOM: {
    label: "Format personnalisé",
    defaultCapacityM3: 30,
    defaultMaxWeightKg: 18000,
    innerLengthCm: 550,
    innerWidthCm: 230,
    innerHeightCm: 235,
  },
};

export const CONTAINER_STATUS_META: Record<
  ContainerStatus,
  { label: string; badgeClass: string }
> = {
  CREATED: { label: "Ouvert / En préparation", badgeClass: "bg-slate-100 text-slate-700 border-slate-200" },
  LOADING: { label: "Chargement en cours", badgeClass: "bg-sky-50 text-sky-700 border-sky-200" },
  FULL: { label: "Complet", badgeClass: "bg-orange-50 text-orange-700 border-orange-200" },
  LOCKED: { label: "Clôturé & Verrouillé", badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  READY_TO_SHIP: { label: "Prêt pour expédition", badgeClass: "bg-violet-50 text-violet-700 border-violet-200" },
  SHIPPED: { label: "Expédié", badgeClass: "bg-blue-100 text-blue-800 border-blue-200" },
  IN_TRANSIT: { label: "En transit maritime", badgeClass: "bg-cyan-50 text-cyan-800 border-cyan-200" },
  ARRIVED: { label: "Arrivé à Madagascar", badgeClass: "bg-purple-50 text-purple-700 border-purple-200" },
  COMPLETED: { label: "Terminé", badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200" },
};

export const SHIPMENT_STATUS_META: Record<
  ShipmentStatus,
  { label: string; badgeClass: string; order: number }
> = {
  PREPARATION: { label: "En préparation", badgeClass: "bg-slate-100 text-slate-700 border-slate-200", order: 1 },
  AWAITING_LOADING: { label: "En attente de chargement", badgeClass: "bg-amber-50 text-amber-700 border-amber-200", order: 2 },
  LOADING: { label: "Chargement en cours", badgeClass: "bg-sky-50 text-sky-700 border-sky-200", order: 3 },
  READY_TO_SHIP: { label: "Prêt à expédier", badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200", order: 4 },
  SHIPPED: { label: "Expédié", badgeClass: "bg-blue-100 text-blue-800 border-blue-200", order: 5 },
  IN_TRANSIT: { label: "En transit maritime", badgeClass: "bg-cyan-50 text-cyan-800 border-cyan-200", order: 6 },
  ARRIVED_PORT: { label: "Arrivé au port de Madagascar", badgeClass: "bg-violet-50 text-violet-700 border-violet-200", order: 7 },
  CUSTOMS: { label: "En formalités douanières", badgeClass: "bg-orange-50 text-orange-700 border-orange-200", order: 8 },
  AVAILABLE_MADAGASCAR: { label: "Disponible à Madagascar", badgeClass: "bg-lime-50 text-lime-700 border-lime-200", order: 9 },
  DELIVERING: { label: "Livraison en cours", badgeClass: "bg-teal-50 text-teal-700 border-teal-200", order: 10 },
  COMPLETED: { label: "Terminé", badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200", order: 11 },
};

export const USER_ROLE_META: Record<
  UserRole,
  { label: string; badgeClass: string; isStaff: boolean }
> = {
  SUPER_ADMIN: { label: "Super Administrateur", badgeClass: "bg-rose-50 text-rose-700 border-rose-200", isStaff: true },
  ADMIN: { label: "Administrateur", badgeClass: "bg-navy-50 bg-blue-50 text-blue-800 border-blue-200", isStaff: true },
  RECEPTION_AGENT: { label: "Agent de réception", badgeClass: "bg-teal-50 text-teal-700 border-teal-200", isStaff: true },
  LOGISTICS_AGENT: { label: "Agent logistique", badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200", isStaff: true },
  COLLECTION_AGENT: { label: "Agent de collecte", badgeClass: "bg-amber-50 text-amber-700 border-amber-200", isStaff: true },
  ACCOUNTANT: { label: "Comptable", badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200", isStaff: true },
  CLIENT: { label: "Client", badgeClass: "bg-slate-100 text-slate-700 border-slate-200", isStaff: false },
};

export const INVOICE_STATUS_META: Record<
  InvoiceStatus,
  { label: string; badgeClass: string }
> = {
  DRAFT: { label: "Brouillon", badgeClass: "bg-slate-100 text-slate-700 border-slate-200" },
  SENT: { label: "Envoyée", badgeClass: "bg-sky-50 text-sky-700 border-sky-200" },
  PAID: { label: "Payée", badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  PARTIALLY_PAID: { label: "Partiellement payée", badgeClass: "bg-amber-50 text-amber-700 border-amber-200" },
  OVERDUE: { label: "En retard", badgeClass: "bg-red-50 text-red-700 border-red-200" },
  CANCELLED: { label: "Annulée", badgeClass: "bg-zinc-100 text-zinc-600 border-zinc-200" },
};

export const PARCEL_TIMELINE_STEPS: { status: ParcelStatus; label: string }[] = [
  { status: "DECLARED", label: "Déclaration" },
  { status: "ACCEPTED", label: "Validation" },
  { status: "PICKED_UP", label: "Récupération / Dépôt" },
  { status: "RECEIVED_AT_WAREHOUSE", label: "Réception entrepôt" },
  { status: "STORED", label: "Contrôle & Stockage" },
  { status: "ASSIGNED_TO_CONTAINER", label: "Affectation conteneur" },
  { status: "IN_TRANSIT", label: "Transport maritime" },
  { status: "ARRIVED_MADAGASCAR", label: "Arrivée Madagascar" },
  { status: "AVAILABLE_FOR_PICKUP", label: "Disponibilité" },
  { status: "DELIVERED", label: "Livraison finale" },
];

export const PICKUP_TIME_SLOTS = [
  "08:00 - 10:00",
  "10:00 - 12:00",
  "14:00 - 16:00",
  "16:00 - 18:00",
];
