export function buildFullName(firstName: string, lastName: string, secondLastName?: string | null) {
  return [firstName, lastName, secondLastName]
    .map((part) => String(part ?? "").trim())
    .filter(Boolean)
    .join(" ");
}
