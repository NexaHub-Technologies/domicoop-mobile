// Starts an EAS build, but only from an up-to-date "dev" branch.
// EAS builds whatever is open on this computer, so without this check a build
// could contain the wrong code. Used by "npm run build:dev" and "build:preview".
// Extra arguments go to EAS, for example: npm run build:dev -- -p ios
//
// With "--workflow <file>" it starts that EAS workflow instead of "eas build".
const { execFileSync, spawnSync } = require("child_process");

const BRANCH = "dev";

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();

/** Why this checkout can't be built, or null if it can. */
function findProblem() {
  const branch = git("rev-parse", "--abbrev-ref", "HEAD");
  if (branch !== BRANCH) {
    return `the open branch is "${branch}", not "${BRANCH}". Run: git switch ${BRANCH}`;
  }
  // Includes new files, because EAS uploads those too
  if (git("status", "--porcelain")) {
    return "there are unsaved changes. Commit them, or remove them, then try again.";
  }
  try {
    git("fetch", "--quiet", "origin", BRANCH);
  } catch {
    return "GitHub can't be reached, so the branch can't be compared with it.";
  }
  if (git("rev-parse", "HEAD") !== git("rev-parse", "FETCH_HEAD")) {
    return `"${BRANCH}" doesn't match GitHub. Pull the latest changes, and merge your own through a pull request.`;
  }
  return null;
}

const problem = findProblem();
if (problem) {
  console.error(`Build stopped: ${problem}`);
  process.exit(1);
}
console.log(`Building from "${BRANCH}" at ${git("rev-parse", "--short", "HEAD")}.`);

/** The EAS command for these arguments. */
function easCommand(args) {
  if (args[0] === "--workflow") {
    const [, file, ...rest] = args;
    // The workflow reads the branch from here. EAS leaves it empty otherwise.
    const source = ["--git-branch", BRANCH, "--git-commit-hash", git("rev-parse", "HEAD")];
    return ["workflow:run", file, ...source, ...rest];
  }
  const hasPlatform = args.some((arg) => arg === "-p" || arg.startsWith("--platform"));
  return ["build", ...(hasPlatform ? [] : ["-p", "android"]), ...args];
}

const result = spawnSync("eas", easCommand(process.argv.slice(2)), { stdio: "inherit" });
if (result.error) {
  console.error(`Build not started: ${result.error.message}`);
}
process.exit(result.status ?? 1);
