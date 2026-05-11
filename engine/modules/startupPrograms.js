const fs = require("fs");
const path = require("path");
const os = require("os");

// ─────────────────────────────
// SCAN STARTUP PROGRAMS
// ─────────────────────────────
function scanStartupPrograms(systemContext = null) {
  
  // In a real implementation, read Windows Registry:
  // HKLM\Software\Microsoft\Windows\CurrentVersion\Run
  // HKCU\Software\Microsoft\Windows\CurrentVersion\Run
  
  // For now, scan common startup folders
  const startupItems = scanStartupFolders();
  
  return {
    itemsFound: startupItems.length,
    severity: startupItems.length > 20 ? "warning" : "info",
    category: "Startup Programs",
    items: startupItems
  };
}

// ─────────────────────────────
// SCAN STARTUP FOLDERS
// ─────────────────────────────
function scanStartupFolders() {
  const user = os.homedir();
  const items = [];
  
  const startupDirs = [
    path.join(user, "AppData", "Roaming", "Microsoft", "Windows", "Start Menu", "Programs", "Startup"),
    "C:\\ProgramData\\Microsoft\\Windows\\Start Menu\\Programs\\Startup"
  ];
  
  for (const dir of startupDirs) {
    if (!fs.existsSync(dir)) continue;
    
    try {
      const entries = fs.readdirSync(dir);
      items.push(...entries.map(f => ({
        name: f,
        path: path.join(dir, f),
        type: "startup"
      })));
    } catch {
      // skip if can't read
    }
  }
  
  return items;
}

// ─────────────────────────────
// DISABLE STARTUP ITEM (TODO: Registry API)
// ─────────────────────────────
function disableStartupItem(itemName) {
  // TODO: Use 'winreg' npm package to modify registry
  return { success: false, reason: "Registry modification not yet implemented" };
}

module.exports = { scanStartupPrograms, scanStartupFolders, disableStartupItem };
