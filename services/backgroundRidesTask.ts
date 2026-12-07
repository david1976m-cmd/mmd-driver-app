import AsyncStorage from "@react-native-async-storage/async-storage";
import * as BackgroundTask from "expo-background-task";
import * as TaskManager from "expo-task-manager";

import { MatchMyDriverApi } from "@/api/matchmydriver";
import { presentNewRideNotification } from "@/services/localNotifications";
import { loadSession } from "@/services/tokenStore";
import { ensureNotificationChannel } from "@/services/notifications";
import { getRideAlertPresentation } from "@/services/notificationPreferences";
import { backendOwnsRideAlerts } from "@/services/rideNotificationPolicy";
import type { RideAssignment } from "@/types/matchmydriver";

const BACKGROUND_RIDES_TASK = "matchmydriver-background-rides-check";
const PREFERENCES_KEY = "@matchmydriver:notificationPreferences";

/** Storage key shared with the foreground UI to avoid duplicate notifications. */
export const KNOWN_RIDE_IDS_KEY = "@matchmydriver:backgroundKnownRideIds";

type StoredPreferences = {
  pushEnabled?: boolean;
  soundEnabled?: boolean;
  vibrationEnabled?: boolean;
};

/**
 * Background task that polls MatchMyDriver for new open rides and uses local
 * notifications only when the backend push service is not registered.
 *
 * The operating system schedules this task independently of the foreground UI
 * in supported native app builds. Scheduling is opportunistic, not an exact
 * interval; Expo Go should not be treated as evidence that this task executes.
 */
TaskManager.defineTask(BACKGROUND_RIDES_TASK, async () => {
  try {
    const session = await loadSession();
    if (!session) {
      return BackgroundTask.BackgroundTaskResult.Success;
    }

    const rawPreferences = await AsyncStorage.getItem(PREFERENCES_KEY);
    const preferences: StoredPreferences = rawPreferences
      ? (JSON.parse(rawPreferences) as StoredPreferences)
      : {};
    if (preferences.pushEnabled === false) {
      return BackgroundTask.BackgroundTaskResult.Success;
    }

    const alertPreferences = {
      soundEnabled: preferences.soundEnabled ?? true,
      vibrationEnabled: preferences.vibrationEnabled ?? true,
    };
    const presentation = getRideAlertPresentation(alertPreferences);
    await ensureNotificationChannel({
      channelId: presentation.channelId,
      behavior: alertPreferences,
    });

    const rides = await MatchMyDriverApi.getOpenRides(session.token);
    const currentIds = rides.map((ride: RideAssignment) => ride.id);

    const rawKnownIds = await AsyncStorage.getItem(KNOWN_RIDE_IDS_KEY);
    const knownIds: string[] = rawKnownIds ? (JSON.parse(rawKnownIds) as string[]) : [];

    const newRides = rides.filter((ride: RideAssignment) => !knownIds.includes(ride.id));
    const successfullyAlertedIds = new Set<string>();
    const backendIsAlertOwner = await backendOwnsRideAlerts(session.driver.id);

    // Backend push is the canonical alert once registered. Skip local banners
    // for those rides, but remember them so fallback mode does not replay them.
    if (newRides.length > 0 && !backendIsAlertOwner) {
      for (const ride of newRides) {
        const wasScheduled = await presentNewRideNotification(
          {
            reference: ride.reference,
            pickupAddress: ride.pickupAddress,
            destinationAddress: ride.destinationAddress,
          },
          alertPreferences,
        );
        if (wasScheduled) {
          successfullyAlertedIds.add(ride.id);
        }
      }
    }

    const alertedIds = backendIsAlertOwner
      ? currentIds
      : currentIds.filter(
          (id: string) => knownIds.includes(id) || successfullyAlertedIds.has(id),
        );
    await AsyncStorage.setItem(KNOWN_RIDE_IDS_KEY, JSON.stringify(alertedIds));

    return BackgroundTask.BackgroundTaskResult.Success;
  } catch (error) {
    console.error("[BackgroundRidesTask] Poll failed:", error);
    return BackgroundTask.BackgroundTaskResult.Failed;
  }
});

async function isBackgroundTaskAvailable(): Promise<boolean> {
  if (!(await TaskManager.isAvailableAsync())) return false;
  return (await BackgroundTask.getStatusAsync()) === BackgroundTask.BackgroundTaskStatus.Available;
}

/** Registers the background rides check if it is not already registered. */
export async function registerBackgroundRidesTask(): Promise<void> {
  if (!(await isBackgroundTaskAvailable())) return;
  const isRegistered = await TaskManager.isTaskRegisteredAsync(BACKGROUND_RIDES_TASK);
  if (isRegistered) return;

  await BackgroundTask.registerTaskAsync(BACKGROUND_RIDES_TASK, {
    minimumInterval: 15, // minutes; both platforms may defer execution
  });
}

/** Unregisters the background rides check. */
export async function unregisterBackgroundRidesTask(): Promise<void> {
  if (!(await isBackgroundTaskAvailable())) return;
  const isRegistered = await TaskManager.isTaskRegisteredAsync(BACKGROUND_RIDES_TASK);
  if (!isRegistered) return;

  await BackgroundTask.unregisterTaskAsync(BACKGROUND_RIDES_TASK);
}

/** Checks whether the background rides task is currently registered. */
export async function isBackgroundRidesTaskRegistered(): Promise<boolean> {
  if (!(await isBackgroundTaskAvailable())) return false;
  return TaskManager.isTaskRegisteredAsync(BACKGROUND_RIDES_TASK);
}
