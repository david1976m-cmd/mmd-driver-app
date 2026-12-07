import AsyncStorage from "@react-native-async-storage/async-storage";

/** Driver whose ride alerts are currently owned by the backend push service. */
export const BACKEND_RIDE_ALERT_DRIVER_KEY = "@matchmydriver:backendRideAlertDriver";

export async function setBackendRideAlertDriver(driverId: string): Promise<void> {
  await AsyncStorage.setItem(BACKEND_RIDE_ALERT_DRIVER_KEY, driverId);
}

export async function clearBackendRideAlertDriver(driverId: string): Promise<void> {
  if ((await AsyncStorage.getItem(BACKEND_RIDE_ALERT_DRIVER_KEY)) === driverId) {
    await AsyncStorage.removeItem(BACKEND_RIDE_ALERT_DRIVER_KEY);
  }
}

export async function backendOwnsRideAlerts(driverId: string): Promise<boolean> {
  return (await AsyncStorage.getItem(BACKEND_RIDE_ALERT_DRIVER_KEY)) === driverId;
}
