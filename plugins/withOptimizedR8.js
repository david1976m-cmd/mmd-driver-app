const { withAppBuildGradle, withGradleProperties } = require("expo/config-plugins");
const fs = require("node:fs");
const path = require("node:path");

/**
 * Expo templates may select proguard-android.txt, which disables code optimization.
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

const reportMarker = "// MatchMyDriver: merged release R8 report";
const reportGradle = `
${reportMarker}
def mmdR8ConfigurationReport = tasks.register("printMatchMyDriverReleaseR8Configuration") {
    group = "verification"
    description = "Prints the effective merged R8 rules for the release build."
    doLast {
        def configurationFile = project.layout.buildDirectory.file("outputs/mapping/release/configuration.txt").get().asFile
        if (!configurationFile.isFile()) {
            throw new GradleException("[MMD R8] Missing merged configuration: " + configurationFile)
        }
        logger.lifecycle("=== MMD R8 CONFIGURATION BEGIN ===")
        configurationFile.eachLine("UTF-8") { line -> logger.lifecycle(line) }
        logger.lifecycle("=== MMD R8 CONFIGURATION END ===")
    }
}
tasks.matching { it.name == "minifyReleaseWithR8" }.configureEach {
    finalizedBy(mmdR8ConfigurationReport)
}
`;

function addR8ConfigurationReport(contents) {
  if (contents.includes(reportMarker)) return contents;
  return `${contents.trimEnd()}\n${reportGradle}`;
}

function withOptimizedR8(config) {
  config = withAppBuildGradle(config, (mod) => {
    if (mod.modResults.language !== "groovy") {
      throw new Error("[withOptimizedR8] Unsupported Gradle language; review the native template.");
    }
    mod.modResults.contents = addR8ConfigurationReport(
      optimizeProguardDefault(mod.modResults.contents),
    );
    return mod;
  });
  return withGradleProperties(config, (mod) => {
    const reactNative = require.resolve("react-native/package.json", {
      paths: [mod.modRequest.projectRoot],
    });
    const gradlePlugin = require.resolve("@react-native/gradle-plugin/package.json", {
      paths: [path.dirname(reactNative)],
    });
    const versions = fs.readFileSync(path.join(path.dirname(gradlePlugin), "gradle/libs.versions.toml"), "utf8");
    const version = versions.match(/^agp\s*=\s*"(\d+\.\d+\.\d+)"/m)?.[1];
    mod.modResults = enableOptimizedResourceShrinking(mod.modResults, version);
    return mod;
  });
}

// Use the framework's AGP, never override it to enable this optimization.
function enableOptimizedResourceShrinking(properties, agpVersion) {
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(agpVersion ?? "");
  if (!match || Number(match[1]) < 8 || (Number(match[1]) === 8 && Number(match[2]) < 12)) {
    throw new Error("[withOptimizedR8] Optimized resource shrinking requires a supported Expo/RN combination with AGP >=8.12; found " + (agpVersion ?? "unknown") + ".");
  }
  const key = "android.r8.optimizedResourceShrinking";
  const result = properties.filter((entry) => entry.type !== "property" || entry.key !== key);
  // AGP 9+ enables this automatically when resource shrinking is enabled.
  if (Number(match[1]) === 8) result.push({ type: "property", key, value: "true" });
  return result;
}

module.exports = withOptimizedR8;
module.exports.optimizeProguardDefault = optimizeProguardDefault;
module.exports.enableOptimizedResourceShrinking = enableOptimizedResourceShrinking;
module.exports.addR8ConfigurationReport = addR8ConfigurationReport;
