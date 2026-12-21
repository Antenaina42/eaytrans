import { Badge } from "@/components/ui/badge";
import {
  CONTAINER_STATUS_META,
  INVOICE_STATUS_META,
  PARCEL_STATUS_META,
  PICKUP_STATUS_META,
  SHIPMENT_STATUS_META,
  USER_ROLE_META,
} from "@/lib/constants";
import type {
  ContainerStatus,
  InvoiceStatus,
  ParcelStatus,
  PickupStatus,
  ShipmentStatus,
  UserRole,
} from "@/types";
import { cn } from "@/lib/utils";

export function ParcelStatusBadge({ status }: { status: ParcelStatus }) {
  const meta = PARCEL_STATUS_META[status] || { label: status, badgeClass: "" };
  return (
    <Badge variant="outline" className={cn("font-medium border", meta.badgeClass)}>
      {meta.label}
    </Badge>
  );
}

export function ContainerStatusBadge({ status }: { status: ContainerStatus }) {
  const meta = CONTAINER_STATUS_META[status] || { label: status, badgeClass: "" };
  return (
    <Badge variant="outline" className={cn("font-medium border", meta.badgeClass)}>
      {meta.label}
    </Badge>
  );
}

export function ShipmentStatusBadge({ status }: { status: ShipmentStatus }) {
  const meta = SHIPMENT_STATUS_META[status] || { label: status, badgeClass: "" };
  return (
    <Badge variant="outline" className={cn("font-medium border", meta.badgeClass)}>
      {meta.label}
    </Badge>
  );
}

export function PickupStatusBadge({ status }: { status: PickupStatus }) {
  const meta = PICKUP_STATUS_META[status] || { label: status, badgeClass: "" };
  return (
    <Badge variant="outline" className={cn("font-medium border", meta.badgeClass)}>
      {meta.label}
    </Badge>
  );
}

export function InvoiceStatusBadge({ status }: { status: InvoiceStatus }) {
  const meta = INVOICE_STATUS_META[status] || { label: status, badgeClass: "" };
  return (
    <Badge variant="outline" className={cn("font-medium border", meta.badgeClass)}>
      {meta.label}
    </Badge>
  );
}

export function UserRoleBadge({ role }: { role: UserRole }) {
  const meta = USER_ROLE_META[role] || { label: role, badgeClass: "" };
  return (
    <Badge variant="outline" className={cn("font-medium border", meta.badgeClass)}>
      {meta.label}
    </Badge>
  );
}

export function DemoBadge({ isDemo }: { isDemo?: boolean }) {
  if (!isDemo) return null;
  return (
    <Badge
      variant="outline"
      className="bg-amber-50 text-amber-800 border-amber-300 text-[10px] uppercase tracking-wider font-semibold"
    >
      Démo
    </Badge>
  );
}

export { ParcelStatusBadge as StatusBadge };
