const fs = require("fs");

// Anything that isn't a production build gets its own app ID, so it installs
// next to the store app and can't be uploaded in its place.
const isProduction = process.env.APP_ENV === "production";

const ifExists = (file) => (fs.existsSync(file) ? file : undefined);

// Required for push notifications on Android (FCM). Prebuild works without it,
// but push doesn't. The file must list this build's package name, or Gradle fails.
// EAS shares GOOGLE_SERVICES_JSON between environments and it only lists the
// production package, so development builds don't use it.
const googleServicesFile = isProduction
  ? (process.env.GOOGLE_SERVICES_JSON ?? ifExists("./google-services.json"))
  : ifExists("./google-services.dev.json");

export default {
  expo: {
    name: isProduction ? "DOMICOOP" : "DOMICOOP (DEV)",
    slug: "domicoop",
    // 6.0.0 is already published to Play (versionCode 6, uploaded by hand
    // before this project used EAS submit). Play rejects a duplicate version
    // name, so the next release starts here.
    version: "6.0.1",
    orientation: "portrait",
    icon: "./assets/images/icon.png",
    scheme: process.env.EXPO_PUBLIC_SCHEME || "domicoop",
    userInterfaceStyle: "automatic",
    ios: {
      supportsTablet: true,
      bundleIdentifier: isProduction ? "com.nexahub.domicoop" : "com.nexahub.domicoop-dev",
      infoPlist: {
        ITSAppUsesNonExemptEncryption: false,
      },
    },
    android: {
      // versionCode/buildNumber are managed by EAS remote versioning
      // (eas.json cli.appVersionSource = "remote"); do not set them here.
      adaptiveIcon: {
        backgroundColor: "#E6F4FE",
        foregroundImage: "./assets/images/android-icon-foreground.png",
        backgroundImage: "./assets/images/android-icon-background.png",
        monochromeImage: "./assets/images/android-icon-monochrome.png",
      },
      predictiveBackGestureEnabled: false,
      // Android package names can't contain a hyphen
      package: isProduction ? "com.nexahub.domicoop" : "com.nexahub.domicoop.dev",
      googleServicesFile: googleServicesFile,
    },
    web: {
      output: "static",
      favicon: "./assets/images/favicon.png",
    },
    plugins: [
      "expo-router",
      [
        "expo-font",
        {
          fonts: [
            "./assets/fonts/Inter-Regular.ttf",
            "./assets/fonts/Inter-Medium.ttf",
            "./assets/fonts/Inter-SemiBold.ttf",
            "./assets/fonts/Inter-Bold.ttf",
            "./assets/fonts/PlusJakartaSans-SemiBold.ttf",
            "./assets/fonts/PlusJakartaSans-Bold.ttf",
            "./assets/fonts/PlusJakartaSans-ExtraBold.ttf",
          ],
        },
      ],
      [
        "expo-splash-screen",
        {
          image: "./assets/images/splash-icon.png",
          imageWidth: 200,
          resizeMode: "contain",
          backgroundColor: "#003cad",
          dark: {
            backgroundColor: "#000000",
          },
        },
      ],
      "expo-secure-store",
      [
        "expo-notifications",
        {
          icon: "./assets/images/android-icon-monochrome.png",
          color: "#003cad",
          defaultChannel: "default",
        },
      ],
      [
        "expo-build-properties",
        {
          android: {
            enableProguardInReleaseBuilds: true,
            enableShrinkResourcesInReleaseBuilds: true,
          },
        },
      ],
      "./plugins/withReleaseSigning",
    ],
    experiments: {
      typedRoutes: true,
      reactCompiler: true,
    },
    extra: {
      eas: {
        projectId: "2e673356-8e6c-4fa4-8042-aaae41d5f08d",
      },
      router: {},
      apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL,
      paystackPublicKey: process.env.EXPO_PUBLIC_PAYSTACK_PUBLIC_KEY,
    },
    owner: "nexahub-technologies",
  },
};
