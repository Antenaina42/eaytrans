import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient, UserRole } from "../src/generated/prisma/client";
import bcrypt from "bcryptjs";
import { ALL_PERMISSIONS, ROLE_PERMISSIONS_MAP } from "../src/lib/permissions";
import { calculateVolumeM3 } from "../src/lib/utils";

const parsedUrl = new URL(process.env.DATABASE_URL!);
const adapter = new PrismaMariaDb({
  host: parsedUrl.hostname || "localhost",
  port: parsedUrl.port ? Number(parsedUrl.port) : 3306,
  user: decodeURIComponent(parsedUrl.username),
  password: decodeURIComponent(parsedUrl.password),
  database: parsedUrl.pathname.replace(/^\//, ""),
  connectionLimit: 5,
  allowPublicKeyRetrieval: true,
});
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🚀 Initialisation de la base de données EAY Trans...");

  // 1. Permissions & Rôles
  const permRecords = new Map<string, string>();
  for (const p of ALL_PERMISSIONS) {
    const rec = await prisma.permission.upsert({
      where: { code: p.code },
      update: { name: p.name, module: p.module },
      create: { code: p.code, name: p.name, module: p.module },
    });
    permRecords.set(p.code, rec.id);
  }

  const roleDescriptions: Record<UserRole, { name: string; desc: string }> = {
    SUPER_ADMIN: { name: "Super Administrateur", desc: "Accès complet système, paramètres et sécurité" },
    ADMIN: { name: "Administrateur", desc: "Gestion opérationnelle complète" },
    RECEPTION_AGENT: { name: "Agent de réception", desc: "Contrôle entrepôt, pesée et validation colis" },
    LOGISTICS_AGENT: { name: "Agent logistique", desc: "Groupage conteneurs et suivi expéditions" },
    COLLECTION_AGENT: { name: "Agent de collecte", desc: "Planification et enlèvements France" },
    ACCOUNTANT: { name: "Comptable", desc: "Devis, factures, paiements et taux" },
    CLIENT: { name: "Client", desc: "Espace personnel d'expédition" },
  };

  const roleMap = new Map<UserRole, string>();
  for (const roleCode of Object.keys(roleDescriptions) as UserRole[]) {
    const info = roleDescriptions[roleCode];
    const role = await prisma.role.upsert({
      where: { code: roleCode },
      update: { name: info.name, description: info.desc },
      create: { code: roleCode, name: info.name, description: info.desc, isSystem: true },
    });
    roleMap.set(roleCode, role.id);

    const perms = ROLE_PERMISSIONS_MAP[roleCode] ?? [];
    for (const permCode of perms) {
      const permId = permRecords.get(permCode);
      if (permId) {
        await prisma.rolePermission.upsert({
          where: { roleId_permissionId: { roleId: role.id, permissionId: permId } },
          update: {},
          create: { roleId: role.id, permissionId: permId },
        });
      }
    }
  }

  // 2. Paramètres entreprise
  const existingSettings = await prisma.companySettings.findFirst();
  if (!existingSettings) {
    await prisma.companySettings.create({
      data: {
        companyName: "EAY Trans",
        email: "contact@eaytrans.com",
        phone: "+33 1 84 60 24 10",
        whatsapp: "+33 6 42 18 90 32",
        website: "https://eaytrans.com",
        address: "18 Avenue des Docks Maritimes",
        city: "Gonesse",
        postalCode: "95500",
        country: "France",
        registrationNumber: "894 512 308 00024",
        vatNumber: "FR42894512308",
        defaultDeparturePort: "Port du Havre (FRLEH)",
        defaultArrivalPort: "Port de Toamasina (MGTMM)",
        defaultDepartureCountry: "France",
        defaultArrivalCountry: "Madagascar",
        warehouseOpeningHours: "Lun - Ven : 08h30 - 18h00 | Sam : 09h00 - 13h00",
        warehouseAddress: "18 Avenue des Docks Maritimes, 95500 Gonesse, France",
        dropOffInstructions:
          "Présentez votre numéro de référence colis à l'accueil quai B. Colis fermés, étiquetés et accompagnés de la fiche récapitulative.",
        containerAlertThreshold50: true,
        containerAlertThreshold75: true,
        containerAlertThreshold90: true,
        containerAlertThresholds: [50, 75, 90, 100],
        financialModuleEnabled: true,
        defaultCurrency: "EUR",
        defaultTaxRate: 20,
        invoicePrefix: "FAC",
        quotePrefix: "DEV",
        termsOfService:
          "Conditions générales de transport maritime France -> Madagascar conformes aux règles maritimes internationales.",
        privacyPolicy:
          "Protection des données personnelles conforme au Règlement Général sur la Protection des Données (RGPD).",
        legalNotice:
          "EAY Trans SAS - Hub Logistique France -> Madagascar.",
      },
    });
  } else if (
    existingSettings.companyName === "Exportation Plateforme" ||
    existingSettings.companyName === "Exportation Platteforme" ||
    existingSettings.email === "contact@exportation-plateforme.fr"
  ) {
    await prisma.companySettings.update({
      where: { id: existingSettings.id },
      data: {
        companyName: "EAY Trans",
        email: "contact@eaytrans.com",
        website: "https://eaytrans.com",
        legalNotice: "EAY Trans SAS - Hub Logistique France -> Madagascar.",
      },
    });
  }

  // 3. Modèles de documents & conteneurs
  const docTemplates = [
    { type: "DECLARATION_RECEIPT", name: "Reçu de déclaration", headerText: "Plateforme France -> Madagascar", footerText: "Conservez ce reçu pour le suivi et le dépôt." },
    { type: "PICKUP_SLIP", name: "Bon de collecte", headerText: "Service enlèvement France", footerText: "À signer lors de la remise au chauffeur." },
    { type: "RECEPTION_SLIP", name: "Bon de réception entrepôt", headerText: "Contrôle physique et pesée certifiée", footerText: "Document officiel de prise en charge." },
    { type: "PARCEL_SHEET", name: "Fiche signalétique colis", headerText: "Identification logistique", footerText: "Usage interne et client." },
    { type: "QUOTE", name: "Devis transport maritime", headerText: "Estimation tarifaire configurable", footerText: "Valable 30 jours." },
    { type: "INVOICE", name: "Facture client", headerText: "Facturation groupage maritime", footerText: "Règlement par virement, carte ou espèces." },
    { type: "PAYMENT_RECEIPT", name: "Justificatif de paiement", headerText: "Attestation de règlement", footerText: "Merci pour votre confiance." },
    { type: "CONTAINER_MANIFEST", name: "Manifeste du conteneur", headerText: "Chargement consolidé certifié", footerText: "Document douanier et maritime." },
    { type: "PACKING_LIST", name: "Liste de colisage", headerText: "Packing List officielle", footerText: "Conforme au manifeste." },
    { type: "SHIPMENT_REPORT", name: "Rapport d'expédition", headerText: "Suivi maritime France -> Madagascar", footerText: "EAY Trans." },
  ];
  for (const tpl of docTemplates) {
    await prisma.documentTemplate.upsert({
      where: { type: tpl.type },
      update: { name: tpl.name, headerText: tpl.headerText, footerText: tpl.footerText },
      create: tpl,
    });
  }

  const containerTemplates = [
    { name: "20 pieds Standard", type: "TWENTY_FT" as const, capacityM3: 33.2, maxWeightKg: 21700, innerLengthCm: 589, innerWidthCm: 235, innerHeightCm: 239, description: "Format polyvalent idéal pour groupage mixte." },
    { name: "40 pieds Standard", type: "FORTY_FT" as const, capacityM3: 67.7, maxWeightKg: 26680, innerLengthCm: 1203, innerWidthCm: 235, innerHeightCm: 239, description: "Grande capacité volumétrique." },
    { name: "40 pieds High Cube", type: "FORTY_FT_HC" as const, capacityM3: 76.3, maxWeightKg: 26580, innerLengthCm: 1203, innerWidthCm: 235, innerHeightCm: 269, description: "Hauteur majorée pour marchandises volumineuses." },
  ];
  for (const ct of containerTemplates) {
    await prisma.containerTemplate.upsert({
      where: { name: ct.name },
      update: ct,
      create: ct,
    });
  }

  // 4. Entrepôt & Emplacements
  let warehouse = await prisma.warehouse.findFirst({ where: { city: "Gonesse" } });
  if (!warehouse) {
    warehouse = await prisma.warehouse.create({
      data: {
        name: "Hub Principal Paris-Nord / Gonesse",
        address: "18 Avenue des Docks Maritimes",
        city: "Gonesse",
        postalCode: "95500",
        country: "France",
        phone: "+33 1 84 60 24 10",
        email: "entrepot@exportation-plateforme.fr",
        openingHours: "Lun - Ven : 08h30 - 18h00 | Sam : 09h00 - 13h00",
        instructions: "Accès Poids Lourds & Utilitaires par le Portail B. Présenter la référence COL-...",
      },
    });
  }

  const rackCodes = ["ZONE-A-R1", "ZONE-A-R2", "ZONE-A-R3", "ZONE-A-R4", "ZONE-B-R1", "ZONE-B-R2", "ZONE-B-R3", "ZONE-C-PAL1", "ZONE-C-PAL2", "QUAI-EXP-01"];
  const locationMap = new Map<string, string>();
  for (const code of rackCodes) {
    const loc = await prisma.warehouseLocation.upsert({
      where: { warehouseId_code: { warehouseId: warehouse.id, code } },
      update: {},
      create: {
        warehouseId: warehouse.id,
        code,
        zone: code.split("-")[1] ?? "A",
        shelf: code.split("-")[2] ?? "1",
        level: "RDC",
        isOccupied: code.startsWith("ZONE-A"),
      },
    });
    locationMap.set(code, loc.id);
  }

  // 5. Utilisateurs de démonstration (clairement identifiés isDemo: true)
  const adminHash = bcrypt.hashSync("Admin123!", 10);
  const staffHash = bcrypt.hashSync("Agent123!", 10);
  const clientHash = bcrypt.hashSync("Client123!", 10);

  const superAdmin = await prisma.user.upsert({
    where: { email: "admin@exportation-plateforme.fr" },
    update: {},
    create: {
      email: "admin@exportation-plateforme.fr",
      password: adminHash,
      firstName: "Hery",
      lastName: "Randrianarisoa",
      phone: "+33 6 11 22 33 44",
      role: "SUPER_ADMIN",
      roleId: roleMap.get("SUPER_ADMIN"),
      isDemo: true,
    },
  });

  const receptionAgent = await prisma.user.upsert({
    where: { email: "reception@exportation-plateforme.fr" },
    update: {},
    create: {
      email: "reception@exportation-plateforme.fr",
      password: staffHash,
      firstName: "Camille",
      lastName: "Lefèvre",
      phone: "+33 6 22 33 44 55",
      role: "RECEPTION_AGENT",
      roleId: roleMap.get("RECEPTION_AGENT"),
      isDemo: true,
    },
  });

  const collectionAgent = await prisma.user.upsert({
    where: { email: "collecte@exportation-plateforme.fr" },
    update: {},
    create: {
      email: "collecte@exportation-plateforme.fr",
      password: staffHash,
      firstName: "Thomas",
      lastName: "Moreau",
      phone: "+33 6 33 44 55 66",
      role: "COLLECTION_AGENT",
      roleId: roleMap.get("COLLECTION_AGENT"),
      isDemo: true,
    },
  });

  const client1User = await prisma.user.upsert({
    where: { email: "client@exportation-plateforme.fr" },
    update: {},
    create: {
      email: "client@exportation-plateforme.fr",
      password: clientHash,
      firstName: "Marie",
      lastName: "Rasolofo",
      phone: "+33 6 45 78 90 12",
      role: "CLIENT",
      roleId: roleMap.get("CLIENT"),
      isDemo: true,
    },
  });

  const client2User = await prisma.user.upsert({
    where: { email: "jean.martin@exemple.fr" },
    update: {},
    create: {
      email: "jean.martin@exemple.fr",
      password: clientHash,
      firstName: "Jean",
      lastName: "Rakoto",
      phone: "+33 6 58 14 27 39",
      role: "CLIENT",
      roleId: roleMap.get("CLIENT"),
      isDemo: true,
    },
  });

  const client1Profile = await prisma.clientProfile.upsert({
    where: { userId: client1User.id },
    update: {},
    create: {
      userId: client1User.id,
      clientRef: "CLI-DEMO-001",
      companyName: "Boutique Tana Import",
      address: "42 Rue de la République",
      city: "Lyon",
      postalCode: "69002",
      country: "France",
      gdprConsentAt: new Date(),
      isDemo: true,
    },
  });

  const client2Profile = await prisma.clientProfile.upsert({
    where: { userId: client2User.id },
    update: {},
    create: {
      userId: client2User.id,
      clientRef: "CLI-DEMO-002",
      address: "15 Boulevard Voltaire",
      city: "Paris",
      postalCode: "75011",
      country: "France",
      gdprConsentAt: new Date(),
      isDemo: true,
    },
  });

  // 6. Tarifs et taux de change
  const existingTariff = await prisma.tariff.findFirst({ where: { isDefault: true } });
  if (!existingTariff) {
    await prisma.tariff.createMany({
      data: [
        {
          name: "Groupage Maritime Standard",
          description: "Tarification mixte au volume (m³) ou au poids (kg), selon la valeur la plus avantageuse pour la manutention.",
          pricePerKg: 3.8,
          pricePerM3: 390,
          pickupFee: 35,
          extraFee: 0,
          discountPercent: 0,
          minimumCharge: 45,
          currency: "EUR",
          billingBasis: "MAX",
          isActive: true,
          isDefault: true,
        },
        {
          name: "Tarif Volume Éco (Colis volumineux)",
          description: "Idéal pour meubles, cartons textiles et marchandises légères mais volumineuses.",
          pricePerKg: 2.5,
          pricePerM3: 340,
          pickupFee: 40,
          extraFee: 0,
          discountPercent: 5,
          minimumCharge: 60,
          currency: "EUR",
          billingBasis: "VOLUME",
          isActive: true,
          isDefault: false,
        },
      ],
    });
  }

  await prisma.exchangeRate.upsert({
    where: {
      fromCurrency_toCurrency_effectiveDate: {
        fromCurrency: "EUR",
        toCurrency: "MGA",
        effectiveDate: new Date("2026-11-01T00:00:00Z"),
      },
    },
    update: { rate: 4950 },
    create: {
      fromCurrency: "EUR",
      toCurrency: "MGA",
      rate: 4950,
      effectiveDate: new Date("2026-11-01T00:00:00Z"),
    },
  });

  // 7. Colis de démonstration + Réceptions + Collectes
  const demoParcelsData = [
    {
      reference: "COL-DEMO-1001",
      clientProfileId: client1Profile.id,
      name: "Lot matériel informatique & écrans",
      description: "4 ordinateurs portables reconditionnés et 2 écrans 27 pouces sous protection mousse",
      category: "ELECTRONICS" as const,
      quantity: 2,
      declaredValue: 1850,
      l: 120,
      w: 80,
      h: 95,
      weight: 68,
      mode: "WAREHOUSE_DROP" as const,
      status: "ASSIGNED_TO_CONTAINER" as const,
      received: true,
      locationCode: "ZONE-A-R1",
      assignToDemoContainer: true,
    },
    {
      reference: "COL-DEMO-1002",
      clientProfileId: client1Profile.id,
      name: "Palettes vêtements & chaussures",
      description: "12 cartons textiles neufs prêts à la vente",
      category: "CLOTHING" as const,
      quantity: 12,
      declaredValue: 2400,
      l: 180,
      w: 120,
      h: 150,
      weight: 340,
      mode: "HOME_PICKUP" as const,
      status: "ASSIGNED_TO_CONTAINER" as const,
      received: true,
      locationCode: "ZONE-A-R2",
      assignToDemoContainer: true,
      pickup: {
        address: "42 Rue de la République",
        postalCode: "69002",
        city: "Lyon",
        lat: 45.764043,
        lng: 4.835659,
        status: "COMPLETED" as const,
      },
    },
    {
      reference: "COL-DEMO-1003",
      clientProfileId: client2Profile.id,
      name: "Électroménager cuisine professionnel",
      description: "Réfrigérateur combiné et robot pâtissier industriel",
      category: "HOUSEHOLD" as const,
      quantity: 2,
      declaredValue: 1450,
      l: 200,
      w: 140,
      h: 180,
      weight: 215,
      mode: "HOME_PICKUP" as const,
      status: "ASSIGNED_TO_CONTAINER" as const,
      received: true,
      locationCode: "ZONE-A-R3",
      assignToDemoContainer: true,
      pickup: {
        address: "15 Boulevard Voltaire",
        postalCode: "75011",
        city: "Paris",
        lat: 48.864824,
        lng: 2.371248,
        status: "COMPLETED" as const,
      },
    },
    {
      reference: "COL-DEMO-1004",
      clientProfileId: client2Profile.id,
      name: "Outillage & pièces détachées auto",
      description: "Caisse métallique outillage mécanique et filtres",
      category: "AUTO_PARTS" as const,
      quantity: 4,
      declaredValue: 920,
      l: 150,
      w: 120,
      h: 120,
      weight: 410,
      mode: "WAREHOUSE_DROP" as const,
      status: "ASSIGNED_TO_CONTAINER" as const,
      received: true,
      locationCode: "ZONE-A-R4",
      assignToDemoContainer: true,
    },
    {
      reference: "COL-DEMO-1005",
      clientProfileId: client1Profile.id,
      name: "Mobilier bureau démonté",
      description: "3 bureaux et chaises ergonomiques emballés",
      category: "FURNITURE" as const,
      quantity: 3,
      declaredValue: 780,
      l: 160,
      w: 100,
      h: 110,
      weight: 145,
      mode: "WAREHOUSE_DROP" as const,
      status: "STORED" as const,
      received: true,
      locationCode: "ZONE-B-R1",
      assignToDemoContainer: false,
    },
    {
      reference: "COL-DEMO-1006",
      clientProfileId: client2Profile.id,
      name: "Cartons fournitures scolaires & livres",
      description: "8 cartons renforcés cahiers et manuels scolaires",
      category: "DOCUMENTS" as const,
      quantity: 8,
      declaredValue: 450,
      l: 110,
      w: 90,
      h: 85,
      weight: 120,
      mode: "WAREHOUSE_DROP" as const,
      status: "STORED" as const,
      received: true,
      locationCode: "ZONE-B-R2",
      assignToDemoContainer: false,
    },
    {
      reference: "COL-DEMO-1007",
      clientProfileId: client1Profile.id,
      name: "Produits cosmétiques & parapharmacie",
      description: "4 cartons scellés lotions et savons naturels",
      category: "COSMETICS" as const,
      quantity: 4,
      declaredValue: 640,
      l: 80,
      w: 60,
      h: 60,
      weight: 48,
      mode: "HOME_PICKUP" as const,
      status: "PICKUP_SCHEDULED" as const,
      received: false,
      pickup: {
        address: "18 Rue Saint-Ferréol",
        postalCode: "13001",
        city: "Marseille",
        lat: 43.2951,
        lng: 5.3771,
        status: "SCHEDULED" as const,
      },
    },
    {
      reference: "COL-DEMO-1008",
      clientProfileId: client2Profile.id,
      name: "Denrées alimentaires sèches",
      description: "Conserves, pâtes et huile conditionnées",
      category: "FOOD_NON_PERISHABLE" as const,
      quantity: 6,
      declaredValue: 310,
      l: 90,
      w: 70,
      h: 65,
      weight: 85,
      mode: "HOME_PICKUP" as const,
      status: "PENDING_VALIDATION" as const,
      received: false,
      pickup: {
        address: "8 Place Bellecour",
        postalCode: "69002",
        city: "Lyon",
        lat: 45.757813,
        lng: 4.832011,
        status: "REQUESTED" as const,
      },
    },
  ];

  const createdParcels: { id: string; reference: string; vol: number; weight: number; assign: boolean }[] = [];

  for (const item of demoParcelsData) {
    const vol = calculateVolumeM3(item.l, item.w, item.h);
    const existing = await prisma.parcel.findUnique({ where: { reference: item.reference } });
    if (existing) {
      createdParcels.push({
        id: existing.id,
        reference: existing.reference,
        vol: Number(existing.actualVolumeM3 ?? existing.volumeM3 ?? vol),
        weight: Number(existing.actualWeightKg ?? existing.weightKg ?? item.weight),
        assign: item.assignToDemoContainer ?? false,
      });
      continue;
    }

    const parcel = await prisma.parcel.create({
      data: {
        reference: item.reference,
        clientProfileId: item.clientProfileId,
        name: item.name,
        description: item.description,
        category: item.category,
        quantity: item.quantity,
        declaredValue: item.declaredValue,
        declaredCurrency: "EUR",
        lengthCm: item.l,
        widthCm: item.w,
        heightCm: item.h,
        weightKg: item.weight,
        volumeM3: vol,
        actualLengthCm: item.received ? item.l : null,
        actualWidthCm: item.received ? item.w : null,
        actualHeightCm: item.received ? item.h : null,
        actualWeightKg: item.received ? item.weight : null,
        actualVolumeM3: item.received ? vol : null,
        receptionMode: item.mode,
        status: item.status,
        isDemo: true,
        statusHistory: {
          create: [
            {
              status: "DECLARED",
              comment: "Déclaration initiale enregistrée (donnée de démonstration).",
            },
            ...(item.status !== "PENDING_VALIDATION"
              ? [
                  {
                    status: "ACCEPTED" as const,
                    comment: "Déclaration vérifiée et acceptée par l'équipe.",
                    agentId: superAdmin.id,
                    agentName: `${superAdmin.firstName} ${superAdmin.lastName}`,
                  },
                ]
              : []),
            ...(item.received
              ? [
                  {
                    status: "RECEIVED_AT_WAREHOUSE" as const,
                    comment: "Colis réceptionné et pesé au hub Paris-Nord.",
                    agentId: receptionAgent.id,
                    agentName: `${receptionAgent.firstName} ${receptionAgent.lastName}`,
                  },
                  {
                    status: "STORED" as const,
                    comment: `Stocké en emplacement ${item.locationCode}.`,
                    agentId: receptionAgent.id,
                    agentName: `${receptionAgent.firstName} ${receptionAgent.lastName}`,
                  },
                ]
              : []),
          ],
        },
      },
    });

    if (item.pickup) {
      const pr = await prisma.pickupRequest.create({
        data: {
          parcelId: parcel.id,
          address: item.pickup.address,
          postalCode: item.pickup.postalCode,
          city: item.pickup.city,
          contactName: item.clientProfileId === client1Profile.id ? "Marie Rasolofo" : "Jean Rakoto",
          contactPhone: "+33 6 45 78 90 12",
          accessInstructions: "Interphone loge gardien, accès cour intérieure.",
          preferredDate: new Date("2026-12-03T09:00:00Z"),
          preferredSlot: "10:00 - 12:00",
          latitude: item.pickup.lat,
          longitude: item.pickup.lng,
          status: item.pickup.status,
          isDemo: true,
        },
      });

      if (item.pickup.status === "SCHEDULED" || item.pickup.status === "COMPLETED") {
        await prisma.pickupAssignment.create({
          data: {
            pickupRequestId: pr.id,
            agentId: collectionAgent.id,
            scheduledDate: new Date("2026-12-03T10:00:00Z"),
            scheduledSlot: "10:00 - 12:00",
            status: item.pickup.status,
            completedAt: item.pickup.status === "COMPLETED" ? new Date() : null,
            comment: "Tournée secteur validée.",
          },
        });
      }
    }

    if (item.received) {
      await prisma.warehouseReception.create({
        data: {
          parcelId: parcel.id,
          warehouseId: warehouse.id,
          locationId: item.locationCode ? locationMap.get(item.locationCode) : null,
          agentId: receptionAgent.id,
          measuredWeightKg: item.weight,
          measuredLengthCm: item.l,
          measuredWidthCm: item.w,
          measuredHeightCm: item.h,
          measuredVolumeM3: vol,
          condition: "BON_ETAT",
          observations: "Emballage intègre, étiquetage conforme.",
          isDemo: true,
        },
      });
    }

    createdParcels.push({
      id: parcel.id,
      reference: parcel.reference,
      vol,
      weight: item.weight,
      assign: item.assignToDemoContainer ?? false,
    });
  }

  // 8. Conteneur de démonstration (~40% rempli) + Expédition France -> Madagascar
  let container = await prisma.container.findUnique({
    where: { containerNumber: "MSKU4829107" },
  });

  if (!container) {
    const assigned = createdParcels.filter((p) => p.assign);
    const totalVol = assigned.reduce((s, p) => s + p.vol, 0);
    const totalWeight = assigned.reduce((s, p) => s + p.weight, 0);

    container = await prisma.container.create({
      data: {
        containerNumber: "MSKU4829107",
        type: "TWENTY_FT",
        capacityM3: 33.2,
        maxWeightKg: 21700,
        innerLengthCm: 589,
        innerWidthCm: 235,
        innerHeightCm: 239,
        usedVolumeM3: Number(totalVol.toFixed(6)),
        usedWeightKg: Number(totalWeight.toFixed(3)),
        departurePort: "Port du Havre (FRLEH)",
        arrivalPort: "Port de Toamasina (MGTMM)",
        shippingCompany: "CMA CGM",
        bookingReference: "BKG-FRMDG-2026-884",
        plannedDepartureDate: new Date("2026-12-12T08:00:00Z"),
        plannedArrivalDate: new Date("2027-01-08T14:00:00Z"),
        status: "LOADING",
        isDemo: true,
      },
    });

    for (const p of assigned) {
      await prisma.containerParcel.create({
        data: {
          containerId: container.id,
          parcelId: p.id,
          assignedById: superAdmin.id,
          volumeM3: p.vol,
          weightKg: p.weight,
        },
      });
      await prisma.parcelStatusHistory.create({
        data: {
          parcelId: p.id,
          status: "ASSIGNED_TO_CONTAINER",
          comment: `Affecté au conteneur ${container.containerNumber}`,
          agentId: superAdmin.id,
          agentName: `${superAdmin.firstName} ${superAdmin.lastName}`,
        },
      });
    }

    await prisma.shipment.create({
      data: {
        reference: "EXP-2026-0014",
        containerId: container.id,
        billOfLading: "BL-CMACGM-88412",
        shippingCompany: "CMA CGM",
        departurePort: "Port du Havre (FRLEH)",
        arrivalPort: "Port de Toamasina (MGTMM)",
        plannedDepartureDate: new Date("2026-12-12T08:00:00Z"),
        plannedArrivalDate: new Date("2027-01-08T14:00:00Z"),
        status: "LOADING",
        isDemo: true,
        timeline: {
          create: [
            {
              status: "PREPARATION",
              title: "Dossier d'expédition ouvert",
              description: "Réservation maritime confirmée auprès de CMA CGM.",
              location: "Gonesse, France",
            },
            {
              status: "LOADING",
              title: "Groupage et chargement en cours",
              description: "Consolidation des colis validés dans le conteneur MSKU4829107.",
              location: "Hub Paris-Nord / Le Havre",
            },
          ],
        },
      },
    });
  }

  // 9. Facture, Devis & Paiement de démonstration
  const existingInv = await prisma.invoice.findUnique({
    where: { invoiceNumber: "FAC-2026-0001" },
  });
  if (!existingInv) {
    const inv = await prisma.invoice.create({
      data: {
        invoiceNumber: "FAC-2026-0001",
        clientProfileId: client1Profile.id,
        subtotal: 1280,
        taxRate: 0,
        taxAmount: 0,
        discount: 40,
        total: 1240,
        currency: "EUR",
        status: "PARTIALLY_PAID",
        dueDate: new Date("2026-12-10T00:00:00Z"),
        notes: "Groupage maritime France -> Toamasina (démo).",
        isDemo: true,
        items: {
          create: [
            {
              parcelId: createdParcels[0]?.id,
              description: "Fret maritime lot matériel informatique (0.912 m³)",
              quantity: 1,
              unitPrice: 360,
              total: 360,
            },
            {
              parcelId: createdParcels[1]?.id,
              description: "Fret maritime palettes vêtements + enlèvement Lyon",
              quantity: 1,
              unitPrice: 920,
              total: 920,
            },
          ],
        },
      },
    });

    await prisma.payment.create({
      data: {
        invoiceId: inv.id,
        clientProfileId: client1Profile.id,
        amount: 640,
        currency: "EUR",
        method: "Virement bancaire SEPA",
        reference: "VIR-2026-8812",
        notes: "Acompte 50% validé",
        isDemo: true,
      },
    });

    await prisma.quote.create({
      data: {
        quoteNumber: "DEV-2026-0001",
        clientProfileId: client2Profile.id,
        subtotal: 840,
        taxRate: 0,
        taxAmount: 0,
        discount: 0,
        total: 840,
        currency: "EUR",
        validUntil: new Date("2026-12-30T00:00:00Z"),
        isAccepted: true,
        notes: "Devis groupage électroménager et pièces auto.",
        isDemo: true,
        items: {
          create: [
            {
              parcelId: createdParcels[2]?.id,
              description: "Transport maritime électroménager + collecte Paris",
              quantity: 1,
              unitPrice: 840,
              total: 840,
            },
          ],
        },
      },
    });
  }

  // 10. Notifications & Journal d'activité
  const notifCount = await prisma.notification.count();
  if (notifCount === 0) {
    await prisma.notification.createMany({
      data: [
        {
          userId: client1User.id,
          type: "PARCEL_UPDATE",
          title: "Colis affecté au conteneur MSKU4829107",
          message: "Vos colis COL-DEMO-1001 et COL-DEMO-1002 ont été chargés pour le prochain départ vers Toamasina.",
          link: "/client/expeditions",
        },
        {
          userId: client1User.id,
          type: "PAYMENT",
          title: "Paiement partiel enregistré",
          message: "Un acompte de 640,00 € a été enregistré sur la facture FAC-2026-0001.",
          link: "/client/documents",
        },
        {
          userId: superAdmin.id,
          type: "SYSTEM",
          title: "Conteneur MSKU4829107 en cours de groupage",
          message: "Le conteneur de démonstration est en cours de chargement.",
          link: `/admin/conteneurs/${container.id}`,
        },
      ],
    });
  }

  const logCount = await prisma.activityLog.count();
  if (logCount === 0) {
    await prisma.activityLog.createMany({
      data: [
        {
          userId: superAdmin.id,
          action: "SEED_INIT",
          entity: "System",
          details: { message: "Initialisation du jeu de données de démonstration" },
        },
        {
          userId: receptionAgent.id,
          action: "WAREHOUSE_RECEPTION",
          entity: "Parcel",
          details: { reference: "COL-DEMO-1001", location: "ZONE-A-R1" },
        },
      ],
    });
  }

  // 11. Programmes de collecte organisés (France)
  const scheduleCount = await prisma.pickupSchedule.count();
  if (scheduleCount === 0) {
    const now = new Date();
    const inDays = (d: number) => {
      const dt = new Date(now);
      dt.setDate(dt.getDate() + d);
      dt.setHours(9, 0, 0, 0);
      return dt;
    };

    await prisma.pickupSchedule.createMany({
      data: [
        {
          title: "Collecte Île-de-France / Paris Est & Nord",
          city: "Paris",
          postalCode: "75011",
          region: "Île-de-France",
          meetingPoint: "Place de la Nation & enlèvements à domicile Paris / 93 / 95",
          collectionDate: inDays(4),
          collectionEndDate: inDays(6),
          startTime: "08:30",
          endTime: "13:00",
          driverName: "Thomas Moreau",
          contactPhone: "+33 6 33 44 55 66",
          notes: "Enlèvement direct à votre adresse sur créneau ou dépôt au point de regroupement.",
          status: "OPEN",
          isPublished: true,
          isDemo: true,
        },
        {
          title: "Tournée Grand Lyon & Villeurbanne",
          city: "Lyon",
          postalCode: "69002",
          region: "Auvergne-Rhône-Alpes",
          meetingPoint: "Secteur Part-Dieu / Presqu'île & collecte à domicile Grand Lyon",
          collectionDate: inDays(7),
          collectionEndDate: inDays(9),
          startTime: "09:00",
          endTime: "16:00",
          driverName: "Thomas Moreau",
          contactPhone: "+33 6 33 44 55 66",
          notes: "Cartons, électroménager et palettes acceptés. Déclaration préalable recommandée.",
          status: "OPEN",
          isPublished: true,
          isDemo: true,
        },
        {
          title: "Collecte Marseille & Aix-en-Provence",
          city: "Marseille",
          postalCode: "13002",
          region: "Provence-Alpes-Côte d'Azur",
          meetingPoint: "Zone Arenc / Joliette & enlèvement agglomération marseillaise",
          collectionDate: inDays(11),
          collectionEndDate: inDays(13),
          startTime: "09:30",
          endTime: "17:00",
          driverName: "Équipe Sud Export",
          contactPhone: "+33 6 42 18 90 32",
          notes: "Tournée mensuelle PACA avant acheminement vers notre hub du Havre.",
          status: "OPEN",
          isPublished: true,
          isDemo: true,
        },
      ],
    });
  }

  console.log("✅ Seed terminé avec succès !");
}

main()
  .catch((e) => {
    console.error("❌ Erreur lors du seed :", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
