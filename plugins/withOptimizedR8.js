const { withAppBuildGradle } = require("expo/config-plugins");

/**
 * Expo SDK 54 selects proguard-android.txt, which disables code optimization.
 * Keep the native fix reproducible across prebuilds, without overriding AGP.
 */
function optimizeProguardDefault(contents) {
  const defaults = [...contents.matchAll(
    /getDefaultProguardFile\(\s*(["'])proguard-android(?:-optimize)?\.txt\1\s*\)/g,
  )];
  if (defaults.length !== 1) {
    throw new Error(
      `[withOptimizedR8] Expected exactly one Android ProGuard default, found ${defaults.length}. ` +
      "Review the Expo Android template before building a release.",
    );
  }
  return contents.replace(
    defaults[0][0],
    'getDefaultProguardFile("proguard-android-optimize.txt")',
  );
}

function withOptimizedR8(config) {
  return withAppBuildGradle(config, (mod) => {
    if (mod.modResults.language !== "groovy") {
      throw new Error("[withOptimizedR8] Unsupported Gradle language; review the native template.");
    }
    mod.modResults.contents = optimizeProguardDefault(mod.modResults.contents);
    return mod;
  });
}

module.exports = withOptimizedR8;
module.exports.optimizeProguardDefault = optimizeProguardDefault;
