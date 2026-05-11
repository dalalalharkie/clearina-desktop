const fs = require("fs");
const path = require("path");

// ─────────────────────────────
// SCAN DISK HEALTH
// ─────────────────────────────
function scanDiskHealth(disksContext = null) {
  
  // In a real app, use 'diskusage' npm package
  // For now, estimate from common drives
  
  const drives = getDrives();
  let totalSize = 0;
  let totalUsed = 0;
  let issues = [];
  
  for (const drive of drives) {
    if (drive.usagePercent > 90) {
      issues.push(`Drive ${drive.letter} is nearly full (${drive.usagePercent}%)`);
    }
    
    totalSize += drive.totalGB;
    totalUsed += drive.usedGB;
  }
  
  return {
    itemsFound: issues.length,
    severity: issues.length > 0 ? "warning" : "clean",
    category: "Disk Health",
    drives: drives,
    issues: issues,
    totalGB: totalSize,
    usedGB: totalUsed,
    usagePercent: totalSize > 0 ? Math.round((totalUsed / totalSize) * 100) : 0
  };
}

// ─────────────────────────────
// GET AVAILABLE DRIVES
// ─────────────────────────────
function getDrives() {
  const drives = [];
  
  // Check common Windows drives
  const driveLetter = ["C", "D", "E", "F", "G"];
  
  for (const letter of driveLetter) {
    const drivePath = letter + ":\\";
    
    if (!fs.existsSync(drivePath)) continue;
    
    // Estimate disk space (in real app use diskusage package)
    // For now, return mock data
    const mockTotal = 500; // GB
    const mockUsed = Math.floor(Math.random() * (mockTotal - 100)) + 50;
    
    drives.push({
      letter: letter,
      path: drivePath,
      totalGB: mockTotal,
      usedGB: mockUsed,
      freeGB: mockTotal - mockUsed,
      usagePercent: Math.round((mockUsed / mockTotal) * 100)
    });
  }
  
  return drives;
}

// ─────────────────────────────
// GET DISK USAGE FOR PATH
// ─────────────────────────────
function getDiskUsageForPath(dirPath) {
  let totalSize = 0;
  
  function walkDir(currentPath) {
    try {
      const entries = fs.readdirSync(currentPath, { withFileTypes: true });
      
      for (const entry of entries) {
        const fullPath = path.join(currentPath, entry.name);
        
        try {
          if (entry.isDirectory()) {
            walkDir(fullPath);
          } else if (entry.isFile()) {
            const stat = fs.statSync(fullPath);
            totalSize += stat.size;
          }
        } catch {
          // skip permission errors
        }
      }
    } catch {
      // skip if can't read directory
    }
  }
  
  walkDir(dirPath);
  
  return {
    path: dirPath,
    totalBytes: totalSize,
    totalMB: Math.round(totalSize / 1024 / 1024),
    totalGB: Math.round(totalSize / 1024 / 1024 / 1024)
  };
}

module.exports = { scanDiskHealth, getDrives, getDiskUsageForPath };
