import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { CENTRO_COYOACAN, MAPBOX_TOKEN } from "@/lib/mapbox";

export async function POST(req: Request) {
  const body = await req.json();
  const street = String(body.street ?? "").trim();
  const extNumber = String(body.extNumber ?? "").trim();
  const colonia = String(body.colonia ?? "").trim();
  const postalCode = String(body.postalCode ?? "").trim();

  const catalog = await prisma.coloniaCoyoacan.findFirst({
    where: { postalCode, name: colonia },
  });
  if (!catalog) {
    return NextResponse.json(
      { error: "El domicilio debe estar en una colonia y código postal de Coyoacán." },
      { status: 400 },
    );
  }

  const query = `${street} ${extNumber}, ${colonia}, Coyoacán, Ciudad de México, ${postalCode}`;
  if (!MAPBOX_TOKEN) {
    return NextResponse.json({ lat: CENTRO_COYOACAN.lat, lng: CENTRO_COYOACAN.lng, query });
  }

  const url = new URL(`https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json`);
  url.searchParams.set("access_token", MAPBOX_TOKEN);
  url.searchParams.set("language", "es");
  url.searchParams.set("limit", "1");
  url.searchParams.set("country", "mx");
  const res = await fetch(url);
  const data = await res.json();
  const feature = data.features?.[0];
  if (!feature?.center) {
    return NextResponse.json({ lat: CENTRO_COYOACAN.lat, lng: CENTRO_COYOACAN.lng, query, approx: true });
  }
  return NextResponse.json({ lng: feature.center[0], lat: feature.center[1], query });
}
