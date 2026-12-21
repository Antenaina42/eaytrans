-- ============================================
-- EXPORTATION PLATEFORME (eaytrans) - Dump MySQL Hostinger
-- Base de donnees cible : u697568943_eay
-- Utilisateur MySQL    : u697568943_eay
-- URL Temporaire       : https://visual-dimgray-yak-77.hostingersite.com/
-- Genere le            : 2026-12-21T19:55:27.312Z
-- ============================================

SET NAMES utf8mb4;
SET TIME_ZONE = "+00:00";
SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET FOREIGN_KEY_CHECKS = 0;

-- Suppression propre avant re-importation dans phpMyAdmin
DROP TABLE IF EXISTS `company_settings`;
DROP TABLE IF EXISTS `document_templates`;
DROP TABLE IF EXISTS `activity_logs`;
DROP TABLE IF EXISTS `contact_messages`;
DROP TABLE IF EXISTS `notifications`;
DROP TABLE IF EXISTS `exchange_rates`;
DROP TABLE IF EXISTS `payments`;
DROP TABLE IF EXISTS `quote_items`;
DROP TABLE IF EXISTS `quotes`;
DROP TABLE IF EXISTS `invoice_items`;
DROP TABLE IF EXISTS `invoices`;
DROP TABLE IF EXISTS `tariffs`;
DROP TABLE IF EXISTS `shipment_timeline`;
DROP TABLE IF EXISTS `shipment_documents`;
DROP TABLE IF EXISTS `shipments`;
DROP TABLE IF EXISTS `container_parcels`;
DROP TABLE IF EXISTS `containers`;
DROP TABLE IF EXISTS `container_templates`;
DROP TABLE IF EXISTS `reception_photos`;
DROP TABLE IF EXISTS `warehouse_receptions`;
DROP TABLE IF EXISTS `warehouse_locations`;
DROP TABLE IF EXISTS `warehouses`;
DROP TABLE IF EXISTS `pickup_schedules`;
DROP TABLE IF EXISTS `pickup_assignments`;
DROP TABLE IF EXISTS `pickup_requests`;
DROP TABLE IF EXISTS `parcel_status_history`;
DROP TABLE IF EXISTS `parcel_photos`;
DROP TABLE IF EXISTS `parcels`;
DROP TABLE IF EXISTS `client_profiles`;
DROP TABLE IF EXISTS `verification_tokens`;
DROP TABLE IF EXISTS `sessions`;
DROP TABLE IF EXISTS `accounts`;
DROP TABLE IF EXISTS `users`;
DROP TABLE IF EXISTS `role_permissions`;
DROP TABLE IF EXISTS `permissions`;
DROP TABLE IF EXISTS `roles`;

-- Creation des tables, index et cles etrangeres
-- CreateTable
CREATE TABLE `roles` (
    `id` VARCHAR(191) NOT NULL,
    `code` ENUM('SUPER_ADMIN', 'ADMIN', 'RECEPTION_AGENT', 'LOGISTICS_AGENT', 'COLLECTION_AGENT', 'ACCOUNTANT', 'CLIENT') NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `description` VARCHAR(191) NULL,
    `isSystem` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `roles_code_key`(`code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `permissions` (
    `id` VARCHAR(191) NOT NULL,
    `code` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `module` VARCHAR(191) NOT NULL,
    `description` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `permissions_code_key`(`code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `role_permissions` (
    `id` VARCHAR(191) NOT NULL,
    `roleId` VARCHAR(191) NOT NULL,
    `permissionId` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `role_permissions_roleId_permissionId_key`(`roleId`, `permissionId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `users` (
    `id` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `emailVerified` DATETIME(3) NULL,
    `password` VARCHAR(191) NULL,
    `firstName` VARCHAR(191) NOT NULL,
    `lastName` VARCHAR(191) NOT NULL,
    `phone` VARCHAR(191) NULL,
    `avatar` VARCHAR(191) NULL,
    `role` ENUM('SUPER_ADMIN', 'ADMIN', 'RECEPTION_AGENT', 'LOGISTICS_AGENT', 'COLLECTION_AGENT', 'ACCOUNTANT', 'CLIENT') NOT NULL DEFAULT 'CLIENT',
    `roleId` VARCHAR(191) NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `isDemo` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `users_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `accounts` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `type` VARCHAR(191) NOT NULL,
    `provider` VARCHAR(191) NOT NULL,
    `providerAccountId` VARCHAR(191) NOT NULL,
    `refresh_token` TEXT NULL,
    `access_token` TEXT NULL,
    `expires_at` INTEGER NULL,
    `token_type` VARCHAR(191) NULL,
    `scope` VARCHAR(191) NULL,
    `id_token` TEXT NULL,
    `session_state` VARCHAR(191) NULL,

    UNIQUE INDEX `accounts_provider_providerAccountId_key`(`provider`, `providerAccountId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sessions` (
    `id` VARCHAR(191) NOT NULL,
    `sessionToken` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `expires` DATETIME(3) NOT NULL,

    UNIQUE INDEX `sessions_sessionToken_key`(`sessionToken`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `verification_tokens` (
    `identifier` VARCHAR(191) NOT NULL,
    `token` VARCHAR(191) NOT NULL,
    `expires` DATETIME(3) NOT NULL,

    UNIQUE INDEX `verification_tokens_token_key`(`token`),
    UNIQUE INDEX `verification_tokens_identifier_token_key`(`identifier`, `token`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `client_profiles` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `companyName` VARCHAR(191) NULL,
    `address` VARCHAR(191) NULL,
    `address2` VARCHAR(191) NULL,
    `city` VARCHAR(191) NULL,
    `postalCode` VARCHAR(191) NULL,
    `country` VARCHAR(191) NOT NULL DEFAULT 'France',
    `notes` TEXT NULL,
    `clientRef` VARCHAR(191) NOT NULL,
    `gdprConsentAt` DATETIME(3) NULL,
    `gdprMarketingConsent` BOOLEAN NOT NULL DEFAULT false,
    `isDemo` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `client_profiles_userId_key`(`userId`),
    UNIQUE INDEX `client_profiles_clientRef_key`(`clientRef`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `parcels` (
    `id` VARCHAR(191) NOT NULL,
    `reference` VARCHAR(191) NOT NULL,
    `clientProfileId` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `description` TEXT NULL,
    `category` ENUM('ELECTRONICS', 'CLOTHING', 'FOOD_NON_PERISHABLE', 'FURNITURE', 'HOUSEHOLD', 'DOCUMENTS', 'AUTO_PARTS', 'CONSTRUCTION', 'COSMETICS', 'OTHER') NOT NULL DEFAULT 'OTHER',
    `quantity` INTEGER NOT NULL DEFAULT 1,
    `declaredValue` DECIMAL(12, 2) NULL,
    `declaredCurrency` VARCHAR(191) NOT NULL DEFAULT 'EUR',
    `comment` TEXT NULL,
    `isDemo` BOOLEAN NOT NULL DEFAULT false,
    `lengthCm` DECIMAL(10, 2) NULL,
    `widthCm` DECIMAL(10, 2) NULL,
    `heightCm` DECIMAL(10, 2) NULL,
    `weightKg` DECIMAL(10, 3) NULL,
    `volumeM3` DECIMAL(10, 6) NULL,
    `actualLengthCm` DECIMAL(10, 2) NULL,
    `actualWidthCm` DECIMAL(10, 2) NULL,
    `actualHeightCm` DECIMAL(10, 2) NULL,
    `actualWeightKg` DECIMAL(10, 3) NULL,
    `actualVolumeM3` DECIMAL(10, 6) NULL,
    `receptionMode` ENUM('HOME_PICKUP', 'WAREHOUSE_DROP') NOT NULL,
    `status` ENUM('DECLARED', 'PENDING_VALIDATION', 'ACCEPTED', 'REFUSED', 'AWAITING_PICKUP', 'PICKUP_SCHEDULED', 'PICKED_UP', 'RECEIVED_AT_WAREHOUSE', 'IN_CONTROL', 'STORED', 'ASSIGNED_TO_CONTAINER', 'IN_TRANSIT', 'ARRIVED_MADAGASCAR', 'AVAILABLE_FOR_PICKUP', 'DELIVERED', 'CANCELLED') NOT NULL DEFAULT 'DECLARED',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `parcels_reference_key`(`reference`),
    INDEX `parcels_clientProfileId_idx`(`clientProfileId`),
    INDEX `parcels_status_idx`(`status`),
    INDEX `parcels_reference_idx`(`reference`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `parcel_photos` (
    `id` VARCHAR(191) NOT NULL,
    `parcelId` VARCHAR(191) NOT NULL,
    `url` VARCHAR(191) NOT NULL,
    `caption` VARCHAR(191) NULL,
    `isAdmin` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `parcel_status_history` (
    `id` VARCHAR(191) NOT NULL,
    `parcelId` VARCHAR(191) NOT NULL,
    `status` ENUM('DECLARED', 'PENDING_VALIDATION', 'ACCEPTED', 'REFUSED', 'AWAITING_PICKUP', 'PICKUP_SCHEDULED', 'PICKED_UP', 'RECEIVED_AT_WAREHOUSE', 'IN_CONTROL', 'STORED', 'ASSIGNED_TO_CONTAINER', 'IN_TRANSIT', 'ARRIVED_MADAGASCAR', 'AVAILABLE_FOR_PICKUP', 'DELIVERED', 'CANCELLED') NOT NULL,
    `comment` VARCHAR(191) NULL,
    `agentId` VARCHAR(191) NULL,
    `agentName` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `parcel_status_history_parcelId_idx`(`parcelId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `pickup_requests` (
    `id` VARCHAR(191) NOT NULL,
    `parcelId` VARCHAR(191) NOT NULL,
    `address` VARCHAR(191) NOT NULL,
    `address2` VARCHAR(191) NULL,
    `postalCode` VARCHAR(191) NOT NULL,
    `city` VARCHAR(191) NOT NULL,
    `country` VARCHAR(191) NOT NULL DEFAULT 'France',
    `contactName` VARCHAR(191) NOT NULL,
    `contactPhone` VARCHAR(191) NOT NULL,
    `accessInstructions` TEXT NULL,
    `preferredDate` DATETIME(3) NULL,
    `preferredSlot` VARCHAR(191) NULL,
    `latitude` DECIMAL(10, 8) NULL,
    `longitude` DECIMAL(11, 8) NULL,
    `status` ENUM('REQUESTED', 'SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'FAILED') NOT NULL DEFAULT 'REQUESTED',
    `isDemo` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `pickup_requests_parcelId_key`(`parcelId`),
    INDEX `pickup_requests_status_idx`(`status`),
    INDEX `pickup_requests_city_idx`(`city`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `pickup_assignments` (
    `id` VARCHAR(191) NOT NULL,
    `pickupRequestId` VARCHAR(191) NOT NULL,
    `agentId` VARCHAR(191) NOT NULL,
    `scheduledDate` DATETIME(3) NULL,
    `scheduledSlot` VARCHAR(191) NULL,
    `completedAt` DATETIME(3) NULL,
    `comment` VARCHAR(191) NULL,
    `status` ENUM('REQUESTED', 'SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'FAILED') NOT NULL DEFAULT 'SCHEDULED',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `pickup_schedules` (
    `id` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `city` VARCHAR(191) NOT NULL,
    `postalCode` VARCHAR(191) NULL,
    `region` VARCHAR(191) NULL,
    `meetingPoint` TEXT NOT NULL,
    `collectionDate` DATETIME(3) NOT NULL,
    `collectionEndDate` DATETIME(3) NULL,
    `startTime` VARCHAR(191) NOT NULL,
    `endTime` VARCHAR(191) NOT NULL,
    `driverName` VARCHAR(191) NULL,
    `contactPhone` VARCHAR(191) NULL,
    `notes` TEXT NULL,
    `status` ENUM('OPEN', 'FULL', 'COMPLETED', 'CANCELLED') NOT NULL DEFAULT 'OPEN',
    `isPublished` BOOLEAN NOT NULL DEFAULT true,
    `isDemo` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `pickup_schedules_collectionDate_idx`(`collectionDate`),
    INDEX `pickup_schedules_isPublished_status_idx`(`isPublished`, `status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `warehouses` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `address` VARCHAR(191) NOT NULL,
    `city` VARCHAR(191) NOT NULL,
    `postalCode` VARCHAR(191) NOT NULL,
    `country` VARCHAR(191) NOT NULL DEFAULT 'France',
    `phone` VARCHAR(191) NULL,
    `email` VARCHAR(191) NULL,
    `openingHours` TEXT NULL,
    `instructions` TEXT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `warehouse_locations` (
    `id` VARCHAR(191) NOT NULL,
    `warehouseId` VARCHAR(191) NOT NULL,
    `code` VARCHAR(191) NOT NULL,
    `zone` VARCHAR(191) NULL,
    `shelf` VARCHAR(191) NULL,
    `level` VARCHAR(191) NULL,
    `isOccupied` BOOLEAN NOT NULL DEFAULT false,

    UNIQUE INDEX `warehouse_locations_warehouseId_code_key`(`warehouseId`, `code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `warehouse_receptions` (
    `id` VARCHAR(191) NOT NULL,
    `parcelId` VARCHAR(191) NOT NULL,
    `warehouseId` VARCHAR(191) NOT NULL,
    `locationId` VARCHAR(191) NULL,
    `agentId` VARCHAR(191) NOT NULL,
    `measuredWeightKg` DECIMAL(10, 3) NULL,
    `measuredLengthCm` DECIMAL(10, 2) NULL,
    `measuredWidthCm` DECIMAL(10, 2) NULL,
    `measuredHeightCm` DECIMAL(10, 2) NULL,
    `measuredVolumeM3` DECIMAL(10, 6) NULL,
    `condition` VARCHAR(191) NULL,
    `observations` TEXT NULL,
    `isDemo` BOOLEAN NOT NULL DEFAULT false,
    `receivedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `warehouse_receptions_parcelId_key`(`parcelId`),
    INDEX `warehouse_receptions_warehouseId_idx`(`warehouseId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `reception_photos` (
    `id` VARCHAR(191) NOT NULL,
    `receptionId` VARCHAR(191) NOT NULL,
    `url` VARCHAR(191) NOT NULL,
    `caption` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `container_templates` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `type` ENUM('TWENTY_FT', 'FORTY_FT', 'FORTY_FT_HC', 'CUSTOM') NOT NULL,
    `capacityM3` DECIMAL(10, 2) NOT NULL,
    `maxWeightKg` DECIMAL(10, 2) NOT NULL,
    `innerLengthCm` DECIMAL(10, 2) NULL,
    `innerWidthCm` DECIMAL(10, 2) NULL,
    `innerHeightCm` DECIMAL(10, 2) NULL,
    `description` VARCHAR(191) NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `container_templates_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `containers` (
    `id` VARCHAR(191) NOT NULL,
    `containerNumber` VARCHAR(191) NOT NULL,
    `type` ENUM('TWENTY_FT', 'FORTY_FT', 'FORTY_FT_HC', 'CUSTOM') NOT NULL DEFAULT 'TWENTY_FT',
    `customTypeName` VARCHAR(191) NULL,
    `capacityM3` DECIMAL(10, 2) NOT NULL,
    `maxWeightKg` DECIMAL(10, 2) NOT NULL,
    `innerLengthCm` DECIMAL(10, 2) NULL,
    `innerWidthCm` DECIMAL(10, 2) NULL,
    `innerHeightCm` DECIMAL(10, 2) NULL,
    `usedVolumeM3` DECIMAL(10, 6) NOT NULL DEFAULT 0,
    `usedWeightKg` DECIMAL(10, 3) NOT NULL DEFAULT 0,
    `departurePort` VARCHAR(191) NULL,
    `arrivalPort` VARCHAR(191) NULL,
    `shippingCompany` VARCHAR(191) NULL,
    `bookingReference` VARCHAR(191) NULL,
    `plannedDepartureDate` DATETIME(3) NULL,
    `plannedArrivalDate` DATETIME(3) NULL,
    `actualDepartureDate` DATETIME(3) NULL,
    `actualArrivalDate` DATETIME(3) NULL,
    `status` ENUM('CREATED', 'LOADING', 'FULL', 'LOCKED', 'READY_TO_SHIP', 'SHIPPED', 'IN_TRANSIT', 'ARRIVED', 'COMPLETED') NOT NULL DEFAULT 'CREATED',
    `isLocked` BOOLEAN NOT NULL DEFAULT false,
    `lockedAt` DATETIME(3) NULL,
    `lockedById` VARCHAR(191) NULL,
    `manifestGeneratedAt` DATETIME(3) NULL,
    `isDemo` BOOLEAN NOT NULL DEFAULT false,
    `alertThreshold50` BOOLEAN NOT NULL DEFAULT true,
    `alertThreshold75` BOOLEAN NOT NULL DEFAULT true,
    `alertThreshold90` BOOLEAN NOT NULL DEFAULT true,
    `alertThresholds` JSON NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `containers_containerNumber_key`(`containerNumber`),
    INDEX `containers_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `container_parcels` (
    `id` VARCHAR(191) NOT NULL,
    `containerId` VARCHAR(191) NOT NULL,
    `parcelId` VARCHAR(191) NOT NULL,
    `assignedById` VARCHAR(191) NOT NULL,
    `volumeM3` DECIMAL(10, 6) NOT NULL,
    `weightKg` DECIMAL(10, 3) NOT NULL,
    `assignedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `container_parcels_parcelId_key`(`parcelId`),
    INDEX `container_parcels_containerId_idx`(`containerId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `shipments` (
    `id` VARCHAR(191) NOT NULL,
    `reference` VARCHAR(191) NOT NULL,
    `containerId` VARCHAR(191) NOT NULL,
    `billOfLading` VARCHAR(191) NULL,
    `shippingCompany` VARCHAR(191) NULL,
    `departurePort` VARCHAR(191) NULL,
    `arrivalPort` VARCHAR(191) NULL,
    `plannedDepartureDate` DATETIME(3) NULL,
    `actualDepartureDate` DATETIME(3) NULL,
    `plannedArrivalDate` DATETIME(3) NULL,
    `actualArrivalDate` DATETIME(3) NULL,
    `status` ENUM('PREPARATION', 'AWAITING_LOADING', 'LOADING', 'READY_TO_SHIP', 'SHIPPED', 'IN_TRANSIT', 'ARRIVED_PORT', 'CUSTOMS', 'AVAILABLE_MADAGASCAR', 'DELIVERING', 'COMPLETED') NOT NULL DEFAULT 'PREPARATION',
    `isDemo` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `shipments_reference_key`(`reference`),
    UNIQUE INDEX `shipments_containerId_key`(`containerId`),
    INDEX `shipments_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `shipment_documents` (
    `id` VARCHAR(191) NOT NULL,
    `shipmentId` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `type` VARCHAR(191) NOT NULL,
    `url` VARCHAR(191) NOT NULL,
    `fileSize` INTEGER NULL,
    `isClientVisible` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `shipment_timeline` (
    `id` VARCHAR(191) NOT NULL,
    `shipmentId` VARCHAR(191) NOT NULL,
    `status` ENUM('PREPARATION', 'AWAITING_LOADING', 'LOADING', 'READY_TO_SHIP', 'SHIPPED', 'IN_TRANSIT', 'ARRIVED_PORT', 'CUSTOMS', 'AVAILABLE_MADAGASCAR', 'DELIVERING', 'COMPLETED') NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `description` VARCHAR(191) NULL,
    `location` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `shipment_timeline_shipmentId_idx`(`shipmentId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `tariffs` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `description` VARCHAR(191) NULL,
    `pricePerKg` DECIMAL(10, 2) NULL,
    `pricePerM3` DECIMAL(10, 2) NULL,
    `pickupFee` DECIMAL(10, 2) NULL,
    `extraFee` DECIMAL(10, 2) NULL,
    `discountPercent` DECIMAL(5, 2) NULL,
    `minimumCharge` DECIMAL(10, 2) NULL,
    `currency` VARCHAR(191) NOT NULL DEFAULT 'EUR',
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `isDefault` BOOLEAN NOT NULL DEFAULT false,
    `billingBasis` VARCHAR(191) NOT NULL DEFAULT 'MAX',
    `validFrom` DATETIME(3) NULL,
    `validTo` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `invoices` (
    `id` VARCHAR(191) NOT NULL,
    `invoiceNumber` VARCHAR(191) NOT NULL,
    `clientProfileId` VARCHAR(191) NOT NULL,
    `subtotal` DECIMAL(12, 2) NOT NULL,
    `taxRate` DECIMAL(5, 2) NOT NULL DEFAULT 0,
    `taxAmount` DECIMAL(12, 2) NOT NULL DEFAULT 0,
    `discount` DECIMAL(12, 2) NOT NULL DEFAULT 0,
    `total` DECIMAL(12, 2) NOT NULL,
    `currency` VARCHAR(191) NOT NULL DEFAULT 'EUR',
    `status` ENUM('DRAFT', 'SENT', 'PAID', 'PARTIALLY_PAID', 'OVERDUE', 'CANCELLED') NOT NULL DEFAULT 'DRAFT',
    `dueDate` DATETIME(3) NULL,
    `paidAt` DATETIME(3) NULL,
    `notes` VARCHAR(191) NULL,
    `isDemo` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `invoices_invoiceNumber_key`(`invoiceNumber`),
    INDEX `invoices_clientProfileId_idx`(`clientProfileId`),
    INDEX `invoices_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `invoice_items` (
    `id` VARCHAR(191) NOT NULL,
    `invoiceId` VARCHAR(191) NOT NULL,
    `parcelId` VARCHAR(191) NULL,
    `description` VARCHAR(191) NOT NULL,
    `quantity` INTEGER NOT NULL DEFAULT 1,
    `unitPrice` DECIMAL(12, 2) NOT NULL,
    `total` DECIMAL(12, 2) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `quotes` (
    `id` VARCHAR(191) NOT NULL,
    `quoteNumber` VARCHAR(191) NOT NULL,
    `clientProfileId` VARCHAR(191) NOT NULL,
    `subtotal` DECIMAL(12, 2) NOT NULL,
    `taxRate` DECIMAL(5, 2) NOT NULL DEFAULT 0,
    `taxAmount` DECIMAL(12, 2) NOT NULL DEFAULT 0,
    `discount` DECIMAL(12, 2) NOT NULL DEFAULT 0,
    `total` DECIMAL(12, 2) NOT NULL,
    `currency` VARCHAR(191) NOT NULL DEFAULT 'EUR',
    `validUntil` DATETIME(3) NULL,
    `isAccepted` BOOLEAN NOT NULL DEFAULT false,
    `notes` VARCHAR(191) NULL,
    `isDemo` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `quotes_quoteNumber_key`(`quoteNumber`),
    INDEX `quotes_clientProfileId_idx`(`clientProfileId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `quote_items` (
    `id` VARCHAR(191) NOT NULL,
    `quoteId` VARCHAR(191) NOT NULL,
    `parcelId` VARCHAR(191) NULL,
    `description` VARCHAR(191) NOT NULL,
    `quantity` INTEGER NOT NULL DEFAULT 1,
    `unitPrice` DECIMAL(12, 2) NOT NULL,
    `total` DECIMAL(12, 2) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `payments` (
    `id` VARCHAR(191) NOT NULL,
    `invoiceId` VARCHAR(191) NOT NULL,
    `clientProfileId` VARCHAR(191) NOT NULL,
    `amount` DECIMAL(12, 2) NOT NULL,
    `currency` VARCHAR(191) NOT NULL DEFAULT 'EUR',
    `method` VARCHAR(191) NULL,
    `reference` VARCHAR(191) NULL,
    `notes` VARCHAR(191) NULL,
    `isDemo` BOOLEAN NOT NULL DEFAULT false,
    `paidAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `exchange_rates` (
    `id` VARCHAR(191) NOT NULL,
    `fromCurrency` VARCHAR(191) NOT NULL DEFAULT 'EUR',
    `toCurrency` VARCHAR(191) NOT NULL DEFAULT 'MGA',
    `rate` DECIMAL(15, 6) NOT NULL,
    `effectiveDate` DATETIME(3) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `exchange_rates_fromCurrency_toCurrency_effectiveDate_key`(`fromCurrency`, `toCurrency`, `effectiveDate`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `notifications` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `type` ENUM('INFO', 'SUCCESS', 'WARNING', 'ERROR', 'PARCEL_UPDATE', 'SHIPMENT_UPDATE', 'PAYMENT', 'SYSTEM') NOT NULL DEFAULT 'INFO',
    `channel` VARCHAR(191) NOT NULL DEFAULT 'IN_APP',
    `deliveryStatus` VARCHAR(191) NOT NULL DEFAULT 'DELIVERED',
    `title` VARCHAR(191) NOT NULL,
    `message` TEXT NOT NULL,
    `link` VARCHAR(191) NULL,
    `isRead` BOOLEAN NOT NULL DEFAULT false,
    `metadata` JSON NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `notifications_userId_isRead_idx`(`userId`, `isRead`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `contact_messages` (
    `id` VARCHAR(191) NOT NULL,
    `fullName` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `phone` VARCHAR(191) NULL,
    `subject` VARCHAR(191) NOT NULL,
    `message` TEXT NOT NULL,
    `isRead` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `activity_logs` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NULL,
    `action` VARCHAR(191) NOT NULL,
    `entity` VARCHAR(191) NOT NULL,
    `entityId` VARCHAR(191) NULL,
    `details` JSON NULL,
    `ipAddress` VARCHAR(191) NULL,
    `userAgent` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `activity_logs_userId_idx`(`userId`),
    INDEX `activity_logs_entity_entityId_idx`(`entity`, `entityId`),
    INDEX `activity_logs_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `document_templates` (
    `id` VARCHAR(191) NOT NULL,
    `type` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `headerText` TEXT NULL,
    `footerText` TEXT NULL,
    `legalMentions` TEXT NULL,
    `showLogo` BOOLEAN NOT NULL DEFAULT true,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `document_templates_type_key`(`type`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `company_settings` (
    `id` VARCHAR(191) NOT NULL,
    `companyName` VARCHAR(191) NOT NULL DEFAULT 'Exportation Plateforme',
    `logo` VARCHAR(191) NULL,
    `email` VARCHAR(191) NULL,
    `phone` VARCHAR(191) NULL,
    `whatsapp` VARCHAR(191) NULL,
    `website` VARCHAR(191) NULL,
    `address` VARCHAR(191) NULL,
    `city` VARCHAR(191) NULL,
    `postalCode` VARCHAR(191) NULL,
    `country` VARCHAR(191) NOT NULL DEFAULT 'France',
    `registrationNumber` VARCHAR(191) NULL,
    `vatNumber` VARCHAR(191) NULL,
    `defaultDeparturePort` VARCHAR(191) NULL,
    `defaultArrivalPort` VARCHAR(191) NULL,
    `defaultDepartureCountry` VARCHAR(191) NOT NULL DEFAULT 'France',
    `defaultArrivalCountry` VARCHAR(191) NOT NULL DEFAULT 'Madagascar',
    `warehouseOpeningHours` TEXT NULL,
    `warehouseAddress` TEXT NULL,
    `dropOffInstructions` TEXT NULL,
    `containerAlertThreshold50` BOOLEAN NOT NULL DEFAULT true,
    `containerAlertThreshold75` BOOLEAN NOT NULL DEFAULT true,
    `containerAlertThreshold90` BOOLEAN NOT NULL DEFAULT true,
    `containerAlertThresholds` JSON NULL,
    `financialModuleEnabled` BOOLEAN NOT NULL DEFAULT true,
    `emailProviderEnabled` BOOLEAN NOT NULL DEFAULT false,
    `whatsappProviderEnabled` BOOLEAN NOT NULL DEFAULT false,
    `smsProviderEnabled` BOOLEAN NOT NULL DEFAULT false,
    `defaultCurrency` VARCHAR(191) NOT NULL DEFAULT 'EUR',
    `defaultTaxRate` DECIMAL(5, 2) NOT NULL DEFAULT 0,
    `invoicePrefix` VARCHAR(191) NOT NULL DEFAULT 'FAC',
    `quotePrefix` VARCHAR(191) NOT NULL DEFAULT 'DEV',
    `termsOfService` TEXT NULL,
    `privacyPolicy` TEXT NULL,
    `legalNotice` TEXT NULL,
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `role_permissions` ADD CONSTRAINT `role_permissions_roleId_fkey` FOREIGN KEY (`roleId`) REFERENCES `roles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `role_permissions` ADD CONSTRAINT `role_permissions_permissionId_fkey` FOREIGN KEY (`permissionId`) REFERENCES `permissions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `users` ADD CONSTRAINT `users_roleId_fkey` FOREIGN KEY (`roleId`) REFERENCES `roles`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `accounts` ADD CONSTRAINT `accounts_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sessions` ADD CONSTRAINT `sessions_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `client_profiles` ADD CONSTRAINT `client_profiles_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `parcels` ADD CONSTRAINT `parcels_clientProfileId_fkey` FOREIGN KEY (`clientProfileId`) REFERENCES `client_profiles`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `parcel_photos` ADD CONSTRAINT `parcel_photos_parcelId_fkey` FOREIGN KEY (`parcelId`) REFERENCES `parcels`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `parcel_status_history` ADD CONSTRAINT `parcel_status_history_parcelId_fkey` FOREIGN KEY (`parcelId`) REFERENCES `parcels`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `pickup_requests` ADD CONSTRAINT `pickup_requests_parcelId_fkey` FOREIGN KEY (`parcelId`) REFERENCES `parcels`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `pickup_assignments` ADD CONSTRAINT `pickup_assignments_pickupRequestId_fkey` FOREIGN KEY (`pickupRequestId`) REFERENCES `pickup_requests`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `pickup_assignments` ADD CONSTRAINT `pickup_assignments_agentId_fkey` FOREIGN KEY (`agentId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `warehouse_locations` ADD CONSTRAINT `warehouse_locations_warehouseId_fkey` FOREIGN KEY (`warehouseId`) REFERENCES `warehouses`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `warehouse_receptions` ADD CONSTRAINT `warehouse_receptions_parcelId_fkey` FOREIGN KEY (`parcelId`) REFERENCES `parcels`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `warehouse_receptions` ADD CONSTRAINT `warehouse_receptions_warehouseId_fkey` FOREIGN KEY (`warehouseId`) REFERENCES `warehouses`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `warehouse_receptions` ADD CONSTRAINT `warehouse_receptions_locationId_fkey` FOREIGN KEY (`locationId`) REFERENCES `warehouse_locations`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `warehouse_receptions` ADD CONSTRAINT `warehouse_receptions_agentId_fkey` FOREIGN KEY (`agentId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `reception_photos` ADD CONSTRAINT `reception_photos_receptionId_fkey` FOREIGN KEY (`receptionId`) REFERENCES `warehouse_receptions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `containers` ADD CONSTRAINT `containers_lockedById_fkey` FOREIGN KEY (`lockedById`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `container_parcels` ADD CONSTRAINT `container_parcels_containerId_fkey` FOREIGN KEY (`containerId`) REFERENCES `containers`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `container_parcels` ADD CONSTRAINT `container_parcels_parcelId_fkey` FOREIGN KEY (`parcelId`) REFERENCES `parcels`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `container_parcels` ADD CONSTRAINT `container_parcels_assignedById_fkey` FOREIGN KEY (`assignedById`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `shipments` ADD CONSTRAINT `shipments_containerId_fkey` FOREIGN KEY (`containerId`) REFERENCES `containers`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `shipment_documents` ADD CONSTRAINT `shipment_documents_shipmentId_fkey` FOREIGN KEY (`shipmentId`) REFERENCES `shipments`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `shipment_timeline` ADD CONSTRAINT `shipment_timeline_shipmentId_fkey` FOREIGN KEY (`shipmentId`) REFERENCES `shipments`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `invoices` ADD CONSTRAINT `invoices_clientProfileId_fkey` FOREIGN KEY (`clientProfileId`) REFERENCES `client_profiles`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `invoice_items` ADD CONSTRAINT `invoice_items_invoiceId_fkey` FOREIGN KEY (`invoiceId`) REFERENCES `invoices`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `invoice_items` ADD CONSTRAINT `invoice_items_parcelId_fkey` FOREIGN KEY (`parcelId`) REFERENCES `parcels`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `quotes` ADD CONSTRAINT `quotes_clientProfileId_fkey` FOREIGN KEY (`clientProfileId`) REFERENCES `client_profiles`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `quote_items` ADD CONSTRAINT `quote_items_quoteId_fkey` FOREIGN KEY (`quoteId`) REFERENCES `quotes`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `quote_items` ADD CONSTRAINT `quote_items_parcelId_fkey` FOREIGN KEY (`parcelId`) REFERENCES `parcels`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `payments` ADD CONSTRAINT `payments_invoiceId_fkey` FOREIGN KEY (`invoiceId`) REFERENCES `invoices`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `payments` ADD CONSTRAINT `payments_clientProfileId_fkey` FOREIGN KEY (`clientProfileId`) REFERENCES `client_profiles`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `notifications` ADD CONSTRAINT `notifications_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `activity_logs` ADD CONSTRAINT `activity_logs_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Donnees initiales & jeu de demonstration
-- Donnees pour `roles` (7 lignes)
INSERT INTO `roles` (`id`, `code`, `name`, `description`, `isSystem`, `createdAt`, `updatedAt`) VALUES ('cmxx3nld1000qss9df08rdn5w', 'SUPER_ADMIN', 'Super Administrateur', 'Accès complet système, paramètres et sécurité', 1, '2026-12-21 08:55:50.629', '2026-12-21 18:55:20.451');
INSERT INTO `roles` (`id`, `code`, `name`, `description`, `isSystem`, `createdAt`, `updatedAt`) VALUES ('cmxx3nlh6001hss9dn3qprbbx', 'ADMIN', 'Administrateur', 'Gestion opérationnelle complète', 1, '2026-12-21 08:55:50.778', '2026-12-21 18:55:20.585');
INSERT INTO `roles` (`id`, `code`, `name`, `description`, `isSystem`, `createdAt`, `updatedAt`) VALUES ('cmxx3nll00027ss9dd0zvho7y', 'RECEPTION_AGENT', 'Agent de réception', 'Contrôle entrepôt, pesée et validation colis', 1, '2026-12-21 08:55:50.916', '2026-12-21 18:55:20.680');
INSERT INTO `roles` (`id`, `code`, `name`, `description`, `isSystem`, `createdAt`, `updatedAt`) VALUES ('cmxx3nlmh002iss9d3lpbdsx4', 'LOGISTICS_AGENT', 'Agent logistique', 'Groupage conteneurs et suivi expéditions', 1, '2026-12-21 08:55:50.969', '2026-12-21 18:55:20.720');
INSERT INTO `roles` (`id`, `code`, `name`, `description`, `isSystem`, `createdAt`, `updatedAt`) VALUES ('cmxx3nloa002xss9dnp3ktp54', 'COLLECTION_AGENT', 'Agent de collecte', 'Planification et enlèvements France', 1, '2026-12-21 08:55:51.034', '2026-12-21 18:55:20.773');
INSERT INTO `roles` (`id`, `code`, `name`, `description`, `isSystem`, `createdAt`, `updatedAt`) VALUES ('cmxx3nlpa0035ss9db2l2tpvr', 'ACCOUNTANT', 'Comptable', 'Devis, factures, paiements et taux', 1, '2026-12-21 08:55:51.070', '2026-12-21 18:55:20.805');
INSERT INTO `roles` (`id`, `code`, `name`, `description`, `isSystem`, `createdAt`, `updatedAt`) VALUES ('cmxx3nlqd003ess9dpkqcysbd', 'CLIENT', 'Client', 'Espace personnel d\'expédition', 1, '2026-12-21 08:55:51.109', '2026-12-21 18:55:20.841');

-- Donnees pour `permissions` (26 lignes)
INSERT INTO `permissions` (`id`, `code`, `name`, `module`, `description`, `createdAt`) VALUES ('cmxx3nl610000ss9dd70kre8g', 'dashboard:view', 'Voir le tableau de bord admin', 'Dashboard', NULL, '2026-12-21 08:55:50.377');
INSERT INTO `permissions` (`id`, `code`, `name`, `module`, `description`, `createdAt`) VALUES ('cmxx3nl6t0001ss9dlm2jzh4b', 'clients:read', 'Consulter les clients', 'Clients', NULL, '2026-12-21 08:55:50.405');
INSERT INTO `permissions` (`id`, `code`, `name`, `module`, `description`, `createdAt`) VALUES ('cmxx3nl7c0002ss9dto8ow041', 'clients:write', 'Créer / modifier / désactiver des clients', 'Clients', NULL, '2026-12-21 08:55:50.424');
INSERT INTO `permissions` (`id`, `code`, `name`, `module`, `description`, `createdAt`) VALUES ('cmxx3nl7k0003ss9dnoyyounw', 'parcels:read', 'Consulter tous les colis', 'Colis', NULL, '2026-12-21 08:55:50.432');
INSERT INTO `permissions` (`id`, `code`, `name`, `module`, `description`, `createdAt`) VALUES ('cmxx3nl7r0004ss9ds8wwfgpn', 'parcels:write', 'Modifier les colis et dimensions', 'Colis', NULL, '2026-12-21 08:55:50.439');
INSERT INTO `permissions` (`id`, `code`, `name`, `module`, `description`, `createdAt`) VALUES ('cmxx3nl7y0005ss9den8l0ju3', 'parcels:validate', 'Accepter / refuser des colis', 'Colis', NULL, '2026-12-21 08:55:50.447');
INSERT INTO `permissions` (`id`, `code`, `name`, `module`, `description`, `createdAt`) VALUES ('cmxx3nl850006ss9doj0cwcry', 'pickups:read', 'Consulter les demandes de collecte', 'Collectes', NULL, '2026-12-21 08:55:50.453');
INSERT INTO `permissions` (`id`, `code`, `name`, `module`, `description`, `createdAt`) VALUES ('cmxx3nl8c0007ss9dj4rvzea3', 'pickups:write', 'Planifier et affecter les collectes', 'Collectes', NULL, '2026-12-21 08:55:50.460');
INSERT INTO `permissions` (`id`, `code`, `name`, `module`, `description`, `createdAt`) VALUES ('cmxx3nl8j0008ss9dfcay733z', 'warehouse:read', 'Consulter les réceptions entrepôt', 'Entrepôt', NULL, '2026-12-21 08:55:50.467');
INSERT INTO `permissions` (`id`, `code`, `name`, `module`, `description`, `createdAt`) VALUES ('cmxx3nl8r0009ss9d3usnxdzu', 'warehouse:write', 'Enregistrer les réceptions et emplacements', 'Entrepôt', NULL, '2026-12-21 08:55:50.475');
INSERT INTO `permissions` (`id`, `code`, `name`, `module`, `description`, `createdAt`) VALUES ('cmxx3nl93000ass9d6mhour5y', 'containers:read', 'Consulter les conteneurs', 'Conteneurs', NULL, '2026-12-21 08:55:50.487');
INSERT INTO `permissions` (`id`, `code`, `name`, `module`, `description`, `createdAt`) VALUES ('cmxx3nl9a000bss9dwwymzoud', 'containers:write', 'Créer conteneurs et affecter colis', 'Conteneurs', NULL, '2026-12-21 08:55:50.494');
INSERT INTO `permissions` (`id`, `code`, `name`, `module`, `description`, `createdAt`) VALUES ('cmxx3nl9n000css9d72j9wjge', 'containers:lock', 'Clôturer et verrouiller un conteneur', 'Conteneurs', NULL, '2026-12-21 08:55:50.507');
INSERT INTO `permissions` (`id`, `code`, `name`, `module`, `description`, `createdAt`) VALUES ('cmxx3nl9t000dss9deeyvefwm', 'shipments:read', 'Consulter les expéditions', 'Expéditions', NULL, '2026-12-21 08:55:50.513');
INSERT INTO `permissions` (`id`, `code`, `name`, `module`, `description`, `createdAt`) VALUES ('cmxx3nl9z000ess9dciwcv9jy', 'shipments:write', 'Gérer le suivi des expéditions', 'Expéditions', NULL, '2026-12-21 08:55:50.519');
INSERT INTO `permissions` (`id`, `code`, `name`, `module`, `description`, `createdAt`) VALUES ('cmxx3nlal000fss9dh6v9yo3j', 'finances:read', 'Consulter factures, devis et tarifs', 'Finances', NULL, '2026-12-21 08:55:50.541');
INSERT INTO `permissions` (`id`, `code`, `name`, `module`, `description`, `createdAt`) VALUES ('cmxx3nlb1000gss9dsxodanbz', 'finances:write', 'Créer factures, paiements et tarifs', 'Finances', NULL, '2026-12-21 08:55:50.557');
INSERT INTO `permissions` (`id`, `code`, `name`, `module`, `description`, `createdAt`) VALUES ('cmxx3nlb8000hss9dxzlqilne', 'documents:read', 'Consulter et télécharger les documents', 'Documents', NULL, '2026-12-21 08:55:50.564');
INSERT INTO `permissions` (`id`, `code`, `name`, `module`, `description`, `createdAt`) VALUES ('cmxx3nlbe000iss9dzvzv8dvx', 'documents:write', 'Générer et téléverser des documents', 'Documents', NULL, '2026-12-21 08:55:50.570');
INSERT INTO `permissions` (`id`, `code`, `name`, `module`, `description`, `createdAt`) VALUES ('cmxx3nlbl000jss9d9xdo7six', 'notifications:read', 'Consulter les notifications', 'Notifications', NULL, '2026-12-21 08:55:50.577');
INSERT INTO `permissions` (`id`, `code`, `name`, `module`, `description`, `createdAt`) VALUES ('cmxx3nlbr000kss9ds1injtbf', 'notifications:write', 'Envoyer des notifications', 'Notifications', NULL, '2026-12-21 08:55:50.583');
INSERT INTO `permissions` (`id`, `code`, `name`, `module`, `description`, `createdAt`) VALUES ('cmxx3nlby000lss9d9wyot659', 'users:read', 'Consulter les utilisateurs et rôles', 'Utilisateurs', NULL, '2026-12-21 08:55:50.590');
INSERT INTO `permissions` (`id`, `code`, `name`, `module`, `description`, `createdAt`) VALUES ('cmxx3nlc6000mss9dldy24cnl', 'users:write', 'Créer et gérer les utilisateurs', 'Utilisateurs', NULL, '2026-12-21 08:55:50.598');
INSERT INTO `permissions` (`id`, `code`, `name`, `module`, `description`, `createdAt`) VALUES ('cmxx3nlcd000nss9dzbncwa6l', 'settings:read', 'Consulter les paramètres', 'Paramètres', NULL, '2026-12-21 08:55:50.605');
INSERT INTO `permissions` (`id`, `code`, `name`, `module`, `description`, `createdAt`) VALUES ('cmxx3nlcj000oss9dwbpmkng4', 'settings:write', 'Modifier la configuration globale', 'Paramètres', NULL, '2026-12-21 08:55:50.611');
INSERT INTO `permissions` (`id`, `code`, `name`, `module`, `description`, `createdAt`) VALUES ('cmxx3nlcq000pss9dwwnm5sp8', 'logs:read', 'Consulter le journal d\'activité et sauvegardes', 'Journal', NULL, '2026-12-21 08:55:50.618');

-- Donnees pour `role_permissions` (90 lignes)
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nldd000rss9dagguo1ab', 'cmxx3nld1000qss9df08rdn5w', 'cmxx3nl610000ss9dd70kre8g');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nldj000sss9dxt2ciqey', 'cmxx3nld1000qss9df08rdn5w', 'cmxx3nl6t0001ss9dlm2jzh4b');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nldp000tss9dbtizyh0e', 'cmxx3nld1000qss9df08rdn5w', 'cmxx3nl7c0002ss9dto8ow041');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nldw000uss9dnuuw7rir', 'cmxx3nld1000qss9df08rdn5w', 'cmxx3nl7k0003ss9dnoyyounw');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nle1000vss9d1wt1wrkk', 'cmxx3nld1000qss9df08rdn5w', 'cmxx3nl7r0004ss9ds8wwfgpn');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nle7000wss9dijkpe28g', 'cmxx3nld1000qss9df08rdn5w', 'cmxx3nl7y0005ss9den8l0ju3');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nled000xss9dlm27p8nl', 'cmxx3nld1000qss9df08rdn5w', 'cmxx3nl850006ss9doj0cwcry');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlej000yss9dcpxohmyd', 'cmxx3nld1000qss9df08rdn5w', 'cmxx3nl8c0007ss9dj4rvzea3');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nleo000zss9dfawc2roy', 'cmxx3nld1000qss9df08rdn5w', 'cmxx3nl8j0008ss9dfcay733z');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nleu0010ss9dg4fapx0x', 'cmxx3nld1000qss9df08rdn5w', 'cmxx3nl8r0009ss9d3usnxdzu');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlez0011ss9dl8zmr626', 'cmxx3nld1000qss9df08rdn5w', 'cmxx3nl93000ass9d6mhour5y');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlf40012ss9dpfqkt0nw', 'cmxx3nld1000qss9df08rdn5w', 'cmxx3nl9a000bss9dwwymzoud');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlf90013ss9dlxszxh86', 'cmxx3nld1000qss9df08rdn5w', 'cmxx3nl9n000css9d72j9wjge');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlfe0014ss9d2xkl5wab', 'cmxx3nld1000qss9df08rdn5w', 'cmxx3nl9t000dss9deeyvefwm');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlfj0015ss9dpghgzaf3', 'cmxx3nld1000qss9df08rdn5w', 'cmxx3nl9z000ess9dciwcv9jy');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlfo0016ss9dyvwaxunp', 'cmxx3nld1000qss9df08rdn5w', 'cmxx3nlal000fss9dh6v9yo3j');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlfs0017ss9ddsllibdz', 'cmxx3nld1000qss9df08rdn5w', 'cmxx3nlb1000gss9dsxodanbz');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlfx0018ss9dbyox7ola', 'cmxx3nld1000qss9df08rdn5w', 'cmxx3nlb8000hss9dxzlqilne');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlg20019ss9dg7fb1smg', 'cmxx3nld1000qss9df08rdn5w', 'cmxx3nlbe000iss9dzvzv8dvx');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlg7001ass9dentm8opp', 'cmxx3nld1000qss9df08rdn5w', 'cmxx3nlbl000jss9d9xdo7six');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlgc001bss9d0lw1kds4', 'cmxx3nld1000qss9df08rdn5w', 'cmxx3nlbr000kss9ds1injtbf');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlgh001css9d9g32ymms', 'cmxx3nld1000qss9df08rdn5w', 'cmxx3nlby000lss9d9wyot659');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlgl001dss9deqqrr4hh', 'cmxx3nld1000qss9df08rdn5w', 'cmxx3nlc6000mss9dldy24cnl');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlgp001ess9diltirms4', 'cmxx3nld1000qss9df08rdn5w', 'cmxx3nlcd000nss9dzbncwa6l');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlgu001fss9d84nmn7vp', 'cmxx3nld1000qss9df08rdn5w', 'cmxx3nlcj000oss9dwbpmkng4');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlgz001gss9ddafm6euf', 'cmxx3nld1000qss9df08rdn5w', 'cmxx3nlcq000pss9dwwnm5sp8');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlhb001iss9duh9ha7zy', 'cmxx3nlh6001hss9dn3qprbbx', 'cmxx3nl610000ss9dd70kre8g');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlhg001jss9dg48d65d3', 'cmxx3nlh6001hss9dn3qprbbx', 'cmxx3nl6t0001ss9dlm2jzh4b');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlhm001kss9dl6syrww6', 'cmxx3nlh6001hss9dn3qprbbx', 'cmxx3nl7c0002ss9dto8ow041');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlhr001lss9dopbzg9hy', 'cmxx3nlh6001hss9dn3qprbbx', 'cmxx3nl7k0003ss9dnoyyounw');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlhw001mss9dltzi7y1p', 'cmxx3nlh6001hss9dn3qprbbx', 'cmxx3nl7r0004ss9ds8wwfgpn');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nli1001nss9d1uob99n8', 'cmxx3nlh6001hss9dn3qprbbx', 'cmxx3nl7y0005ss9den8l0ju3');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nli6001oss9djcszmxsb', 'cmxx3nlh6001hss9dn3qprbbx', 'cmxx3nl850006ss9doj0cwcry');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlib001pss9d9hzc7fhk', 'cmxx3nlh6001hss9dn3qprbbx', 'cmxx3nl8c0007ss9dj4rvzea3');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlig001qss9d1zxavk8s', 'cmxx3nlh6001hss9dn3qprbbx', 'cmxx3nl8j0008ss9dfcay733z');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlil001rss9dcykccrs4', 'cmxx3nlh6001hss9dn3qprbbx', 'cmxx3nl8r0009ss9d3usnxdzu');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nliq001sss9doohvthdu', 'cmxx3nlh6001hss9dn3qprbbx', 'cmxx3nl93000ass9d6mhour5y');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nliw001tss9dim5iak07', 'cmxx3nlh6001hss9dn3qprbbx', 'cmxx3nl9a000bss9dwwymzoud');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlj1001uss9d0v6o5ynk', 'cmxx3nlh6001hss9dn3qprbbx', 'cmxx3nl9n000css9d72j9wjge');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlj6001vss9dj8rukow4', 'cmxx3nlh6001hss9dn3qprbbx', 'cmxx3nl9t000dss9deeyvefwm');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nljc001wss9d2uli6pxb', 'cmxx3nlh6001hss9dn3qprbbx', 'cmxx3nl9z000ess9dciwcv9jy');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlji001xss9duczuinxz', 'cmxx3nlh6001hss9dn3qprbbx', 'cmxx3nlal000fss9dh6v9yo3j');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nljn001yss9dm1ida4do', 'cmxx3nlh6001hss9dn3qprbbx', 'cmxx3nlb1000gss9dsxodanbz');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nljs001zss9dd37cy9pn', 'cmxx3nlh6001hss9dn3qprbbx', 'cmxx3nlb8000hss9dxzlqilne');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nljx0020ss9da0xu5cr1', 'cmxx3nlh6001hss9dn3qprbbx', 'cmxx3nlbe000iss9dzvzv8dvx');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlk20021ss9d73hw7abi', 'cmxx3nlh6001hss9dn3qprbbx', 'cmxx3nlbl000jss9d9xdo7six');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlk80022ss9dyk8o8s0o', 'cmxx3nlh6001hss9dn3qprbbx', 'cmxx3nlbr000kss9ds1injtbf');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlkd0023ss9dl2s9lnwy', 'cmxx3nlh6001hss9dn3qprbbx', 'cmxx3nlby000lss9d9wyot659');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlkj0024ss9dho0h2bwi', 'cmxx3nlh6001hss9dn3qprbbx', 'cmxx3nlcd000nss9dzbncwa6l');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlko0025ss9dgdjw1aid', 'cmxx3nlh6001hss9dn3qprbbx', 'cmxx3nlcj000oss9dwbpmkng4');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlkt0026ss9dw5j0ymkd', 'cmxx3nlh6001hss9dn3qprbbx', 'cmxx3nlcq000pss9dwwnm5sp8');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nll50028ss9dd6fwqpnw', 'cmxx3nll00027ss9dd0zvho7y', 'cmxx3nl610000ss9dd70kre8g');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlla0029ss9dc9a7ni09', 'cmxx3nll00027ss9dd0zvho7y', 'cmxx3nl6t0001ss9dlm2jzh4b');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nllg002ass9dikzx9dz0', 'cmxx3nll00027ss9dd0zvho7y', 'cmxx3nl7k0003ss9dnoyyounw');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nllk002bss9di1d0b7h0', 'cmxx3nll00027ss9dd0zvho7y', 'cmxx3nl7r0004ss9ds8wwfgpn');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nllp002css9ds0zegf7a', 'cmxx3nll00027ss9dd0zvho7y', 'cmxx3nl7y0005ss9den8l0ju3');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nllt002dss9ddpgxeuju', 'cmxx3nll00027ss9dd0zvho7y', 'cmxx3nl8j0008ss9dfcay733z');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlly002ess9dkur7x2gn', 'cmxx3nll00027ss9dd0zvho7y', 'cmxx3nl8r0009ss9d3usnxdzu');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlm2002fss9dz70kmdja', 'cmxx3nll00027ss9dd0zvho7y', 'cmxx3nlb8000hss9dxzlqilne');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlm7002gss9d9wa8ll1a', 'cmxx3nll00027ss9dd0zvho7y', 'cmxx3nlbe000iss9dzvzv8dvx');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlmc002hss9djyi66xci', 'cmxx3nll00027ss9dd0zvho7y', 'cmxx3nlbl000jss9d9xdo7six');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlmm002jss9dkc1yuuh2', 'cmxx3nlmh002iss9d3lpbdsx4', 'cmxx3nl610000ss9dd70kre8g');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlmr002kss9d49skwgkd', 'cmxx3nlmh002iss9d3lpbdsx4', 'cmxx3nl6t0001ss9dlm2jzh4b');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlmv002lss9dlm6wd47d', 'cmxx3nlmh002iss9d3lpbdsx4', 'cmxx3nl7k0003ss9dnoyyounw');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlmz002mss9d9dm8n6dv', 'cmxx3nlmh002iss9d3lpbdsx4', 'cmxx3nl7r0004ss9ds8wwfgpn');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nln4002nss9d8c2qpyun', 'cmxx3nlmh002iss9d3lpbdsx4', 'cmxx3nl7y0005ss9den8l0ju3');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nln8002oss9dyy2pc2i6', 'cmxx3nlmh002iss9d3lpbdsx4', 'cmxx3nl8j0008ss9dfcay733z');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlnc002pss9dhzr3rc9m', 'cmxx3nlmh002iss9d3lpbdsx4', 'cmxx3nl93000ass9d6mhour5y');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlnf002qss9di93mpg5t', 'cmxx3nlmh002iss9d3lpbdsx4', 'cmxx3nl9a000bss9dwwymzoud');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlnk002rss9d7z3cb0ri', 'cmxx3nlmh002iss9d3lpbdsx4', 'cmxx3nl9n000css9d72j9wjge');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlno002sss9dyf5xsk5o', 'cmxx3nlmh002iss9d3lpbdsx4', 'cmxx3nl9t000dss9deeyvefwm');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlns002tss9djfdmv10y', 'cmxx3nlmh002iss9d3lpbdsx4', 'cmxx3nl9z000ess9dciwcv9jy');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlnw002uss9dd4cgmr7b', 'cmxx3nlmh002iss9d3lpbdsx4', 'cmxx3nlb8000hss9dxzlqilne');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlo0002vss9dn8x139c3', 'cmxx3nlmh002iss9d3lpbdsx4', 'cmxx3nlbe000iss9dzvzv8dvx');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlo5002wss9dq1oh6hj0', 'cmxx3nlmh002iss9d3lpbdsx4', 'cmxx3nlbl000jss9d9xdo7six');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlof002yss9dehtpr7q4', 'cmxx3nloa002xss9dnp3ktp54', 'cmxx3nl610000ss9dd70kre8g');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nloj002zss9dv8a9foes', 'cmxx3nloa002xss9dnp3ktp54', 'cmxx3nl6t0001ss9dlm2jzh4b');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlon0030ss9d6ztghbg6', 'cmxx3nloa002xss9dnp3ktp54', 'cmxx3nl7k0003ss9dnoyyounw');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlor0031ss9dqx7599re', 'cmxx3nloa002xss9dnp3ktp54', 'cmxx3nl850006ss9doj0cwcry');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlov0032ss9dqxo8cmxa', 'cmxx3nloa002xss9dnp3ktp54', 'cmxx3nl8c0007ss9dj4rvzea3');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nloz0033ss9dlbjkfjvt', 'cmxx3nloa002xss9dnp3ktp54', 'cmxx3nlb8000hss9dxzlqilne');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlp40034ss9detww5hi4', 'cmxx3nloa002xss9dnp3ktp54', 'cmxx3nlbl000jss9d9xdo7six');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlpe0036ss9dg0b3mxro', 'cmxx3nlpa0035ss9db2l2tpvr', 'cmxx3nl610000ss9dd70kre8g');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlpi0037ss9d47cbeqth', 'cmxx3nlpa0035ss9db2l2tpvr', 'cmxx3nl6t0001ss9dlm2jzh4b');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlpn0038ss9dn2vnj17x', 'cmxx3nlpa0035ss9db2l2tpvr', 'cmxx3nl7k0003ss9dnoyyounw');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlpr0039ss9d7vxnq81r', 'cmxx3nlpa0035ss9db2l2tpvr', 'cmxx3nlal000fss9dh6v9yo3j');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlpv003ass9d19qqjlts', 'cmxx3nlpa0035ss9db2l2tpvr', 'cmxx3nlb1000gss9dsxodanbz');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlpz003bss9dqie3yily', 'cmxx3nlpa0035ss9db2l2tpvr', 'cmxx3nlb8000hss9dxzlqilne');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlq4003css9dt1nqz8gz', 'cmxx3nlpa0035ss9db2l2tpvr', 'cmxx3nlbe000iss9dzvzv8dvx');
INSERT INTO `role_permissions` (`id`, `roleId`, `permissionId`) VALUES ('cmxx3nlq8003dss9dx1xx8byz', 'cmxx3nlpa0035ss9db2l2tpvr', 'cmxx3nlbl000jss9d9xdo7six');

-- Donnees pour `users` (5 lignes)
INSERT INTO `users` (`id`, `email`, `emailVerified`, `password`, `firstName`, `lastName`, `phone`, `avatar`, `role`, `roleId`, `isActive`, `isDemo`, `createdAt`, `updatedAt`) VALUES ('cmxx3nm300044ss9dpnjkpguy', 'admin@exportation-plateforme.fr', NULL, '$2b$10$dfufmnFr.uiVtzUDa6IZje.vNGYUldc2q0iY/8bR1A7kvC0R0meg6', 'Hery', 'Randrianarisoa', '+33 6 11 22 33 44', NULL, 'SUPER_ADMIN', 'cmxx3nld1000qss9df08rdn5w', 1, 1, '2026-12-21 08:55:51.564', '2026-12-21 08:55:51.564');
INSERT INTO `users` (`id`, `email`, `emailVerified`, `password`, `firstName`, `lastName`, `phone`, `avatar`, `role`, `roleId`, `isActive`, `isDemo`, `createdAt`, `updatedAt`) VALUES ('cmxx3nm3f0045ss9d23ugrgt6', 'reception@exportation-plateforme.fr', NULL, '$2b$10$BVPPG.q4oF0.rkbWN8LsvOXRhEqlu0iD4tdk7Tuc3wMIDtFMnEwpa', 'Camille', 'Lefèvre', '+33 6 22 33 44 55', NULL, 'RECEPTION_AGENT', 'cmxx3nll00027ss9dd0zvho7y', 1, 1, '2026-12-21 08:55:51.579', '2026-12-21 08:55:51.579');
INSERT INTO `users` (`id`, `email`, `emailVerified`, `password`, `firstName`, `lastName`, `phone`, `avatar`, `role`, `roleId`, `isActive`, `isDemo`, `createdAt`, `updatedAt`) VALUES ('cmxx3nm3y0046ss9d660thiua', 'collecte@exportation-plateforme.fr', NULL, '$2b$10$BVPPG.q4oF0.rkbWN8LsvOXRhEqlu0iD4tdk7Tuc3wMIDtFMnEwpa', 'Thomas', 'Moreau', '+33 6 33 44 55 66', NULL, 'COLLECTION_AGENT', 'cmxx3nloa002xss9dnp3ktp54', 1, 1, '2026-12-21 08:55:51.598', '2026-12-21 08:55:51.598');
INSERT INTO `users` (`id`, `email`, `emailVerified`, `password`, `firstName`, `lastName`, `phone`, `avatar`, `role`, `roleId`, `isActive`, `isDemo`, `createdAt`, `updatedAt`) VALUES ('cmxx3nm440047ss9d68rls1d5', 'client@exportation-plateforme.fr', NULL, '$2b$10$rwqdwgqLErJ7wPtOUBgtsOT76sPMGX/HNxITZMfz9USP5ryHnctV6', 'Marie', 'Rasolofo', '+33 6 45 78 90 12', NULL, 'CLIENT', 'cmxx3nlqd003ess9dpkqcysbd', 1, 1, '2026-12-21 08:55:51.604', '2026-12-21 08:55:51.604');
INSERT INTO `users` (`id`, `email`, `emailVerified`, `password`, `firstName`, `lastName`, `phone`, `avatar`, `role`, `roleId`, `isActive`, `isDemo`, `createdAt`, `updatedAt`) VALUES ('cmxx3nm490048ss9drbh3ej62', 'jean.martin@exemple.fr', NULL, '$2b$10$rwqdwgqLErJ7wPtOUBgtsOT76sPMGX/HNxITZMfz9USP5ryHnctV6', 'Jean', 'Rakoto', '+33 6 58 14 27 39', NULL, 'CLIENT', 'cmxx3nlqd003ess9dpkqcysbd', 1, 1, '2026-12-21 08:55:51.609', '2026-12-21 08:55:51.609');

-- Donnees pour `client_profiles` (2 lignes)
INSERT INTO `client_profiles` (`id`, `userId`, `companyName`, `address`, `address2`, `city`, `postalCode`, `country`, `notes`, `clientRef`, `gdprConsentAt`, `gdprMarketingConsent`, `isDemo`, `createdAt`, `updatedAt`) VALUES ('cmxx3nm4h0049ss9d7bqx22qh', 'cmxx3nm440047ss9d68rls1d5', 'Boutique Tana Import', '42 Rue de la République', NULL, 'Lyon', '69002', 'France', NULL, 'CLI-DEMO-001', '2026-12-21 08:55:51.612', 0, 1, '2026-12-21 08:55:51.617', '2026-12-21 08:55:51.617');
INSERT INTO `client_profiles` (`id`, `userId`, `companyName`, `address`, `address2`, `city`, `postalCode`, `country`, `notes`, `clientRef`, `gdprConsentAt`, `gdprMarketingConsent`, `isDemo`, `createdAt`, `updatedAt`) VALUES ('cmxx3nm4n004ass9dpcju1q6u', 'cmxx3nm490048ss9drbh3ej62', NULL, '15 Boulevard Voltaire', NULL, 'Paris', '75011', 'France', NULL, 'CLI-DEMO-002', '2026-12-21 08:55:51.620', 0, 1, '2026-12-21 08:55:51.623', '2026-12-21 08:55:51.623');

-- Donnees pour `parcels` (8 lignes)
INSERT INTO `parcels` (`id`, `reference`, `clientProfileId`, `name`, `description`, `category`, `quantity`, `declaredValue`, `declaredCurrency`, `comment`, `isDemo`, `lengthCm`, `widthCm`, `heightCm`, `weightKg`, `volumeM3`, `actualLengthCm`, `actualWidthCm`, `actualHeightCm`, `actualWeightKg`, `actualVolumeM3`, `receptionMode`, `status`, `createdAt`, `updatedAt`) VALUES ('cmxx3nm5y004ess9dqjpurv8g', 'COL-DEMO-1001', 'cmxx3nm4h0049ss9d7bqx22qh', 'Lot matériel informatique & écrans', '4 ordinateurs portables reconditionnés et 2 écrans 27 pouces sous protection mousse', 'ELECTRONICS', 2, '1850.00', 'EUR', NULL, 1, '120.00', '80.00', '95.00', '68.000', '0.912000', '120.00', '80.00', '95.00', '68.000', '0.912000', 'WAREHOUSE_DROP', 'ASSIGNED_TO_CONTAINER', '2026-12-21 08:55:51.670', '2026-12-21 08:55:51.670');
INSERT INTO `parcels` (`id`, `reference`, `clientProfileId`, `name`, `description`, `category`, `quantity`, `declaredValue`, `declaredCurrency`, `comment`, `isDemo`, `lengthCm`, `widthCm`, `heightCm`, `weightKg`, `volumeM3`, `actualLengthCm`, `actualWidthCm`, `actualHeightCm`, `actualWeightKg`, `actualVolumeM3`, `receptionMode`, `status`, `createdAt`, `updatedAt`) VALUES ('cmxx3nm6j004kss9dkwr00ckw', 'COL-DEMO-1002', 'cmxx3nm4h0049ss9d7bqx22qh', 'Palettes vêtements & chaussures', '12 cartons textiles neufs prêts à la vente', 'CLOTHING', 12, '2400.00', 'EUR', NULL, 1, '180.00', '120.00', '150.00', '340.000', '3.240000', '180.00', '120.00', '150.00', '340.000', '3.240000', 'HOME_PICKUP', 'ASSIGNED_TO_CONTAINER', '2026-12-21 08:55:51.691', '2026-12-21 08:55:51.691');
INSERT INTO `parcels` (`id`, `reference`, `clientProfileId`, `name`, `description`, `category`, `quantity`, `declaredValue`, `declaredCurrency`, `comment`, `isDemo`, `lengthCm`, `widthCm`, `heightCm`, `weightKg`, `volumeM3`, `actualLengthCm`, `actualWidthCm`, `actualHeightCm`, `actualWeightKg`, `actualVolumeM3`, `receptionMode`, `status`, `createdAt`, `updatedAt`) VALUES ('cmxx3nm7f004sss9drk0z79c3', 'COL-DEMO-1003', 'cmxx3nm4n004ass9dpcju1q6u', 'Électroménager cuisine professionnel', 'Réfrigérateur combiné et robot pâtissier industriel', 'HOUSEHOLD', 2, '1450.00', 'EUR', NULL, 1, '200.00', '140.00', '180.00', '215.000', '5.040000', '200.00', '140.00', '180.00', '215.000', '5.040000', 'HOME_PICKUP', 'ASSIGNED_TO_CONTAINER', '2026-12-21 08:55:51.723', '2026-12-21 08:55:51.723');
INSERT INTO `parcels` (`id`, `reference`, `clientProfileId`, `name`, `description`, `category`, `quantity`, `declaredValue`, `declaredCurrency`, `comment`, `isDemo`, `lengthCm`, `widthCm`, `heightCm`, `weightKg`, `volumeM3`, `actualLengthCm`, `actualWidthCm`, `actualHeightCm`, `actualWeightKg`, `actualVolumeM3`, `receptionMode`, `status`, `createdAt`, `updatedAt`) VALUES ('cmxx3nm860050ss9dk8lqivmv', 'COL-DEMO-1004', 'cmxx3nm4n004ass9dpcju1q6u', 'Outillage & pièces détachées auto', 'Caisse métallique outillage mécanique et filtres', 'AUTO_PARTS', 4, '920.00', 'EUR', NULL, 1, '150.00', '120.00', '120.00', '410.000', '2.160000', '150.00', '120.00', '120.00', '410.000', '2.160000', 'WAREHOUSE_DROP', 'ASSIGNED_TO_CONTAINER', '2026-12-21 08:55:51.750', '2026-12-21 08:55:51.750');
INSERT INTO `parcels` (`id`, `reference`, `clientProfileId`, `name`, `description`, `category`, `quantity`, `declaredValue`, `declaredCurrency`, `comment`, `isDemo`, `lengthCm`, `widthCm`, `heightCm`, `weightKg`, `volumeM3`, `actualLengthCm`, `actualWidthCm`, `actualHeightCm`, `actualWeightKg`, `actualVolumeM3`, `receptionMode`, `status`, `createdAt`, `updatedAt`) VALUES ('cmxx3nm8m0056ss9dce41bkqu', 'COL-DEMO-1005', 'cmxx3nm4h0049ss9d7bqx22qh', 'Mobilier bureau démonté', '3 bureaux et chaises ergonomiques emballés', 'FURNITURE', 3, '780.00', 'EUR', NULL, 1, '160.00', '100.00', '110.00', '145.000', '1.760000', '160.00', '100.00', '110.00', '145.000', '1.760000', 'WAREHOUSE_DROP', 'STORED', '2026-12-21 08:55:51.766', '2026-12-21 08:55:51.766');
INSERT INTO `parcels` (`id`, `reference`, `clientProfileId`, `name`, `description`, `category`, `quantity`, `declaredValue`, `declaredCurrency`, `comment`, `isDemo`, `lengthCm`, `widthCm`, `heightCm`, `weightKg`, `volumeM3`, `actualLengthCm`, `actualWidthCm`, `actualHeightCm`, `actualWeightKg`, `actualVolumeM3`, `receptionMode`, `status`, `createdAt`, `updatedAt`) VALUES ('cmxx3nm93005css9d2q0w2m8w', 'COL-DEMO-1006', 'cmxx3nm4n004ass9dpcju1q6u', 'Cartons fournitures scolaires & livres', '8 cartons renforcés cahiers et manuels scolaires', 'DOCUMENTS', 8, '450.00', 'EUR', NULL, 1, '110.00', '90.00', '85.00', '120.000', '0.841500', '110.00', '90.00', '85.00', '120.000', '0.841500', 'WAREHOUSE_DROP', 'STORED', '2026-12-21 08:55:51.783', '2026-12-21 08:55:51.783');
INSERT INTO `parcels` (`id`, `reference`, `clientProfileId`, `name`, `description`, `category`, `quantity`, `declaredValue`, `declaredCurrency`, `comment`, `isDemo`, `lengthCm`, `widthCm`, `heightCm`, `weightKg`, `volumeM3`, `actualLengthCm`, `actualWidthCm`, `actualHeightCm`, `actualWeightKg`, `actualVolumeM3`, `receptionMode`, `status`, `createdAt`, `updatedAt`) VALUES ('cmxx3nm9k005iss9d9r07sgpp', 'COL-DEMO-1007', 'cmxx3nm4h0049ss9d7bqx22qh', 'Produits cosmétiques & parapharmacie', '4 cartons scellés lotions et savons naturels', 'COSMETICS', 4, '640.00', 'EUR', NULL, 1, '80.00', '60.00', '60.00', '48.000', '0.288000', NULL, NULL, NULL, NULL, NULL, 'HOME_PICKUP', 'PICKUP_SCHEDULED', '2026-12-21 08:55:51.800', '2026-12-21 08:55:51.800');
INSERT INTO `parcels` (`id`, `reference`, `clientProfileId`, `name`, `description`, `category`, `quantity`, `declaredValue`, `declaredCurrency`, `comment`, `isDemo`, `lengthCm`, `widthCm`, `heightCm`, `weightKg`, `volumeM3`, `actualLengthCm`, `actualWidthCm`, `actualHeightCm`, `actualWeightKg`, `actualVolumeM3`, `receptionMode`, `status`, `createdAt`, `updatedAt`) VALUES ('cmxx3nma6005nss9dzaagq3tc', 'COL-DEMO-1008', 'cmxx3nm4n004ass9dpcju1q6u', 'Denrées alimentaires sèches', 'Conserves, pâtes et huile conditionnées', 'FOOD_NON_PERISHABLE', 6, '310.00', 'EUR', NULL, 1, '90.00', '70.00', '65.00', '85.000', '0.409500', NULL, NULL, NULL, NULL, NULL, 'HOME_PICKUP', 'PENDING_VALIDATION', '2026-12-21 08:55:51.822', '2026-12-21 08:55:51.822');

-- Donnees pour `parcel_status_history` (31 lignes)
INSERT INTO `parcel_status_history` (`id`, `parcelId`, `status`, `comment`, `agentId`, `agentName`, `createdAt`) VALUES ('cmxx3nm61004fss9dsen5dk00', 'cmxx3nm5y004ess9dqjpurv8g', 'DECLARED', 'Déclaration initiale enregistrée (donnée de démonstration).', NULL, NULL, '2026-12-21 08:55:51.670');
INSERT INTO `parcel_status_history` (`id`, `parcelId`, `status`, `comment`, `agentId`, `agentName`, `createdAt`) VALUES ('cmxx3nm61004gss9dlulr1ka3', 'cmxx3nm5y004ess9dqjpurv8g', 'ACCEPTED', 'Déclaration vérifiée et acceptée par l\'équipe.', 'cmxx3nm300044ss9dpnjkpguy', 'Hery Randrianarisoa', '2026-12-21 08:55:51.670');
INSERT INTO `parcel_status_history` (`id`, `parcelId`, `status`, `comment`, `agentId`, `agentName`, `createdAt`) VALUES ('cmxx3nm61004hss9d0px1xhf9', 'cmxx3nm5y004ess9dqjpurv8g', 'RECEIVED_AT_WAREHOUSE', 'Colis réceptionné et pesé au hub Paris-Nord.', 'cmxx3nm3f0045ss9d23ugrgt6', 'Camille Lefèvre', '2026-12-21 08:55:51.670');
INSERT INTO `parcel_status_history` (`id`, `parcelId`, `status`, `comment`, `agentId`, `agentName`, `createdAt`) VALUES ('cmxx3nm61004iss9dyds9xvs7', 'cmxx3nm5y004ess9dqjpurv8g', 'STORED', 'Stocké en emplacement ZONE-A-R1.', 'cmxx3nm3f0045ss9d23ugrgt6', 'Camille Lefèvre', '2026-12-21 08:55:51.670');
INSERT INTO `parcel_status_history` (`id`, `parcelId`, `status`, `comment`, `agentId`, `agentName`, `createdAt`) VALUES ('cmxx3nm6m004lss9d4j3sjyly', 'cmxx3nm6j004kss9dkwr00ckw', 'DECLARED', 'Déclaration initiale enregistrée (donnée de démonstration).', NULL, NULL, '2026-12-21 08:55:51.691');
INSERT INTO `parcel_status_history` (`id`, `parcelId`, `status`, `comment`, `agentId`, `agentName`, `createdAt`) VALUES ('cmxx3nm6m004mss9dlvrmqnwp', 'cmxx3nm6j004kss9dkwr00ckw', 'ACCEPTED', 'Déclaration vérifiée et acceptée par l\'équipe.', 'cmxx3nm300044ss9dpnjkpguy', 'Hery Randrianarisoa', '2026-12-21 08:55:51.691');
INSERT INTO `parcel_status_history` (`id`, `parcelId`, `status`, `comment`, `agentId`, `agentName`, `createdAt`) VALUES ('cmxx3nm6m004nss9due6x8c0z', 'cmxx3nm6j004kss9dkwr00ckw', 'RECEIVED_AT_WAREHOUSE', 'Colis réceptionné et pesé au hub Paris-Nord.', 'cmxx3nm3f0045ss9d23ugrgt6', 'Camille Lefèvre', '2026-12-21 08:55:51.691');
INSERT INTO `parcel_status_history` (`id`, `parcelId`, `status`, `comment`, `agentId`, `agentName`, `createdAt`) VALUES ('cmxx3nm6m004oss9dz7zo10l3', 'cmxx3nm6j004kss9dkwr00ckw', 'STORED', 'Stocké en emplacement ZONE-A-R2.', 'cmxx3nm3f0045ss9d23ugrgt6', 'Camille Lefèvre', '2026-12-21 08:55:51.691');
INSERT INTO `parcel_status_history` (`id`, `parcelId`, `status`, `comment`, `agentId`, `agentName`, `createdAt`) VALUES ('cmxx3nm7g004tss9d2efi34ef', 'cmxx3nm7f004sss9drk0z79c3', 'DECLARED', 'Déclaration initiale enregistrée (donnée de démonstration).', NULL, NULL, '2026-12-21 08:55:51.723');
INSERT INTO `parcel_status_history` (`id`, `parcelId`, `status`, `comment`, `agentId`, `agentName`, `createdAt`) VALUES ('cmxx3nm7g004uss9d2nz28oxz', 'cmxx3nm7f004sss9drk0z79c3', 'ACCEPTED', 'Déclaration vérifiée et acceptée par l\'équipe.', 'cmxx3nm300044ss9dpnjkpguy', 'Hery Randrianarisoa', '2026-12-21 08:55:51.723');
INSERT INTO `parcel_status_history` (`id`, `parcelId`, `status`, `comment`, `agentId`, `agentName`, `createdAt`) VALUES ('cmxx3nm7g004vss9dwtwjv1ii', 'cmxx3nm7f004sss9drk0z79c3', 'RECEIVED_AT_WAREHOUSE', 'Colis réceptionné et pesé au hub Paris-Nord.', 'cmxx3nm3f0045ss9d23ugrgt6', 'Camille Lefèvre', '2026-12-21 08:55:51.723');
INSERT INTO `parcel_status_history` (`id`, `parcelId`, `status`, `comment`, `agentId`, `agentName`, `createdAt`) VALUES ('cmxx3nm7g004wss9d99soycwf', 'cmxx3nm7f004sss9drk0z79c3', 'STORED', 'Stocké en emplacement ZONE-A-R3.', 'cmxx3nm3f0045ss9d23ugrgt6', 'Camille Lefèvre', '2026-12-21 08:55:51.723');
INSERT INTO `parcel_status_history` (`id`, `parcelId`, `status`, `comment`, `agentId`, `agentName`, `createdAt`) VALUES ('cmxx3nm870051ss9d4p7m96mm', 'cmxx3nm860050ss9dk8lqivmv', 'DECLARED', 'Déclaration initiale enregistrée (donnée de démonstration).', NULL, NULL, '2026-12-21 08:55:51.750');
INSERT INTO `parcel_status_history` (`id`, `parcelId`, `status`, `comment`, `agentId`, `agentName`, `createdAt`) VALUES ('cmxx3nm870052ss9dagx65fjj', 'cmxx3nm860050ss9dk8lqivmv', 'ACCEPTED', 'Déclaration vérifiée et acceptée par l\'équipe.', 'cmxx3nm300044ss9dpnjkpguy', 'Hery Randrianarisoa', '2026-12-21 08:55:51.750');
INSERT INTO `parcel_status_history` (`id`, `parcelId`, `status`, `comment`, `agentId`, `agentName`, `createdAt`) VALUES ('cmxx3nm870053ss9dyzmz9jmq', 'cmxx3nm860050ss9dk8lqivmv', 'RECEIVED_AT_WAREHOUSE', 'Colis réceptionné et pesé au hub Paris-Nord.', 'cmxx3nm3f0045ss9d23ugrgt6', 'Camille Lefèvre', '2026-12-21 08:55:51.750');
INSERT INTO `parcel_status_history` (`id`, `parcelId`, `status`, `comment`, `agentId`, `agentName`, `createdAt`) VALUES ('cmxx3nm870054ss9ddjfcq6mk', 'cmxx3nm860050ss9dk8lqivmv', 'STORED', 'Stocké en emplacement ZONE-A-R4.', 'cmxx3nm3f0045ss9d23ugrgt6', 'Camille Lefèvre', '2026-12-21 08:55:51.750');
INSERT INTO `parcel_status_history` (`id`, `parcelId`, `status`, `comment`, `agentId`, `agentName`, `createdAt`) VALUES ('cmxx3nm8o0057ss9d6ilmqv4w', 'cmxx3nm8m0056ss9dce41bkqu', 'DECLARED', 'Déclaration initiale enregistrée (donnée de démonstration).', NULL, NULL, '2026-12-21 08:55:51.766');
INSERT INTO `parcel_status_history` (`id`, `parcelId`, `status`, `comment`, `agentId`, `agentName`, `createdAt`) VALUES ('cmxx3nm8o0058ss9da6xfya2g', 'cmxx3nm8m0056ss9dce41bkqu', 'ACCEPTED', 'Déclaration vérifiée et acceptée par l\'équipe.', 'cmxx3nm300044ss9dpnjkpguy', 'Hery Randrianarisoa', '2026-12-21 08:55:51.766');
INSERT INTO `parcel_status_history` (`id`, `parcelId`, `status`, `comment`, `agentId`, `agentName`, `createdAt`) VALUES ('cmxx3nm8o0059ss9d2uv4uw9y', 'cmxx3nm8m0056ss9dce41bkqu', 'RECEIVED_AT_WAREHOUSE', 'Colis réceptionné et pesé au hub Paris-Nord.', 'cmxx3nm3f0045ss9d23ugrgt6', 'Camille Lefèvre', '2026-12-21 08:55:51.766');
INSERT INTO `parcel_status_history` (`id`, `parcelId`, `status`, `comment`, `agentId`, `agentName`, `createdAt`) VALUES ('cmxx3nm8o005ass9d0497s80e', 'cmxx3nm8m0056ss9dce41bkqu', 'STORED', 'Stocké en emplacement ZONE-B-R1.', 'cmxx3nm3f0045ss9d23ugrgt6', 'Camille Lefèvre', '2026-12-21 08:55:51.766');
INSERT INTO `parcel_status_history` (`id`, `parcelId`, `status`, `comment`, `agentId`, `agentName`, `createdAt`) VALUES ('cmxx3nm95005dss9ddmq57o21', 'cmxx3nm93005css9d2q0w2m8w', 'DECLARED', 'Déclaration initiale enregistrée (donnée de démonstration).', NULL, NULL, '2026-12-21 08:55:51.783');
INSERT INTO `parcel_status_history` (`id`, `parcelId`, `status`, `comment`, `agentId`, `agentName`, `createdAt`) VALUES ('cmxx3nm95005ess9ddpm01bwr', 'cmxx3nm93005css9d2q0w2m8w', 'ACCEPTED', 'Déclaration vérifiée et acceptée par l\'équipe.', 'cmxx3nm300044ss9dpnjkpguy', 'Hery Randrianarisoa', '2026-12-21 08:55:51.783');
INSERT INTO `parcel_status_history` (`id`, `parcelId`, `status`, `comment`, `agentId`, `agentName`, `createdAt`) VALUES ('cmxx3nm95005fss9dks14pe5o', 'cmxx3nm93005css9d2q0w2m8w', 'RECEIVED_AT_WAREHOUSE', 'Colis réceptionné et pesé au hub Paris-Nord.', 'cmxx3nm3f0045ss9d23ugrgt6', 'Camille Lefèvre', '2026-12-21 08:55:51.783');
INSERT INTO `parcel_status_history` (`id`, `parcelId`, `status`, `comment`, `agentId`, `agentName`, `createdAt`) VALUES ('cmxx3nm95005gss9dlt22znkm', 'cmxx3nm93005css9d2q0w2m8w', 'STORED', 'Stocké en emplacement ZONE-B-R2.', 'cmxx3nm3f0045ss9d23ugrgt6', 'Camille Lefèvre', '2026-12-21 08:55:51.783');
INSERT INTO `parcel_status_history` (`id`, `parcelId`, `status`, `comment`, `agentId`, `agentName`, `createdAt`) VALUES ('cmxx3nm9l005jss9dqnsk5li5', 'cmxx3nm9k005iss9d9r07sgpp', 'DECLARED', 'Déclaration initiale enregistrée (donnée de démonstration).', NULL, NULL, '2026-12-21 08:55:51.800');
INSERT INTO `parcel_status_history` (`id`, `parcelId`, `status`, `comment`, `agentId`, `agentName`, `createdAt`) VALUES ('cmxx3nm9l005kss9d8j1tbsz6', 'cmxx3nm9k005iss9d9r07sgpp', 'ACCEPTED', 'Déclaration vérifiée et acceptée par l\'équipe.', 'cmxx3nm300044ss9dpnjkpguy', 'Hery Randrianarisoa', '2026-12-21 08:55:51.800');
INSERT INTO `parcel_status_history` (`id`, `parcelId`, `status`, `comment`, `agentId`, `agentName`, `createdAt`) VALUES ('cmxx3nma7005oss9d6ffxkh41', 'cmxx3nma6005nss9dzaagq3tc', 'DECLARED', 'Déclaration initiale enregistrée (donnée de démonstration).', NULL, NULL, '2026-12-21 08:55:51.822');
INSERT INTO `parcel_status_history` (`id`, `parcelId`, `status`, `comment`, `agentId`, `agentName`, `createdAt`) VALUES ('cmxx3nmb1005sss9dm36djdnz', 'cmxx3nm5y004ess9dqjpurv8g', 'ASSIGNED_TO_CONTAINER', 'Affecté au conteneur MSKU4829107', 'cmxx3nm300044ss9dpnjkpguy', 'Hery Randrianarisoa', '2026-12-21 08:55:51.853');
INSERT INTO `parcel_status_history` (`id`, `parcelId`, `status`, `comment`, `agentId`, `agentName`, `createdAt`) VALUES ('cmxx3nmbb005uss9dp0dp5p99', 'cmxx3nm6j004kss9dkwr00ckw', 'ASSIGNED_TO_CONTAINER', 'Affecté au conteneur MSKU4829107', 'cmxx3nm300044ss9dpnjkpguy', 'Hery Randrianarisoa', '2026-12-21 08:55:51.863');
INSERT INTO `parcel_status_history` (`id`, `parcelId`, `status`, `comment`, `agentId`, `agentName`, `createdAt`) VALUES ('cmxx3nmbm005wss9d87oqepyg', 'cmxx3nm7f004sss9drk0z79c3', 'ASSIGNED_TO_CONTAINER', 'Affecté au conteneur MSKU4829107', 'cmxx3nm300044ss9dpnjkpguy', 'Hery Randrianarisoa', '2026-12-21 08:55:51.874');
INSERT INTO `parcel_status_history` (`id`, `parcelId`, `status`, `comment`, `agentId`, `agentName`, `createdAt`) VALUES ('cmxx3nmbw005yss9dgudj0u7f', 'cmxx3nm860050ss9dk8lqivmv', 'ASSIGNED_TO_CONTAINER', 'Affecté au conteneur MSKU4829107', 'cmxx3nm300044ss9dpnjkpguy', 'Hery Randrianarisoa', '2026-12-21 08:55:51.884');

-- Donnees pour `pickup_requests` (4 lignes)
INSERT INTO `pickup_requests` (`id`, `parcelId`, `address`, `address2`, `postalCode`, `city`, `country`, `contactName`, `contactPhone`, `accessInstructions`, `preferredDate`, `preferredSlot`, `latitude`, `longitude`, `status`, `isDemo`, `createdAt`, `updatedAt`) VALUES ('cmxx3nm6s004pss9dvgqmhniz', 'cmxx3nm6j004kss9dkwr00ckw', '42 Rue de la République', NULL, '69002', 'Lyon', 'France', 'Marie Rasolofo', '+33 6 45 78 90 12', 'Interphone loge gardien, accès cour intérieure.', '2026-12-03 08:00:00.000', '10:00 - 12:00', '45.76404300', '4.83565900', 'COMPLETED', 1, '2026-12-21 08:55:51.700', '2026-12-21 08:55:51.700');
INSERT INTO `pickup_requests` (`id`, `parcelId`, `address`, `address2`, `postalCode`, `city`, `country`, `contactName`, `contactPhone`, `accessInstructions`, `preferredDate`, `preferredSlot`, `latitude`, `longitude`, `status`, `isDemo`, `createdAt`, `updatedAt`) VALUES ('cmxx3nm7m004xss9d090o61v2', 'cmxx3nm7f004sss9drk0z79c3', '15 Boulevard Voltaire', NULL, '75011', 'Paris', 'France', 'Jean Rakoto', '+33 6 45 78 90 12', 'Interphone loge gardien, accès cour intérieure.', '2026-12-03 08:00:00.000', '10:00 - 12:00', '48.86482400', '2.37124800', 'COMPLETED', 1, '2026-12-21 08:55:51.730', '2026-12-21 08:55:51.730');
INSERT INTO `pickup_requests` (`id`, `parcelId`, `address`, `address2`, `postalCode`, `city`, `country`, `contactName`, `contactPhone`, `accessInstructions`, `preferredDate`, `preferredSlot`, `latitude`, `longitude`, `status`, `isDemo`, `createdAt`, `updatedAt`) VALUES ('cmxx3nm9s005lss9d60avjocl', 'cmxx3nm9k005iss9d9r07sgpp', '18 Rue Saint-Ferréol', NULL, '13001', 'Marseille', 'France', 'Marie Rasolofo', '+33 6 45 78 90 12', 'Interphone loge gardien, accès cour intérieure.', '2026-12-03 08:00:00.000', '10:00 - 12:00', '43.29510000', '5.37710000', 'SCHEDULED', 1, '2026-12-21 08:55:51.808', '2026-12-21 08:55:51.808');
INSERT INTO `pickup_requests` (`id`, `parcelId`, `address`, `address2`, `postalCode`, `city`, `country`, `contactName`, `contactPhone`, `accessInstructions`, `preferredDate`, `preferredSlot`, `latitude`, `longitude`, `status`, `isDemo`, `createdAt`, `updatedAt`) VALUES ('cmxx3nmad005pss9d4t1jnkfx', 'cmxx3nma6005nss9dzaagq3tc', '8 Place Bellecour', NULL, '69002', 'Lyon', 'France', 'Jean Rakoto', '+33 6 45 78 90 12', 'Interphone loge gardien, accès cour intérieure.', '2026-12-03 08:00:00.000', '10:00 - 12:00', '45.75781300', '4.83201100', 'REQUESTED', 1, '2026-12-21 08:55:51.829', '2026-12-21 08:55:51.829');

-- Donnees pour `pickup_assignments` (3 lignes)
INSERT INTO `pickup_assignments` (`id`, `pickupRequestId`, `agentId`, `scheduledDate`, `scheduledSlot`, `completedAt`, `comment`, `status`, `createdAt`, `updatedAt`) VALUES ('cmxx3nm71004qss9ddk6pmnzu', 'cmxx3nm6s004pss9dvgqmhniz', 'cmxx3nm3y0046ss9d660thiua', '2026-12-03 09:00:00.000', '10:00 - 12:00', '2026-12-21 08:55:51.707', 'Tournée secteur validée.', 'COMPLETED', '2026-12-21 08:55:51.709', '2026-12-21 08:55:51.709');
INSERT INTO `pickup_assignments` (`id`, `pickupRequestId`, `agentId`, `scheduledDate`, `scheduledSlot`, `completedAt`, `comment`, `status`, `createdAt`, `updatedAt`) VALUES ('cmxx3nm7r004yss9d4dsv1xej', 'cmxx3nm7m004xss9d090o61v2', 'cmxx3nm3y0046ss9d660thiua', '2026-12-03 09:00:00.000', '10:00 - 12:00', '2026-12-21 08:55:51.734', 'Tournée secteur validée.', 'COMPLETED', '2026-12-21 08:55:51.735', '2026-12-21 08:55:51.735');
INSERT INTO `pickup_assignments` (`id`, `pickupRequestId`, `agentId`, `scheduledDate`, `scheduledSlot`, `completedAt`, `comment`, `status`, `createdAt`, `updatedAt`) VALUES ('cmxx3nm9y005mss9dcv15ifh7', 'cmxx3nm9s005lss9d60avjocl', 'cmxx3nm3y0046ss9d660thiua', '2026-12-03 09:00:00.000', '10:00 - 12:00', NULL, 'Tournée secteur validée.', 'SCHEDULED', '2026-12-21 08:55:51.814', '2026-12-21 08:55:51.814');

-- Donnees pour `pickup_schedules` (3 lignes)
INSERT INTO `pickup_schedules` (`id`, `title`, `city`, `postalCode`, `region`, `meetingPoint`, `collectionDate`, `startTime`, `endTime`, `driverName`, `contactPhone`, `notes`, `status`, `isPublished`, `isDemo`, `createdAt`, `updatedAt`, `collectionEndDate`) VALUES ('cmxxnqa570000fk9dngmiz1z3', 'Collecte Île-de-France / Paris Est & Nord', 'Paris', '75011', 'Île-de-France', 'Place de la Nation & enlèvements à domicile Paris / 93 / 95', '2026-12-25 07:00:00.000', '08:30', '13:00', 'Thomas Moreau', '+33 6 33 44 55 66', 'Enlèvement direct à votre adresse sur créneau ou dépôt au point de regroupement.', 'OPEN', 1, 1, '2026-12-21 18:17:48.379', '2026-12-21 18:17:48.379', '2026-12-27 07:00:00.000');
INSERT INTO `pickup_schedules` (`id`, `title`, `city`, `postalCode`, `region`, `meetingPoint`, `collectionDate`, `startTime`, `endTime`, `driverName`, `contactPhone`, `notes`, `status`, `isPublished`, `isDemo`, `createdAt`, `updatedAt`, `collectionEndDate`) VALUES ('cmxxnqa570001fk9d97lt8q89', 'Tournée Grand Lyon & Villeurbanne', 'Lyon', '69002', 'Auvergne-Rhône-Alpes', 'Secteur Part-Dieu / Presqu\'île & collecte à domicile Grand Lyon', '2026-12-28 07:00:00.000', '09:00', '16:00', 'Thomas Moreau', '+33 6 33 44 55 66', 'Cartons, électroménager et palettes acceptés. Déclaration préalable recommandée.', 'OPEN', 1, 1, '2026-12-21 18:17:48.379', '2026-12-21 18:17:48.379', '2026-12-30 07:00:00.000');
INSERT INTO `pickup_schedules` (`id`, `title`, `city`, `postalCode`, `region`, `meetingPoint`, `collectionDate`, `startTime`, `endTime`, `driverName`, `contactPhone`, `notes`, `status`, `isPublished`, `isDemo`, `createdAt`, `updatedAt`, `collectionEndDate`) VALUES ('cmxxnqa570002fk9dnnp5s8k1', 'Collecte Marseille & Aix-en-Provence', 'Marseille', '13002', 'Provence-Alpes-Côte d\'Azur', 'Zone Arenc / Joliette & enlèvement agglomération marseillaise', '2027-01-01 07:00:00.000', '09:30', '17:00', 'Équipe Sud Export', '+33 6 42 18 90 32', 'Tournée mensuelle PACA avant acheminement vers notre hub du Havre.', 'OPEN', 1, 1, '2026-12-21 18:17:48.379', '2026-12-21 18:17:48.379', '2027-01-03 07:00:00.000');

-- Donnees pour `warehouses` (1 lignes)
INSERT INTO `warehouses` (`id`, `name`, `address`, `city`, `postalCode`, `country`, `phone`, `email`, `openingHours`, `instructions`, `isActive`, `createdAt`, `updatedAt`) VALUES ('cmxx3nltd003tss9dpxnichu1', 'Hub Principal Paris-Nord / Gonesse', '18 Avenue des Docks Maritimes', 'Gonesse', '95500', 'France', '+33 1 84 60 24 10', 'entrepot@exportation-plateforme.fr', 'Lun - Ven : 08h30 - 18h00 | Sam : 09h00 - 13h00', 'Accès Poids Lourds & Utilitaires par le Portail B. Présenter la référence COL-...', 1, '2026-12-21 08:55:51.217', '2026-12-21 08:55:51.217');

-- Donnees pour `warehouse_locations` (10 lignes)
INSERT INTO `warehouse_locations` (`id`, `warehouseId`, `code`, `zone`, `shelf`, `level`, `isOccupied`) VALUES ('cmxx3nltl003uss9di1jwdfpc', 'cmxx3nltd003tss9dpxnichu1', 'ZONE-A-R1', 'A', 'R1', 'RDC', 1);
INSERT INTO `warehouse_locations` (`id`, `warehouseId`, `code`, `zone`, `shelf`, `level`, `isOccupied`) VALUES ('cmxx3nltr003vss9d82tvhj16', 'cmxx3nltd003tss9dpxnichu1', 'ZONE-A-R2', 'A', 'R2', 'RDC', 1);
INSERT INTO `warehouse_locations` (`id`, `warehouseId`, `code`, `zone`, `shelf`, `level`, `isOccupied`) VALUES ('cmxx3nlty003wss9d6ii53o18', 'cmxx3nltd003tss9dpxnichu1', 'ZONE-A-R3', 'A', 'R3', 'RDC', 1);
INSERT INTO `warehouse_locations` (`id`, `warehouseId`, `code`, `zone`, `shelf`, `level`, `isOccupied`) VALUES ('cmxx3nlu4003xss9d0x9wlwkf', 'cmxx3nltd003tss9dpxnichu1', 'ZONE-A-R4', 'A', 'R4', 'RDC', 1);
INSERT INTO `warehouse_locations` (`id`, `warehouseId`, `code`, `zone`, `shelf`, `level`, `isOccupied`) VALUES ('cmxx3nlua003yss9dgrv2hgxf', 'cmxx3nltd003tss9dpxnichu1', 'ZONE-B-R1', 'B', 'R1', 'RDC', 0);
INSERT INTO `warehouse_locations` (`id`, `warehouseId`, `code`, `zone`, `shelf`, `level`, `isOccupied`) VALUES ('cmxx3nluf003zss9dag8su3c4', 'cmxx3nltd003tss9dpxnichu1', 'ZONE-B-R2', 'B', 'R2', 'RDC', 0);
INSERT INTO `warehouse_locations` (`id`, `warehouseId`, `code`, `zone`, `shelf`, `level`, `isOccupied`) VALUES ('cmxx3nluk0040ss9ddl1n0xp8', 'cmxx3nltd003tss9dpxnichu1', 'ZONE-B-R3', 'B', 'R3', 'RDC', 0);
INSERT INTO `warehouse_locations` (`id`, `warehouseId`, `code`, `zone`, `shelf`, `level`, `isOccupied`) VALUES ('cmxx3nlup0041ss9d67pg8ree', 'cmxx3nltd003tss9dpxnichu1', 'ZONE-C-PAL1', 'C', 'PAL1', 'RDC', 0);
INSERT INTO `warehouse_locations` (`id`, `warehouseId`, `code`, `zone`, `shelf`, `level`, `isOccupied`) VALUES ('cmxx3nluu0042ss9dmo6uucro', 'cmxx3nltd003tss9dpxnichu1', 'ZONE-C-PAL2', 'C', 'PAL2', 'RDC', 0);
INSERT INTO `warehouse_locations` (`id`, `warehouseId`, `code`, `zone`, `shelf`, `level`, `isOccupied`) VALUES ('cmxx3nluz0043ss9dko26n7zs', 'cmxx3nltd003tss9dpxnichu1', 'QUAI-EXP-01', 'EXP', '01', 'RDC', 0);

-- Donnees pour `warehouse_receptions` (6 lignes)
INSERT INTO `warehouse_receptions` (`id`, `parcelId`, `warehouseId`, `locationId`, `agentId`, `measuredWeightKg`, `measuredLengthCm`, `measuredWidthCm`, `measuredHeightCm`, `measuredVolumeM3`, `condition`, `observations`, `isDemo`, `receivedAt`, `createdAt`, `updatedAt`) VALUES ('cmxx3nm68004jss9d328ehgbu', 'cmxx3nm5y004ess9dqjpurv8g', 'cmxx3nltd003tss9dpxnichu1', 'cmxx3nltl003uss9di1jwdfpc', 'cmxx3nm3f0045ss9d23ugrgt6', '68.000', '120.00', '80.00', '95.00', '0.912000', 'BON_ETAT', 'Emballage intègre, étiquetage conforme.', 1, '2026-12-21 08:55:51.680', '2026-12-21 08:55:51.680', '2026-12-21 08:55:51.680');
INSERT INTO `warehouse_receptions` (`id`, `parcelId`, `warehouseId`, `locationId`, `agentId`, `measuredWeightKg`, `measuredLengthCm`, `measuredWidthCm`, `measuredHeightCm`, `measuredVolumeM3`, `condition`, `observations`, `isDemo`, `receivedAt`, `createdAt`, `updatedAt`) VALUES ('cmxx3nm77004rss9d7h7hj41b', 'cmxx3nm6j004kss9dkwr00ckw', 'cmxx3nltd003tss9dpxnichu1', 'cmxx3nltr003vss9d82tvhj16', 'cmxx3nm3f0045ss9d23ugrgt6', '340.000', '180.00', '120.00', '150.00', '3.240000', 'BON_ETAT', 'Emballage intègre, étiquetage conforme.', 1, '2026-12-21 08:55:51.715', '2026-12-21 08:55:51.715', '2026-12-21 08:55:51.715');
INSERT INTO `warehouse_receptions` (`id`, `parcelId`, `warehouseId`, `locationId`, `agentId`, `measuredWeightKg`, `measuredLengthCm`, `measuredWidthCm`, `measuredHeightCm`, `measuredVolumeM3`, `condition`, `observations`, `isDemo`, `receivedAt`, `createdAt`, `updatedAt`) VALUES ('cmxx3nm7x004zss9dzit6945u', 'cmxx3nm7f004sss9drk0z79c3', 'cmxx3nltd003tss9dpxnichu1', 'cmxx3nlty003wss9d6ii53o18', 'cmxx3nm3f0045ss9d23ugrgt6', '215.000', '200.00', '140.00', '180.00', '5.040000', 'BON_ETAT', 'Emballage intègre, étiquetage conforme.', 1, '2026-12-21 08:55:51.741', '2026-12-21 08:55:51.741', '2026-12-21 08:55:51.741');
INSERT INTO `warehouse_receptions` (`id`, `parcelId`, `warehouseId`, `locationId`, `agentId`, `measuredWeightKg`, `measuredLengthCm`, `measuredWidthCm`, `measuredHeightCm`, `measuredVolumeM3`, `condition`, `observations`, `isDemo`, `receivedAt`, `createdAt`, `updatedAt`) VALUES ('cmxx3nm8d0055ss9detsviot5', 'cmxx3nm860050ss9dk8lqivmv', 'cmxx3nltd003tss9dpxnichu1', 'cmxx3nlu4003xss9d0x9wlwkf', 'cmxx3nm3f0045ss9d23ugrgt6', '410.000', '150.00', '120.00', '120.00', '2.160000', 'BON_ETAT', 'Emballage intègre, étiquetage conforme.', 1, '2026-12-21 08:55:51.757', '2026-12-21 08:55:51.757', '2026-12-21 08:55:51.757');
INSERT INTO `warehouse_receptions` (`id`, `parcelId`, `warehouseId`, `locationId`, `agentId`, `measuredWeightKg`, `measuredLengthCm`, `measuredWidthCm`, `measuredHeightCm`, `measuredVolumeM3`, `condition`, `observations`, `isDemo`, `receivedAt`, `createdAt`, `updatedAt`) VALUES ('cmxx3nm8u005bss9d4m70vpk6', 'cmxx3nm8m0056ss9dce41bkqu', 'cmxx3nltd003tss9dpxnichu1', 'cmxx3nlua003yss9dgrv2hgxf', 'cmxx3nm3f0045ss9d23ugrgt6', '145.000', '160.00', '100.00', '110.00', '1.760000', 'BON_ETAT', 'Emballage intègre, étiquetage conforme.', 1, '2026-12-21 08:55:51.774', '2026-12-21 08:55:51.774', '2026-12-21 08:55:51.774');
INSERT INTO `warehouse_receptions` (`id`, `parcelId`, `warehouseId`, `locationId`, `agentId`, `measuredWeightKg`, `measuredLengthCm`, `measuredWidthCm`, `measuredHeightCm`, `measuredVolumeM3`, `condition`, `observations`, `isDemo`, `receivedAt`, `createdAt`, `updatedAt`) VALUES ('cmxx3nm9c005hss9dzh3fiui7', 'cmxx3nm93005css9d2q0w2m8w', 'cmxx3nltd003tss9dpxnichu1', 'cmxx3nluf003zss9dag8su3c4', 'cmxx3nm3f0045ss9d23ugrgt6', '120.000', '110.00', '90.00', '85.00', '0.841500', 'BON_ETAT', 'Emballage intègre, étiquetage conforme.', 1, '2026-12-21 08:55:51.792', '2026-12-21 08:55:51.792', '2026-12-21 08:55:51.792');

-- Donnees pour `container_templates` (3 lignes)
INSERT INTO `container_templates` (`id`, `name`, `type`, `capacityM3`, `maxWeightKg`, `innerLengthCm`, `innerWidthCm`, `innerHeightCm`, `description`, `isActive`, `createdAt`, `updatedAt`) VALUES ('cmxx3nlso003qss9dm2s16tcd', '20 pieds Standard', 'TWENTY_FT', '33.20', '21700.00', '589.00', '235.00', '239.00', 'Format polyvalent idéal pour groupage mixte.', 1, '2026-12-21 08:55:51.192', '2026-12-21 18:55:20.969');
INSERT INTO `container_templates` (`id`, `name`, `type`, `capacityM3`, `maxWeightKg`, `innerLengthCm`, `innerWidthCm`, `innerHeightCm`, `description`, `isActive`, `createdAt`, `updatedAt`) VALUES ('cmxx3nlsv003rss9dol8gji7e', '40 pieds Standard', 'FORTY_FT', '67.70', '26680.00', '1203.00', '235.00', '239.00', 'Grande capacité volumétrique.', 1, '2026-12-21 08:55:51.199', '2026-12-21 18:55:20.979');
INSERT INTO `container_templates` (`id`, `name`, `type`, `capacityM3`, `maxWeightKg`, `innerLengthCm`, `innerWidthCm`, `innerHeightCm`, `description`, `isActive`, `createdAt`, `updatedAt`) VALUES ('cmxx3nlt3003sss9d2sylmrvz', '40 pieds High Cube', 'FORTY_FT_HC', '76.30', '26580.00', '1203.00', '235.00', '269.00', 'Hauteur majorée pour marchandises volumineuses.', 1, '2026-12-21 08:55:51.207', '2026-12-21 18:55:20.989');

-- Donnees pour `containers` (1 lignes)
INSERT INTO `containers` (`id`, `containerNumber`, `type`, `customTypeName`, `capacityM3`, `maxWeightKg`, `innerLengthCm`, `innerWidthCm`, `innerHeightCm`, `usedVolumeM3`, `usedWeightKg`, `departurePort`, `arrivalPort`, `shippingCompany`, `bookingReference`, `plannedDepartureDate`, `plannedArrivalDate`, `actualDepartureDate`, `actualArrivalDate`, `status`, `isLocked`, `lockedAt`, `lockedById`, `manifestGeneratedAt`, `isDemo`, `alertThreshold50`, `alertThreshold75`, `alertThreshold90`, `alertThresholds`, `createdAt`, `updatedAt`) VALUES ('cmxx3nmao005qss9dbxfbfh2t', 'MSKU4829107', 'TWENTY_FT', NULL, '33.20', '21700.00', '589.00', '235.00', '239.00', '11.352000', '1033.000', 'Port du Havre (FRLEH)', 'Port de Toamasina (MGTMM)', 'CMA CGM', 'BKG-FRMDG-2026-884', '2026-12-12 07:00:00.000', '2027-01-08 13:00:00.000', NULL, NULL, 'LOADING', 0, NULL, NULL, NULL, 1, 1, 1, 1, NULL, '2026-12-21 08:55:51.840', '2026-12-21 08:55:51.840');

-- Donnees pour `container_parcels` (4 lignes)
INSERT INTO `container_parcels` (`id`, `containerId`, `parcelId`, `assignedById`, `volumeM3`, `weightKg`, `assignedAt`) VALUES ('cmxx3nmav005rss9d2nh0umb7', 'cmxx3nmao005qss9dbxfbfh2t', 'cmxx3nm5y004ess9dqjpurv8g', 'cmxx3nm300044ss9dpnjkpguy', '0.912000', '68.000', '2026-12-21 08:55:51.847');
INSERT INTO `container_parcels` (`id`, `containerId`, `parcelId`, `assignedById`, `volumeM3`, `weightKg`, `assignedAt`) VALUES ('cmxx3nmb6005tss9dh5o5xzd3', 'cmxx3nmao005qss9dbxfbfh2t', 'cmxx3nm6j004kss9dkwr00ckw', 'cmxx3nm300044ss9dpnjkpguy', '3.240000', '340.000', '2026-12-21 08:55:51.858');
INSERT INTO `container_parcels` (`id`, `containerId`, `parcelId`, `assignedById`, `volumeM3`, `weightKg`, `assignedAt`) VALUES ('cmxx3nmbh005vss9d8qzkhvn3', 'cmxx3nmao005qss9dbxfbfh2t', 'cmxx3nm7f004sss9drk0z79c3', 'cmxx3nm300044ss9dpnjkpguy', '5.040000', '215.000', '2026-12-21 08:55:51.869');
INSERT INTO `container_parcels` (`id`, `containerId`, `parcelId`, `assignedById`, `volumeM3`, `weightKg`, `assignedAt`) VALUES ('cmxx3nmbr005xss9di1uld1tf', 'cmxx3nmao005qss9dbxfbfh2t', 'cmxx3nm860050ss9dk8lqivmv', 'cmxx3nm300044ss9dpnjkpguy', '2.160000', '410.000', '2026-12-21 08:55:51.879');

-- Donnees pour `shipments` (1 lignes)
INSERT INTO `shipments` (`id`, `reference`, `containerId`, `billOfLading`, `shippingCompany`, `departurePort`, `arrivalPort`, `plannedDepartureDate`, `actualDepartureDate`, `plannedArrivalDate`, `actualArrivalDate`, `status`, `isDemo`, `createdAt`, `updatedAt`) VALUES ('cmxx3nmc2005zss9drctpbd0s', 'EXP-2026-0014', 'cmxx3nmao005qss9dbxfbfh2t', 'BL-CMACGM-88412', 'CMA CGM', 'Port du Havre (FRLEH)', 'Port de Toamasina (MGTMM)', '2026-12-12 07:00:00.000', NULL, '2027-01-08 13:00:00.000', NULL, 'LOADING', 1, '2026-12-21 08:55:51.890', '2026-12-21 08:55:51.890');

-- Donnees pour `shipment_timeline` (2 lignes)
INSERT INTO `shipment_timeline` (`id`, `shipmentId`, `status`, `title`, `description`, `location`, `createdAt`) VALUES ('cmxx3nmc50060ss9d31uije56', 'cmxx3nmc2005zss9drctpbd0s', 'PREPARATION', 'Dossier d\'expédition ouvert', 'Réservation maritime confirmée auprès de CMA CGM.', 'Gonesse, France', '2026-12-21 08:55:51.890');
INSERT INTO `shipment_timeline` (`id`, `shipmentId`, `status`, `title`, `description`, `location`, `createdAt`) VALUES ('cmxx3nmc50061ss9d34k1fugf', 'cmxx3nmc2005zss9drctpbd0s', 'LOADING', 'Groupage et chargement en cours', 'Consolidation des colis validés dans le conteneur MSKU4829107.', 'Hub Paris-Nord / Le Havre', '2026-12-21 08:55:51.890');

-- Donnees pour `tariffs` (2 lignes)
INSERT INTO `tariffs` (`id`, `name`, `description`, `pricePerKg`, `pricePerM3`, `pickupFee`, `extraFee`, `discountPercent`, `minimumCharge`, `currency`, `isActive`, `isDefault`, `billingBasis`, `validFrom`, `validTo`, `createdAt`, `updatedAt`) VALUES ('cmxx3nm4z004bss9dfrxd7pkr', 'Groupage Maritime Standard', 'Tarification mixte au volume (m³) ou au poids (kg), selon la valeur la plus avantageuse pour la manutention.', '3.80', '390.00', '35.00', '0.00', '0.00', '45.00', 'EUR', 1, 1, 'MAX', NULL, NULL, '2026-12-21 08:55:51.635', '2026-12-21 08:55:51.635');
INSERT INTO `tariffs` (`id`, `name`, `description`, `pricePerKg`, `pricePerM3`, `pickupFee`, `extraFee`, `discountPercent`, `minimumCharge`, `currency`, `isActive`, `isDefault`, `billingBasis`, `validFrom`, `validTo`, `createdAt`, `updatedAt`) VALUES ('cmxx3nm4z004css9dqlnm39wa', 'Tarif Volume Éco (Colis volumineux)', 'Idéal pour meubles, cartons textiles et marchandises légères mais volumineuses.', '2.50', '340.00', '40.00', '0.00', '5.00', '60.00', 'EUR', 1, 0, 'VOLUME', NULL, NULL, '2026-12-21 08:55:51.635', '2026-12-21 08:55:51.635');

-- Donnees pour `invoices` (1 lignes)
INSERT INTO `invoices` (`id`, `invoiceNumber`, `clientProfileId`, `subtotal`, `taxRate`, `taxAmount`, `discount`, `total`, `currency`, `status`, `dueDate`, `paidAt`, `notes`, `isDemo`, `createdAt`, `updatedAt`) VALUES ('cmxx3nmcg0062ss9dz9m3arh5', 'FAC-2026-0001', 'cmxx3nm4h0049ss9d7bqx22qh', '1280.00', '0.00', '0.00', '40.00', '1240.00', 'EUR', 'PARTIALLY_PAID', '2026-12-09 23:00:00.000', NULL, 'Groupage maritime France -> Toamasina (démo).', 1, '2026-12-21 08:55:51.904', '2026-12-21 08:55:51.904');

-- Donnees pour `invoice_items` (2 lignes)
INSERT INTO `invoice_items` (`id`, `invoiceId`, `parcelId`, `description`, `quantity`, `unitPrice`, `total`) VALUES ('cmxx3nmch0063ss9dejp3eh43', 'cmxx3nmcg0062ss9dz9m3arh5', 'cmxx3nm5y004ess9dqjpurv8g', 'Fret maritime lot matériel informatique (0.912 m³)', 1, '360.00', '360.00');
INSERT INTO `invoice_items` (`id`, `invoiceId`, `parcelId`, `description`, `quantity`, `unitPrice`, `total`) VALUES ('cmxx3nmci0064ss9dmucm16g9', 'cmxx3nmcg0062ss9dz9m3arh5', 'cmxx3nm6j004kss9dkwr00ckw', 'Fret maritime palettes vêtements + enlèvement Lyon', 1, '920.00', '920.00');

-- Donnees pour `quotes` (1 lignes)
INSERT INTO `quotes` (`id`, `quoteNumber`, `clientProfileId`, `subtotal`, `taxRate`, `taxAmount`, `discount`, `total`, `currency`, `validUntil`, `isAccepted`, `notes`, `isDemo`, `createdAt`, `updatedAt`) VALUES ('cmxx3nmcv0066ss9d8qjz43bb', 'DEV-2026-0001', 'cmxx3nm4n004ass9dpcju1q6u', '840.00', '0.00', '0.00', '0.00', '840.00', 'EUR', '2026-12-29 23:00:00.000', 1, 'Devis groupage électroménager et pièces auto.', 1, '2026-12-21 08:55:51.919', '2026-12-21 08:55:51.919');

-- Donnees pour `quote_items` (1 lignes)
INSERT INTO `quote_items` (`id`, `quoteId`, `parcelId`, `description`, `quantity`, `unitPrice`, `total`) VALUES ('cmxx3nmcx0067ss9d2pvgtyp0', 'cmxx3nmcv0066ss9d8qjz43bb', 'cmxx3nm7f004sss9drk0z79c3', 'Transport maritime électroménager + collecte Paris', 1, '840.00', '840.00');

-- Donnees pour `payments` (1 lignes)
INSERT INTO `payments` (`id`, `invoiceId`, `clientProfileId`, `amount`, `currency`, `method`, `reference`, `notes`, `isDemo`, `paidAt`, `createdAt`) VALUES ('cmxx3nmco0065ss9dm359v5tx', 'cmxx3nmcg0062ss9dz9m3arh5', 'cmxx3nm4h0049ss9d7bqx22qh', '640.00', 'EUR', 'Virement bancaire SEPA', 'VIR-2026-8812', 'Acompte 50% validé', 1, '2026-12-21 08:55:51.912', '2026-12-21 08:55:51.912');

-- Donnees pour `exchange_rates` (1 lignes)
INSERT INTO `exchange_rates` (`id`, `fromCurrency`, `toCurrency`, `rate`, `effectiveDate`, `createdAt`) VALUES ('cmxx3nm59004dss9dkb7v5tig', 'EUR', 'MGA', '4950.000000', '2026-10-31 23:00:00.000', '2026-12-21 08:55:51.645');

-- Donnees pour `notifications` (3 lignes)
INSERT INTO `notifications` (`id`, `userId`, `type`, `channel`, `deliveryStatus`, `title`, `message`, `link`, `isRead`, `metadata`, `createdAt`) VALUES ('cmxx3nmd90068ss9djbjkt7oh', 'cmxx3nm440047ss9d68rls1d5', 'PARCEL_UPDATE', 'IN_APP', 'DELIVERED', 'Colis affecté au conteneur MSKU4829107', 'Vos colis COL-DEMO-1001 et COL-DEMO-1002 ont été chargés pour le prochain départ vers Toamasina.', '/client/expeditions', 0, NULL, '2026-12-21 08:55:51.933');
INSERT INTO `notifications` (`id`, `userId`, `type`, `channel`, `deliveryStatus`, `title`, `message`, `link`, `isRead`, `metadata`, `createdAt`) VALUES ('cmxx3nmd90069ss9d5cn15bet', 'cmxx3nm440047ss9d68rls1d5', 'PAYMENT', 'IN_APP', 'DELIVERED', 'Paiement partiel enregistré', 'Un acompte de 640,00 € a été enregistré sur la facture FAC-2026-0001.', '/client/documents', 0, NULL, '2026-12-21 08:55:51.933');
INSERT INTO `notifications` (`id`, `userId`, `type`, `channel`, `deliveryStatus`, `title`, `message`, `link`, `isRead`, `metadata`, `createdAt`) VALUES ('cmxx3nmd9006ass9deul2inxh', 'cmxx3nm300044ss9dpnjkpguy', 'SYSTEM', 'IN_APP', 'DELIVERED', 'Conteneur MSKU4829107 en cours de groupage', 'Le conteneur de démonstration est en cours de chargement.', '/admin/conteneurs/cmxx3nmao005qss9dbxfbfh2t', 0, NULL, '2026-12-21 08:55:51.933');

-- Donnees pour `activity_logs` (2 lignes)
INSERT INTO `activity_logs` (`id`, `userId`, `action`, `entity`, `entityId`, `details`, `ipAddress`, `userAgent`, `createdAt`) VALUES ('cmxx3nmdf006bss9dnwl45hyq', 'cmxx3nm300044ss9dpnjkpguy', 'SEED_INIT', 'System', NULL, '{"message":"Initialisation du jeu de données de démonstration"}', NULL, NULL, '2026-12-21 08:55:51.939');
INSERT INTO `activity_logs` (`id`, `userId`, `action`, `entity`, `entityId`, `details`, `ipAddress`, `userAgent`, `createdAt`) VALUES ('cmxx3nmdf006css9du7nmi5az', 'cmxx3nm3f0045ss9d23ugrgt6', 'WAREHOUSE_RECEPTION', 'Parcel', NULL, '{"location":"ZONE-A-R1","reference":"COL-DEMO-1001"}', NULL, NULL, '2026-12-21 08:55:51.939');

-- Donnees pour `document_templates` (10 lignes)
INSERT INTO `document_templates` (`id`, `type`, `name`, `headerText`, `footerText`, `legalMentions`, `showLogo`, `isActive`, `updatedAt`) VALUES ('cmxx3nlr5003gss9dsqli08if', 'DECLARATION_RECEIPT', 'Reçu de déclaration', 'Plateforme France -> Madagascar', 'Conservez ce reçu pour le suivi et le dépôt.', NULL, 1, 1, '2026-12-21 18:55:20.861');
INSERT INTO `document_templates` (`id`, `type`, `name`, `headerText`, `footerText`, `legalMentions`, `showLogo`, `isActive`, `updatedAt`) VALUES ('cmxx3nlrb003hss9dj3whilxm', 'PICKUP_SLIP', 'Bon de collecte', 'Service enlèvement France', 'À signer lors de la remise au chauffeur.', NULL, 1, 1, '2026-12-21 18:55:20.874');
INSERT INTO `document_templates` (`id`, `type`, `name`, `headerText`, `footerText`, `legalMentions`, `showLogo`, `isActive`, `updatedAt`) VALUES ('cmxx3nlrf003iss9d261v3f38', 'RECEPTION_SLIP', 'Bon de réception entrepôt', 'Contrôle physique et pesée certifiée', 'Document officiel de prise en charge.', NULL, 1, 1, '2026-12-21 18:55:20.887');
INSERT INTO `document_templates` (`id`, `type`, `name`, `headerText`, `footerText`, `legalMentions`, `showLogo`, `isActive`, `updatedAt`) VALUES ('cmxx3nlrl003jss9d8an1m1zj', 'PARCEL_SHEET', 'Fiche signalétique colis', 'Identification logistique', 'Usage interne et client.', NULL, 1, 1, '2026-12-21 18:55:20.899');
INSERT INTO `document_templates` (`id`, `type`, `name`, `headerText`, `footerText`, `legalMentions`, `showLogo`, `isActive`, `updatedAt`) VALUES ('cmxx3nlrq003kss9dhurxfanx', 'QUOTE', 'Devis transport maritime', 'Estimation tarifaire configurable', 'Valable 30 jours.', NULL, 1, 1, '2026-12-21 18:55:20.908');
INSERT INTO `document_templates` (`id`, `type`, `name`, `headerText`, `footerText`, `legalMentions`, `showLogo`, `isActive`, `updatedAt`) VALUES ('cmxx3nlrv003lss9dhjkmni78', 'INVOICE', 'Facture client', 'Facturation groupage maritime', 'Règlement par virement, carte ou espèces.', NULL, 1, 1, '2026-12-21 18:55:20.917');
INSERT INTO `document_templates` (`id`, `type`, `name`, `headerText`, `footerText`, `legalMentions`, `showLogo`, `isActive`, `updatedAt`) VALUES ('cmxx3nls0003mss9dyh3vjglf', 'PAYMENT_RECEIPT', 'Justificatif de paiement', 'Attestation de règlement', 'Merci pour votre confiance.', NULL, 1, 1, '2026-12-21 18:55:20.928');
INSERT INTO `document_templates` (`id`, `type`, `name`, `headerText`, `footerText`, `legalMentions`, `showLogo`, `isActive`, `updatedAt`) VALUES ('cmxx3nls4003nss9dl5c2s99t', 'CONTAINER_MANIFEST', 'Manifeste du conteneur', 'Chargement consolidé certifié', 'Document douanier et maritime.', NULL, 1, 1, '2026-12-21 18:55:20.944');
INSERT INTO `document_templates` (`id`, `type`, `name`, `headerText`, `footerText`, `legalMentions`, `showLogo`, `isActive`, `updatedAt`) VALUES ('cmxx3nlsa003oss9dqc1a2fbn', 'PACKING_LIST', 'Liste de colisage', 'Packing List officielle', 'Conforme au manifeste.', NULL, 1, 1, '2026-12-21 18:55:20.950');
INSERT INTO `document_templates` (`id`, `type`, `name`, `headerText`, `footerText`, `legalMentions`, `showLogo`, `isActive`, `updatedAt`) VALUES ('cmxx3nlsf003pss9d2urzqrgv', 'SHIPMENT_REPORT', 'Rapport d\'expédition', 'Suivi maritime France -> Madagascar', 'EAY Trans.', NULL, 1, 1, '2026-12-21 18:55:20.956');

-- Donnees pour `company_settings` (1 lignes)
INSERT INTO `company_settings` (`id`, `companyName`, `logo`, `email`, `phone`, `whatsapp`, `website`, `address`, `city`, `postalCode`, `country`, `registrationNumber`, `vatNumber`, `defaultDeparturePort`, `defaultArrivalPort`, `defaultDepartureCountry`, `defaultArrivalCountry`, `warehouseOpeningHours`, `warehouseAddress`, `dropOffInstructions`, `containerAlertThreshold50`, `containerAlertThreshold75`, `containerAlertThreshold90`, `containerAlertThresholds`, `financialModuleEnabled`, `emailProviderEnabled`, `whatsappProviderEnabled`, `smsProviderEnabled`, `defaultCurrency`, `defaultTaxRate`, `invoicePrefix`, `quotePrefix`, `termsOfService`, `privacyPolicy`, `legalNotice`, `updatedAt`) VALUES ('cmxx3nlqv003fss9dlidkzqzz', 'EAY Trans', NULL, 'contact@exportation-plateforme.fr', '+33 1 84 60 24 10', '+33 6 42 18 90 32', 'https://exportation-plateforme.fr', '18 Avenue des Docks Maritimes', 'Gonesse', '95500', 'France', '894 512 308 00024', 'FR42894512308', 'Port du Havre (FRLEH)', 'Port de Toamasina (MGTMM)', 'France', 'Madagascar', 'Lun - Ven : 08h30 - 18h00 | Sam : 09h00 - 13h00', '18 Avenue des Docks Maritimes, 95500 Gonesse, France', 'Présentez votre numéro de référence colis à l\'accueil quai B. Colis fermés, étiquetés et accompagnés de la fiche récapitulative.', 1, 1, 1, '[50,75,90,100]', 1, 0, 0, 0, 'EUR', '20.00', 'FAC', 'DEV', 'Conditions générales de transport maritime France -> Madagascar conformes aux règles maritimes internationales.', 'Protection des données personnelles conforme au Règlement Général sur la Protection des Données (RGPD).', 'EAY Trans SAS - Hub Logistique France -> Madagascar.', '2026-12-21 18:31:57.636');

SET FOREIGN_KEY_CHECKS = 1;
