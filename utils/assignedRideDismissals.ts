const STORAGE_KEY_PREFIX = "matchmydriver.dismissedAssignedRides.v1";

export function getAssignedRideDismissalsStorageKey(driverId: string): string {
  if (!driverId.trim()) {
    throw new Error("Een chauffeur-ID is vereist om verwijderde ritten op te slaan.");
  }

  return `${STORAGE_KEY_PREFIX}.${encodeURIComponent(driverId)}`;
}

export function parseDismissedAssignedRideIds(value: string | null): string[] {
  if (value === null) return [];

  let parsed: unknown;
  try {
    parsed = JSON.parse(value);
  } catch {
    throw new Error("De lokaal opgeslagen verwijderlijst is ongeldig.");
  }

  if (!Array.isArray(parsed) || parsed.some((id) => typeof id !== "string" || !id.trim())) {
    throw new Error("De lokaal opgeslagen verwijderlijst heeft een ongeldig formaat.");
  }

  return [...new Set(parsed)];
}

export function addDismissedAssignedRideId(ids: string[], rideId: string): string[] {
  if (!rideId.trim()) {
    throw new Error("Een rit-ID is vereist om de opdracht uit het overzicht te verwijderen.");
  }

  return ids.includes(rideId) ? ids : [...ids, rideId];
}

export function filterDismissedAssignedRides<T extends { id: string }>(
  rides: T[],
  dismissedRideIds: string[],
): T[] {
  const dismissedIds = new Set(dismissedRideIds);
  return rides.filter((ride) => !dismissedIds.has(ride.id));
}
