export const CENTRO_COYOACAN = { lat: 19.346, lng: -99.162 };

const RAW_TOKEN = (process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN ?? "").trim();

export const MAPBOX_TOKEN =
  RAW_TOKEN.startsWith("pk.") && !RAW_TOKEN.includes("SENSITIVE") ? RAW_TOKEN : "";

export const MAPBOX_STYLE =
  process.env.NEXT_PUBLIC_MAPBOX_STYLE ?? "mapbox://styles/mapbox/light-v11";

export function mapboxConfigError(): string | null {
  if (!MAPBOX_TOKEN) {
    return "Configura NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN en .env.local.";
  }
  return null;
}
