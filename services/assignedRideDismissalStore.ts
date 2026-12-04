import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  addDismissedAssignedRideId,
  getAssignedRideDismissalsStorageKey,
  parseDismissedAssignedRideIds,
} from "@/utils/assignedRideDismissals";

const writeQueues = new Map<string, Promise<void>>();

export async function loadDismissedAssignedRideIds(driverId: string): Promise<string[]> {
  const key = getAssignedRideDismissalsStorageKey(driverId);
  const pendingWrite = writeQueues.get(key);
  if (pendingWrite) {
    await pendingWrite.catch(() => undefined);
  }

  return parseDismissedAssignedRideIds(await AsyncStorage.getItem(key));
}

export async function dismissAssignedRideLocally(
  driverId: string,
  rideId: string,
): Promise<string[]> {
  const key = getAssignedRideDismissalsStorageKey(driverId);
  const previousWrite = writeQueues.get(key) ?? Promise.resolve();
  let updatedIds: string[] = [];

  const nextWrite = previousWrite.catch(() => undefined).then(async () => {
    const storedIds = parseDismissedAssignedRideIds(await AsyncStorage.getItem(key));
    updatedIds = addDismissedAssignedRideId(storedIds, rideId);
    await AsyncStorage.setItem(key, JSON.stringify(updatedIds));
  });

  writeQueues.set(key, nextWrite);
  try {
    await nextWrite;
    return updatedIds;
  } finally {
    if (writeQueues.get(key) === nextWrite) {
      writeQueues.delete(key);
    }
  }
}
