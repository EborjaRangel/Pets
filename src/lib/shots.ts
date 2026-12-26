export const PHOTO_SHOTS = [
  { key: "FRONTAL", label: "Frontal" },
  { key: "LATERAL_IZQUIERDO", label: "Lateral izquierdo" },
  { key: "LATERAL_DERECHO", label: "Lateral derecho" },
  { key: "CUERPO_COMPLETO", label: "Cuerpo completo" },
  { key: "CON_TUTOR", label: "Con tutor" },
] as const;

export type PhotoShotKey = (typeof PHOTO_SHOTS)[number]["key"];
