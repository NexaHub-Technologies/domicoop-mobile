// Stops an EAS build that would use the wrong API.
// EAS runs this after installing packages (the "eas-build-post-install" script).
//   APP_ENV=production: the address must be on api.domicoop.org
//   anything else:      the address must be set, and must not be on api.domicoop.org
const PRODUCTION_HOST = "api.domicoop.org";

/** The host in an address, or "" if the address is missing or not valid. */
function hostOf(address) {
  try {
    return new URL(address).hostname.replace(/\.$/, "");
  } catch {
    return "";
  }
}

/** What is wrong with this build's API address, or null if it is fine. */
function findProblem(appEnv, address) {
  const host = hostOf(address);
  const shown = address ? `"${address}"` : "not set";

  if (appEnv === "production") {
    return host === PRODUCTION_HOST
      ? null
      : `A production build must use ${PRODUCTION_HOST}, but EXPO_PUBLIC_API_BASE_URL is ${shown}.`;
  }

  const build = `This build is not production (APP_ENV is ${appEnv ? `"${appEnv}"` : "not set"})`;
  if (!host) {
    return `${build} and has no valid API address: EXPO_PUBLIC_API_BASE_URL is ${shown}. Use the dev API.`;
  }
  if (host === PRODUCTION_HOST) {
    return `${build}, so it must not use ${PRODUCTION_HOST}. Use the dev API.`;
  }
  return null;
}

const problem = findProblem(process.env.APP_ENV, process.env.EXPO_PUBLIC_API_BASE_URL);
if (problem) {
  console.error(`Build stopped: ${problem} See "Which API each build uses" in README.md.`);
  process.exit(1);
}
console.log("API address check passed.");
