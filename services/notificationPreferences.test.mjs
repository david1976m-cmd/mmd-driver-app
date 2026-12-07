import assert from "node:assert/strict";
import test from "node:test";

import { getRideAlertPresentation } from "./notificationPreferences.ts";

test("enabled sound and vibration are included in ride alerts", () => {
  const presentation = getRideAlertPresentation({
    soundEnabled: true,
    vibrationEnabled: true,
  });

  assert.equal(presentation.sound, true);
  assert.deepEqual(presentation.vibrate, [0, 180, 120, 180]);
  assert.match(presentation.channelId, /sound-vibrate$/);
});

test("disabled sound keeps vibration enabled", () => {
  const presentation = getRideAlertPresentation({
    soundEnabled: false,
    vibrationEnabled: true,
  });

  assert.equal(presentation.sound, false);
  assert.deepEqual(presentation.vibrate, [0, 180, 120, 180]);
  assert.match(presentation.channelId, /silent-vibrate$/);
});

test("disabled vibration keeps sound enabled", () => {
  const presentation = getRideAlertPresentation({
    soundEnabled: true,
    vibrationEnabled: false,
  });

  assert.equal(presentation.sound, true);
  assert.deepEqual(presentation.vibrate, []);
  assert.match(presentation.channelId, /sound-no-vibrate$/);
});

test("disabled sound and vibration produce a silent ride alert", () => {
  const presentation = getRideAlertPresentation({
    soundEnabled: false,
    vibrationEnabled: false,
  });

  assert.equal(presentation.sound, false);
  assert.deepEqual(presentation.vibrate, []);
  assert.match(presentation.channelId, /silent-no-vibrate$/);
});
