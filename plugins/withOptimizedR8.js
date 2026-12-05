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
  return withAppBuildGradle(config, (mod) => {
    if (mod.modResults.language !== "groovy") {
      throw new Error("[withOptimizedR8] Unsupported Gradle language; review the native template.");
    }
    mod.modResults.contents = addR8ConfigurationReport(
      optimizeProguardDefault(mod.modResults.contents),
    );
    return mod;
  });
}

module.exports = withOptimizedR8;
module.exports.optimizeProguardDefault = optimizeProguardDefault;
module.exports.addR8ConfigurationReport = addR8ConfigurationReport;
