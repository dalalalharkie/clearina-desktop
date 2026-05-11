const fs = require("fs");
const path = require("path");
const os = require("os");

// ─────────────────────────────
// SCAN JUNK FILES
// ─────────────────────────────
function scanJunkFiles(targetFiles = null) {
  
  if (!targetFiles) {
    targetFiles = scanDefaultJunkLocations();
  }
  
  let junkCount = 0;
  let totalSize = 0;
  
  for (const file of targetFiles) {
    if (isJunkFile(file)) {
      try {
        const stat = fs.statSync(file);
        junkCount++;
        totalSize += stat.size;
      } catch {
        // skip if file no longer exists
      }
    }
  }
  
  return {
    itemsFound: junkCount,
    totalSizeMB: Math.round(totalSize / 1024 / 1024),
    severity: junkCount > 50 ? "warning" : (junkCount > 10 ? "info" : "clean"),
    category: "Junk Files"
  };
}

// ─────────────────────────────
// DEFAULT JUNK LOCATIONS
// ─────────────────────────────
function scanDefaultJunkLocations() {
  const user = os.homedir();
  const files = [];
  
  const junkDirs = [
    os.tmpdir(),
    path.join(user, "AppData", "Local", "Temp"),
    path.join(user, "AppData", "LocalLow", "Temp"),
  ];
  
  for (const dir of junkDirs) {
    if (!fs.existsSync(dir)) continue;
    
    try {
      const entries = fs.readdirSync(dir);
      files.push(...entries.map(f => path.join(dir, f)));
    } catch {
      // skip if can't read
    }
  }
  
  return files;
}

// ─────────────────────────────
// CLASSIFY JUNK
// ─────────────────────────────
function isJunkFile(file) {
  const f = file.toLowerCase();
  
  return (
    f.endsWith(".tmp") ||
    f.endsWith(".bak") ||
    f.endsWith(".log") ||
    f.includes("~") ||
    f.includes("cache") ||
    f.includes("temp")
  );
}

module.exports = { scanJunkFiles, scanDefaultJunkLocations };
