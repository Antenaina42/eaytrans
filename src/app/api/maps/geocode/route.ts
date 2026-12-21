import { getCurrentUser } from "@/lib/auth";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Authentification requise" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const address = searchParams.get("address")?.trim();
  if (!address) {
    return Response.json({ error: "Adresse requise" }, { status: 400 });
  }

  const serverKey =
    process.env.GOOGLE_MAPS_SERVER_KEY ||
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  if (!serverKey) {
    return Response.json(
      {
        error:
          "Clé Google Maps non configurée côté serveur. Renseignez GOOGLE_MAPS_SERVER_KEY ou NEXT_PUBLIC_GOOGLE_MAPS_API_KEY.",
      },
      { status: 503 }
    );
  }

  try {
    const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
      address
    )}&region=fr&language=fr&key=${encodeURIComponent(serverKey)}`;
    const res = await fetch(url);
    const data = await res.json();

    if (data.status === "OK" && data.results?.[0]?.geometry?.location) {
      const loc = data.results[0].geometry.location;
      return Response.json({
        latitude: Number(loc.lat.toFixed(6)),
        longitude: Number(loc.lng.toFixed(6)),
        formattedAddress: data.results[0].formatted_address,
      });
    }

    return Response.json(
      { error: "Adresse introuvable via Google Geocoding API." },
      { status: 404 }
    );
  } catch (err) {
    console.error("Geocode proxy error:", err);
    return Response.json(
      { error: "Erreur lors du géocodage." },
      { status: 500 }
    );
  }
}
