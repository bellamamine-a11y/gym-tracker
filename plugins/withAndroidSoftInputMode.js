const { withAndroidManifest } = require("@expo/config-plugins");

const withAndroidSoftInputMode = (config) => {
  return withAndroidManifest(config, (config) => {
    const app = config.modResults.manifest.application[0];
    const activity = app.activity[0];
    activity.$["android:windowSoftInputMode"] = "adjustResize";
    return config;
  });
};

module.exports = withAndroidSoftInputMode;
