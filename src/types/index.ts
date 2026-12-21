import type {
  ContainerStatus,
  ContainerType,
  InvoiceStatus,
  NotificationType,
  ParcelCategory,
  ParcelStatus,
  PickupStatus,
  ReceptionMode,
  ShipmentStatus,
  UserRole,
} from "@/generated/prisma/enums";

export interface SessionUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  clientProfileId?: string | null;
  permissions: string[];
}

export interface ContainerFillMetrics {
  capacityM3: number;
  maxWeightKg: number;
  usedVolumeM3: number;
  usedWeightKg: number;
  remainingVolumeM3: number;
  remainingWeightKg: number;
  volumeFillPercent: number;
  weightFillPercent: number;
  parcelCount: number;
  limitingFactor: "VOLUME" | "WEIGHT" | "BALANCED";
  activeAlerts: {
    level: "INFO" | "WARNING" | "CRITICAL" | "WEIGHT_WARNING";
    threshold?: number;
    message: string;
  }[];
}

export interface SerializedParcel {
  id: string;
  reference: string;
  clientProfileId: string;
  name: string;
  description: string | null;
  category: ParcelCategory;
  quantity: number;
  declaredValue: number | null;
  declaredCurrency: string;
  comment: string | null;
  isDemo: boolean;
  lengthCm: number | null;
  widthCm: number | null;
  heightCm: number | null;
  weightKg: number | null;
  volumeM3: number | null;
  actualLengthCm: number | null;
  actualWidthCm: number | null;
  actualHeightCm: number | null;
  actualWeightKg: number | null;
  actualVolumeM3: number | null;
  receptionMode: ReceptionMode;
  status: ParcelStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ContainerParcelItem {
  id: string;
  containerId: string;
  parcelId: string;
  volumeM3: number;
  weightKg: number;
  assignedAt: string;
  parcel: {
    id: string;
    reference: string;
    name: string;
    category: ParcelCategory;
    status: ParcelStatus;
    clientProfile: {
      clientRef: string;
      companyName: string | null;
      user: {
        firstName: string;
        lastName: string;
        email: string;
      };
    };
  };
}

export interface SerializedContainer {
  id: string;
  containerNumber: string;
  type: ContainerType;
  customTypeName: string | null;
  capacityM3: number;
  maxWeightKg: number;
  innerLengthCm: number | null;
  innerWidthCm: number | null;
  innerHeightCm: number | null;
  usedVolumeM3: number;
  usedWeightKg: number;
  departurePort: string | null;
  arrivalPort: string | null;
  shippingCompany: string | null;
  bookingReference: string | null;
  plannedDepartureDate: string | null;
  plannedArrivalDate: string | null;
  actualDepartureDate: string | null;
  actualArrivalDate: string | null;
  status: ContainerStatus;
  isLocked: boolean;
  lockedAt: string | null;
  manifestGeneratedAt: string | null;
  isDemo: boolean;
  alertThreshold50: boolean;
  alertThreshold75: boolean;
  alertThreshold90: boolean;
  alertThresholds: number[];
  createdAt: string;
  updatedAt: string;
  metrics: ContainerFillMetrics;
}

export interface SerializedNotification {
  id: string;
  type: NotificationType;
  channel: string;
  title: string;
  message: string;
  link: string | null;
  isRead: boolean;
  createdAt: string;
}

export type {
  ContainerStatus,
  ContainerType,
  InvoiceStatus,
  NotificationType,
  ParcelCategory,
  ParcelStatus,
  PickupStatus,
  ReceptionMode,
  ShipmentStatus,
  UserRole,
};
