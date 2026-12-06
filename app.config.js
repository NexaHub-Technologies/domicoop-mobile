const fs = require("fs");

// Every build uses this app ID. Only the name and the API differ.
const APP_ID = "com.nexahub.domicoop";

// Required for push notifications on Android (FCM). Prebuild works without it,
// but push doesn't.
const googleServicesFile =
  process.env.GOOGLE_SERVICES_JSON ??
  (fs.existsSync("./google-services.json") ? "./google-services.json" : undefined);

export default {
  expo: {
    name: process.env.APP_ENV === "production" ? "DOMICOOP" : "DOMICOOP (DEV)",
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
      bundleIdentifier: APP_ID,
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
      package: APP_ID,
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
          // Cobalt, the same as the first screen (constants/theme/colors.ts).
          backgroundColor: "#0B50DA",
          dark: {
            backgroundColor: "#2558C8",
          },
        },
      ],
      "expo-secure-store",
      [
        "expo-notifications",
        {
          icon: "./assets/images/android-icon-monochrome.png",
          color: "#0B50DA",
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
