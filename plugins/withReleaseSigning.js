const { withAppBuildGradle } = require("expo/config-plugins");

/**
 * Signs local Android release builds with the upload key when
 * RELEASE_STORE_FILE is set in ~/.gradle/gradle.properties, along with
 * RELEASE_STORE_PASSWORD, RELEASE_KEY_ALIAS and RELEASE_KEY_PASSWORD.
 * Without it, release builds fall back to the debug key.
 *
 * EAS cloud builds add their own signing, so this doesn't affect them.
 */
const SIGNING_CONFIG = `
        def releaseStoreFile = findProperty('RELEASE_STORE_FILE')
        if (releaseStoreFile) {
            release {
                storeFile file(releaseStoreFile)
                storePassword findProperty('RELEASE_STORE_PASSWORD')
                keyAlias findProperty('RELEASE_KEY_ALIAS')
                keyPassword findProperty('RELEASE_KEY_PASSWORD')
            }
        }`;

const RELEASE_SIGNING =
  "signingConfig findProperty('RELEASE_STORE_FILE') ? signingConfigs.release : signingConfigs.debug";

// The debug block inside signingConfigs
const DEBUG_CONFIG = /signingConfigs\s*\{\s*debug\s*\{[^}]*\}/;
// The release build type, up to its signing line. Skips the template's comments.
const RELEASE_BUILD_TYPE =
  /(buildTypes\s*\{\s*debug\s*\{[^}]*\}\s*release\s*\{\s*(?:\/\/[^\n]*\s*)*)signingConfig signingConfigs\.debug/;

function addReleaseSigning(contents) {
  // Already added by an earlier prebuild
  if (contents.includes("RELEASE_STORE_FILE")) return contents;

  // Stop here rather than let release builds use the debug key without warning
  if (!DEBUG_CONFIG.test(contents) || !RELEASE_BUILD_TYPE.test(contents)) {
    throw new Error(
      "withReleaseSigning: android/app/build.gradle has changed shape. Update plugins/withReleaseSigning.js to match it.",
    );
  }

  return contents
    .replace(DEBUG_CONFIG, (match) => match + SIGNING_CONFIG)
    .replace(RELEASE_BUILD_TYPE, (_, before) => before + RELEASE_SIGNING);
}

module.exports = function withReleaseSigning(config) {
  return withAppBuildGradle(config, (mod) => {
    mod.modResults.contents = addReleaseSigning(mod.modResults.contents);
    return mod;
  });
};
