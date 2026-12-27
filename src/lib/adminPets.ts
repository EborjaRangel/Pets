export function parseSpeciesFilter(value: string | string[] | undefined) {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw === "PERRO" || raw === "GATO" ? raw : "";
}

export function sortPetsByOwnerThenRegistered<
  T extends { createdAt: Date; owner: { fullName: string } },
>(pets: T[]) {
  return [...pets].sort((a, b) => {
    const byOwner = a.owner.fullName.localeCompare(b.owner.fullName, "es", { sensitivity: "base" });
    if (byOwner !== 0) return byOwner;
    return b.createdAt.getTime() - a.createdAt.getTime();
  });
}
