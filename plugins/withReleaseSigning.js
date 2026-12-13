/**
 * Signs release builds with the owner's key when the build machine has it (DECISIONS D13).
 *
 * The keystore and its passwords never enter the repository. They are read from Gradle
 * properties, usually ~/.gradle/gradle.properties:
 *
 *   MIHENK_RELEASE_STORE_FILE, MIHENK_RELEASE_STORE_PASSWORD,
 *   MIHENK_RELEASE_KEY_ALIAS, MIHENK_RELEASE_KEY_PASSWORD
 *
 * Without them the release build keeps the template's debug key, so anyone can build
 * and test; F-Droid signs its own builds.
 */
const { withAppBuildGradle } = require('expo/config-plugins');

const RELEASE_CONFIG = `signingConfigs {
        release {
            if (project.hasProperty('MIHENK_RELEASE_STORE_FILE')) {
                storeFile file(MIHENK_RELEASE_STORE_FILE)
                storePassword MIHENK_RELEASE_STORE_PASSWORD
                keyAlias MIHENK_RELEASE_KEY_ALIAS
                keyPassword MIHENK_RELEASE_KEY_PASSWORD
            }
        }`;

const RELEASE_USE = `signingConfig project.hasProperty('MIHENK_RELEASE_STORE_FILE') ? signingConfigs.release : signingConfigs.debug`;

module.exports = function withReleaseSigning(config) {
  return withAppBuildGradle(config, (mod) => {
    let gradle = mod.modResults.contents;
    if (gradle.includes('MIHENK_RELEASE_STORE_FILE')) return mod;
    const release = /(release\s*\{[^}]*?)signingConfig signingConfigs\.debug/;
    if (!gradle.includes('signingConfigs {') || !release.test(gradle)) {
      throw new Error('withReleaseSigning: app/build.gradle no longer matches the template');
    }
    gradle = gradle.replace('signingConfigs {', RELEASE_CONFIG);
    gradle = gradle.replace(release, `$1${RELEASE_USE}`);
    mod.modResults.contents = gradle;
    return mod;
  });
};
