import type { UserRole } from "@/generated/prisma/enums";

export type AppPermission =
  | "dashboard:view"
  | "clients:read"
  | "clients:write"
  | "parcels:read"
  | "parcels:write"
  | "parcels:validate"
  | "pickups:read"
  | "pickups:write"
  | "warehouse:read"
  | "warehouse:write"
  | "containers:read"
  | "containers:write"
  | "containers:lock"
  | "shipments:read"
  | "shipments:write"
  | "finances:read"
  | "finances:write"
  | "documents:read"
  | "documents:write"
  | "notifications:read"
  | "notifications:write"
  | "users:read"
  | "users:write"
  | "settings:read"
  | "settings:write"
  | "logs:read";

export const ALL_PERMISSIONS: {
  code: AppPermission;
  name: string;
  module: string;
}[] = [
  { code: "dashboard:view", name: "Voir le tableau de bord admin", module: "Dashboard" },
  { code: "clients:read", name: "Consulter les clients", module: "Clients" },
  { code: "clients:write", name: "Créer / modifier / désactiver des clients", module: "Clients" },
  { code: "parcels:read", name: "Consulter tous les colis", module: "Colis" },
  { code: "parcels:write", name: "Modifier les colis et dimensions", module: "Colis" },
  { code: "parcels:validate", name: "Accepter / refuser des colis", module: "Colis" },
  { code: "pickups:read", name: "Consulter les demandes de collecte", module: "Collectes" },
  { code: "pickups:write", name: "Planifier et affecter les collectes", module: "Collectes" },
  { code: "warehouse:read", name: "Consulter les réceptions entrepôt", module: "Entrepôt" },
  { code: "warehouse:write", name: "Enregistrer les réceptions et emplacements", module: "Entrepôt" },
  { code: "containers:read", name: "Consulter les conteneurs", module: "Conteneurs" },
  { code: "containers:write", name: "Créer conteneurs et affecter colis", module: "Conteneurs" },
  { code: "containers:lock", name: "Clôturer et verrouiller un conteneur", module: "Conteneurs" },
  { code: "shipments:read", name: "Consulter les expéditions", module: "Expéditions" },
  { code: "shipments:write", name: "Gérer le suivi des expéditions", module: "Expéditions" },
  { code: "finances:read", name: "Consulter factures, devis et tarifs", module: "Finances" },
  { code: "finances:write", name: "Créer factures, paiements et tarifs", module: "Finances" },
  { code: "documents:read", name: "Consulter et télécharger les documents", module: "Documents" },
  { code: "documents:write", name: "Générer et téléverser des documents", module: "Documents" },
  { code: "notifications:read", name: "Consulter les notifications", module: "Notifications" },
  { code: "notifications:write", name: "Envoyer des notifications", module: "Notifications" },
  { code: "users:read", name: "Consulter les utilisateurs et rôles", module: "Utilisateurs" },
  { code: "users:write", name: "Créer et gérer les utilisateurs", module: "Utilisateurs" },
  { code: "settings:read", name: "Consulter les paramètres", module: "Paramètres" },
  { code: "settings:write", name: "Modifier la configuration globale", module: "Paramètres" },
  { code: "logs:read", name: "Consulter le journal d'activité et sauvegardes", module: "Journal" },
];

export const ROLE_PERMISSIONS_MAP: Record<UserRole, AppPermission[]> = {
  SUPER_ADMIN: ALL_PERMISSIONS.map((p) => p.code),
  ADMIN: [
    "dashboard:view",
    "clients:read",
    "clients:write",
    "parcels:read",
    "parcels:write",
    "parcels:validate",
    "pickups:read",
    "pickups:write",
    "warehouse:read",
    "warehouse:write",
    "containers:read",
    "containers:write",
    "containers:lock",
    "shipments:read",
    "shipments:write",
    "finances:read",
    "finances:write",
    "documents:read",
    "documents:write",
    "notifications:read",
    "notifications:write",
    "users:read",
    "settings:read",
    "settings:write",
    "logs:read",
  ],
  RECEPTION_AGENT: [
    "dashboard:view",
    "clients:read",
    "parcels:read",
    "parcels:write",
    "parcels:validate",
    "warehouse:read",
    "warehouse:write",
    "documents:read",
    "documents:write",
    "notifications:read",
  ],
  LOGISTICS_AGENT: [
    "dashboard:view",
    "clients:read",
    "parcels:read",
    "parcels:write",
    "parcels:validate",
    "warehouse:read",
    "containers:read",
    "containers:write",
    "containers:lock",
    "shipments:read",
    "shipments:write",
    "documents:read",
    "documents:write",
    "notifications:read",
  ],
  COLLECTION_AGENT: [
    "dashboard:view",
    "clients:read",
    "parcels:read",
    "pickups:read",
    "pickups:write",
    "documents:read",
    "notifications:read",
  ],
  ACCOUNTANT: [
    "dashboard:view",
    "clients:read",
    "parcels:read",
    "finances:read",
    "finances:write",
    "documents:read",
    "documents:write",
    "notifications:read",
  ],
  CLIENT: [],
};

export const STAFF_ROLES: UserRole[] = [
  "SUPER_ADMIN",
  "ADMIN",
  "RECEPTION_AGENT",
  "LOGISTICS_AGENT",
  "COLLECTION_AGENT",
  "ACCOUNTANT",
];

export function isStaffRole(role?: string | null): boolean {
  if (!role) return false;
  return STAFF_ROLES.includes(role as UserRole);
}

export function hasPermission(
  role: string | null | undefined,
  permission: AppPermission,
  customPermissions?: string[]
): boolean {
  if (!role) return false;
  if (role === "SUPER_ADMIN") return true;
  if (customPermissions && customPermissions.length > 0) {
    return customPermissions.includes(permission);
  }
  const perms = ROLE_PERMISSIONS_MAP[role as UserRole];
  return perms ? perms.includes(permission) : false;
}
