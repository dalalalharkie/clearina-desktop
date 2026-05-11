const fs = require("fs");
const path = require("path");
const os = require("os");

let deleteQueue = []; // 🔥 staged files for deletion

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

// ─────────────────────────────
// REAL FILE SCANNER
// ─────────────────────────────
function scanDirectoryForJunk(dir, maxFiles = 1000) {
  const files = [];
  
  function walk(currentPath, depth = 0) {
    if (files.length >= maxFiles || depth > 5) return; // prevent infinite recursion
    
    try {
      const entries = fs.readdirSync(currentPath, { withFileTypes: true });
      
      for (const entry of entries) {
        if (files.length >= maxFiles) return;
        
        const fullPath = path.join(currentPath, entry.name);
        
        try {
          if (entry.isDirectory()) {
            walk(fullPath, depth + 1); // recurse
          } else if (entry.isFile()) {
            files.push(fullPath);
          }
        } catch {
          // skip permission errors
        }
      }
    } catch {
      // skip if can't read directory
    }
  }
  
  walk(dir);
  return files;
}

// ─────────────────────────────
// GET JUNK DIRECTORIES
// ─────────────────────────────
function getJunkTargets() {
  const user = os.homedir();
  
  return [
    os.tmpdir(), // C:\Users\{user}\AppData\Local\Temp
    path.join(user, "AppData", "Local", "Temp"),
    path.join(user, "AppData", "LocalLow", "Temp"),
  ].filter(dir => fs.existsSync(dir));
}

// ─────────────────────────────
// MAIN SCAN ENGINE
// ─────────────────────────────
async function runFullScan(progressCallback) {
  
  deleteQueue = []; // reset each scan
  const scannedFiles = [];
  let fileCount = 0;
  
  const targets = getJunkTargets();
  
  // Scan temp directories for junk
  for (const dir of targets) {
    const files = scanDirectoryForJunk(dir, 500);
    scannedFiles.push(...files);
  }
  
  // Classify and queue for deletion
  for (let i = 0; i < scannedFiles.length; i++) {
    const file = scannedFiles[i];
    fileCount++;
    
    const isJunk = classify(file);
    
    if (isJunk && !isProtected(file)) {
      deleteQueue.push(file); // 🔥 STAGE FOR CLEANING
    }
    
    await sleep(50); // throttle to avoid UI freezing
    
    progressCallback({
      status: "scanning",
      category: "junkFiles",
      currentFile: path.basename(file),
      currentPath: file,
      percent: Math.floor(((i + 1) / scannedFiles.length) * 100),
    });
  }
  
  progressCallback({
    status: "done",
    category: "junkFiles",
    result: {
      itemsFound: deleteQueue.length,
      severity: deleteQueue.length > 100 ? "warning" : "info"
    }
  });
  
  progressCallback({
    status: "complete",
    overallHealth: deleteQueue.length === 0 ? "Excellent" : "Good",
    totalItems: deleteQueue.length,
    performanceScore: Math.max(50, 100 - (deleteQueue.length / 10)),
    timestamp: Date.now(),
  });
  
  return { ok: true, deleteQueue };
}

// ─────────────────────────────
// REAL CLEAN ENGINE (SAFE DELETE)
// ─────────────────────────────
async function runCleanup(progressCallback) {
  let total = deleteQueue.length;
  let deleted = 0;
  let totalFreed = 0;
  
  for (let i = 0; i < deleteQueue.length; i++) {
    const file = deleteQueue[i];
    
    try {
      if (isProtected(file)) continue;
      
      const stat = fs.statSync(file);
      totalFreed += stat.size;
      
      // 🔥 REAL DELETE (recursive for dirs)
      fs.rmSync(file, { force: true, recursive: true });
      deleted++;
      
      progressCallback({
        status: "cleaning",
        file: path.basename(file),
        percent: Math.floor(((i + 1) / total) * 100),
        freed: totalFreed
      });
      
    } catch (err) {
      console.log("Skip:", file, err.message);
    }
    
    await sleep(50);
  }
  
  deleteQueue = [];
  
  progressCallback({
    status: "clean_complete",
    deletedCount: deleted,
    freedBytes: totalFreed
  });
  
  return { ok: true, deleted, freedBytes: totalFreed };
}

// ─────────────────────────────
// FILE CLASSIFICATION (JUNK DETECTOR)
// ─────────────────────────────
function classify(file) {
  const f = file.toLowerCase();
  
  return (
    f.includes(".tmp") ||
    f.includes("~") ||
    f.includes(".log") ||
    f.includes("temp") ||
    f.includes("cache") ||
    f.includes(".bak") ||
    f.includes("prefetch") ||
    f.endsWith(".exe.pf")
  );
}

// ─────────────────────────────
// PROTECTION LAYER (CRITICAL)
// ─────────────────────────────
function isProtected(file) {
  const f = file.toLowerCase();
  
  return (
    f.includes("\\windows\\") ||
    f.includes("\\system32\\") ||
    f.includes("\\program files\\") ||
    f.includes("\\syswow64\\") ||
    f.includes("\\drivers\\") ||
    // Protect important user folders
    f.includes("\\documents\\") ||
    f.includes("\\pictures\\") ||
    f.includes("\\music\\") ||
    f.includes("\\videos\\")
  );
}

module.exports = {
  runFullScan,
  runCleanup,
  scanDirectoryForJunk,
  getJunkTargets
};
