import * as Notifications from "expo-notifications";

import { getRideAlertPresentation, type RideAlertPreferences } from "@/services/notificationPreferences";

/**
* Presents a local notification for a newly detected ride assignment.
*
 * This runs entirely on-device and is the fallback when backend push is not
 * registered for the active driver. When backend push is registered, the
 * background ride poll records rides as seen without scheduling this alert.
*
* Sound and vibration are supplied from the saved driver preferences.
*/
export async function presentNewRideNotification(opts: {
 reference: string;
 pickupAddress: string;
 destinationAddress: string;
}, preferences: RideAlertPreferences): Promise<boolean> {
 const presentation = getRideAlertPresentation(preferences);
 try {
   await Notifications.scheduleNotificationAsync({
     content: {
       title: "Nieuwe ritopdracht",
       body: `${opts.reference}: ${opts.pickupAddress} \u2192 ${opts.destinationAddress}`,
       data: { reference: opts.reference },
       sound: presentation.sound,
       vibrate: presentation.vibrate,
       priority: Notifications.AndroidNotificationPriority.MAX,
     },
     trigger: { channelId: presentation.channelId },
   });
   return true;
 } catch {
   // Best-effort: if the notification cannot be scheduled (e.g. permissions
   // revoked since last check), let the caller preserve retry eligibility.
   return false;
 }
}
