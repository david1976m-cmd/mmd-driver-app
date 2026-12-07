export const ANDROID_CHANNEL_ID = "new-rides";

export type RideAlertPreferences = {
  soundEnabled: boolean;
  vibrationEnabled: boolean;
};

const RIDE_ALERT_VIBRATION_PATTERN = [0, 180, 120, 180];

/**
 * Android keeps channel sound and vibration settings once a channel exists.
 * Use a channel per preference combination so background alerts reflect the
 * driver's current choices even after they change them.
 */
export function getRideAlertPresentation(preferences: RideAlertPreferences): {
  channelId: string;
  sound: boolean;
  vibrate: number[];
} {
  const sound = preferences.soundEnabled;
  const vibrate = preferences.vibrationEnabled ? [...RIDE_ALERT_VIBRATION_PATTERN] : [];

  return {
    channelId: `${ANDROID_CHANNEL_ID}-local-${sound ? "sound" : "silent"}-${preferences.vibrationEnabled ? "vibrate" : "no-vibrate"}`,
    sound,
    vibrate,
  };
}
