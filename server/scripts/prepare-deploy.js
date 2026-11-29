// server/scripts/prepare-deploy.js
// Ensures all production dependencies are present in server/node_modules for platforms
// like Hostinger that publish only the subfolder of an npm workspace monorepo.

const fs = require("fs");
const path = require("path");

const serverDir = path.resolve(__dirname, "..");
const localNodeModules = path.join(serverDir, "node_modules");
const rootNodeModules = path.resolve(serverDir, "..", "node_modules");

// Packages required at runtime in production
const REQUIRED_PACKAGES = ["express", "cors", "zod", "dotenv", "@prisma/client"];

function copyDirRecursive(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });

  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      // Only copy if file doesn't exist or file sizes differ
      let shouldCopy = true;
      if (fs.existsSync(destPath)) {
        const srcStat = fs.statSync(srcPath);
        const destStat = fs.statSync(destPath);
        if (srcStat.size === destStat.size && srcStat.mtimeMs <= destStat.mtimeMs) {
          shouldCopy = false;
        }
      }
      if (shouldCopy) {
        fs.copyFileSync(srcPath, destPath);
      }
    }
  }
}

function resolvePackageDependencies(pkgName, searchDir, visited = new Set()) {
  if (visited.has(pkgName)) return visited;
  visited.add(pkgName);

  const pkgJsonPath = path.join(searchDir, pkgName, "package.json");
  if (!fs.existsSync(pkgJsonPath)) {
    return visited;
  }

  try {
    const content = JSON.parse(fs.readFileSync(pkgJsonPath, "utf8"));
    const deps = Object.keys(content.dependencies || {});
    for (const dep of deps) {
      resolvePackageDependencies(dep, searchDir, visited);
    }
  } catch (err) {
    console.warn(`Warning reading dependencies for ${pkgName}:`, err.message);
  }

  return visited;
}

function main() {
  console.log("[prepare-deploy] Resolving production dependencies for standalone deployment...");

  if (!fs.existsSync(rootNodeModules)) {
    console.log("[prepare-deploy] Root node_modules not found; assuming standalone dependencies are already present.");
    return;
  }

  const allPackages = new Set();
  for (const rootPkg of REQUIRED_PACKAGES) {
    resolvePackageDependencies(rootPkg, rootNodeModules, allPackages);
  }

  console.log(`[prepare-deploy] Found ${allPackages.size} production packages to verify/deploy.`);

  fs.mkdirSync(localNodeModules, { recursive: true });

  let copiedCount = 0;
  for (const pkgName of allPackages) {
    const srcDir = path.join(rootNodeModules, pkgName);
    const destDir = path.join(localNodeModules, pkgName);

    if (!fs.existsSync(srcDir)) {
      console.warn(`[prepare-deploy] Warning: Source package not found at ${srcDir}`);
      continue;
    }

    // Handle scoped packages like @types or @prisma
    if (pkgName.startsWith("@")) {
      const scopeDir = path.dirname(destDir);
      fs.mkdirSync(scopeDir, { recursive: true });
    }

    copyDirRecursive(srcDir, destDir);
    copiedCount++;
  }

  console.log(`[prepare-deploy] Successfully verified/copied ${copiedCount} packages into server/node_modules.`);

  // Also copy .prisma folder if it was generated in root
  const rootDotPrisma = path.join(rootNodeModules, ".prisma");
  const localDotPrisma = path.join(localNodeModules, ".prisma");
  if (fs.existsSync(rootDotPrisma)) {
    copyDirRecursive(rootDotPrisma, localDotPrisma);
    console.log("[prepare-deploy] Copied .prisma engine and client runtime files.");
  }

  // Verify critical packages can be resolved from server
  const critical = ["express", "cors", "zod", "dotenv", "@prisma/client"];
  let allResolved = true;
  for (const name of critical) {
    try {
      require.resolve(name, { paths: [serverDir, localNodeModules] });
      console.log(`[prepare-deploy] ✓ Verified resolution: ${name}`);
    } catch {
      console.error(`[prepare-deploy] ✗ FAILED to resolve: ${name}`);
      allResolved = false;
    }
  }

  if (!allResolved) {
    console.error("[prepare-deploy] Critical dependencies missing from server/node_modules!");
    process.exit(1);
  }

  console.log("[prepare-deploy] Standalone production dependencies successfully prepared.");
}

main();
