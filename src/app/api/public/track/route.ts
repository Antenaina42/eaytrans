import prisma from "@/lib/prisma";
import { toNumber } from "@/lib/utils";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const ref = searchParams.get("ref")?.trim().toUpperCase();

  if (!ref) {
    return Response.json(
      { error: "Veuillez saisir une référence de colis (ex: COL-DEMO-1001)." },
      { status: 400 }
    );
  }

  const parcel = await prisma.parcel.findUnique({
    where: { reference: ref },
    select: {
      reference: true,
      name: true,
      status: true,
      receptionMode: true,
      volumeM3: true,
      weightKg: true,
      actualVolumeM3: true,
      actualWeightKg: true,
      createdAt: true,
      isDemo: true,
      statusHistory: {
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          status: true,
          comment: true,
          agentName: true,
          createdAt: true,
        },
      },
      containerParcel: {
        select: {
          container: {
            select: {
              containerNumber: true,
              departurePort: true,
              arrivalPort: true,
              plannedDepartureDate: true,
              plannedArrivalDate: true,
              shipment: {
                select: {
                  reference: true,
                  status: true,
                  shippingCompany: true,
                  departurePort: true,
                  arrivalPort: true,
                  plannedDepartureDate: true,
                  actualDepartureDate: true,
                  plannedArrivalDate: true,
                  actualArrivalDate: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!parcel) {
    return Response.json(
      { error: `Aucun colis trouvé pour la référence « ${ref} ».` },
      { status: 404 }
    );
  }

  return Response.json({
    reference: parcel.reference,
    name: parcel.name,
    status: parcel.status,
    receptionMode: parcel.receptionMode,
    volumeM3: toNumber(parcel.actualVolumeM3 ?? parcel.volumeM3),
    weightKg: toNumber(parcel.actualWeightKg ?? parcel.weightKg),
    createdAt: parcel.createdAt,
    isDemo: parcel.isDemo,
    statusHistory: parcel.statusHistory,
    container: parcel.containerParcel?.container ?? null,
  });
}
