import assert from "node:assert/strict";
import { test } from "node:test";

import { registerAllDriverAliases } from "./backendNotifications.ts";

test("polls only the primary driver and routes the webhook alias to it", async () => {
  const originalFetch = globalThis.fetch;
  const requests = [];
  globalThis.fetch = async (url, options) => {
    requests.push({ url: String(url), method: options.method, body: JSON.parse(options.body) });
    return Response.json({ ok: true });
  };

  try {
    const result = await registerAllDriverAliases(
      "driver-42",
      "MMD-000042",
      "session-secret",
      "expo-push-token",
      "fcm-device-token",
    );

    assert.deepEqual(result, {
      primary: { ok: true },
      aliases: [{ ok: true }],
    });
    assert.equal(requests.length, 2);
    assert.equal(requests[0].url, "https://matchmydriver-driver-app-clone-backend.rork.app/notifications/register");
    assert.equal(requests[0].method, "POST");
    assert.deepEqual(requests[0].body, {
      driverId: "driver-42",
      sessionToken: "session-secret",
      pushToken: "expo-push-token",
      fcmDeviceToken: "fcm-device-token",
      polling: true,
    });
    assert.equal(requests[1].url, requests[0].url);
    assert.equal(requests[1].method, "POST");
    assert.deepEqual(requests[1].body, {
      driverId: "MMD-000042",
      sessionToken: "session-secret",
      pushToken: "expo-push-token",
      fcmDeviceToken: "fcm-device-token",
      polling: false,
      primaryDriverId: "driver-42",
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("does not register a second alias when the IDs are identical", async () => {
  const originalFetch = globalThis.fetch;
  const requests = [];
  globalThis.fetch = async (_url, options) => {
    requests.push(JSON.parse(options.body));
    return Response.json({ ok: true });
  };

  try {
    await registerAllDriverAliases("driver-42", "driver-42", "session", "push");
    assert.equal(requests.length, 1);
    assert.equal(requests[0].polling, true);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
