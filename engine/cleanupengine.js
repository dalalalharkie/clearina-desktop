const fs = require("fs");
const path = require("path");
const os = require("os");

const QUARANTINE = path.join(os.homedir(), ".clearina_quarantine");

if (!fs.existsSync(QUARANTINE)) {
  fs.mkdirSync(QUARANTINE);
}

// ─────────────────────────────────────────────
// TRACKING
// ─────────────────────────────────────────────
let totalFreed = 0;

// ─────────────────────────────────────────────
// SAFE DELETE (MOVE FILE)
// ─────────────────────────────────────────────
function safeDelete(filePath) {
  try {
    const stat = fs.statSync(filePath);

    const target = path.join(
      QUARANTINE,
      Date.now() + "_" + path.basename(filePath)
    );

    fs.renameSync(filePath, target);

    totalFreed += stat.size;

    return {
      success: true,
      original: filePath,
      quarantined: target,
      freedBytes: stat.size
    };

  } catch (err) {
    return { success: false, error: err.message };
  }
}

// ─────────────────────────────────────────────
// RESTORE FILE
// ─────────────────────────────────────────────
function restoreFile(quarantinePath, originalPath) {
  try {
    fs.renameSync(quarantinePath, originalPath);
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

// ─────────────────────────────────────────────
// LIST QUARANTINE
// ─────────────────────────────────────────────
function getQuarantineFiles() {
  try {
    return fs.readdirSync(QUARANTINE).map(f => {
      const full = path.join(QUARANTINE, f);
      const stat = fs.statSync(full);

      return {
        name: f,
        path: full,
        size: stat.size
      };
    });
  } catch {
    return [];
  }
}

// ─────────────────────────────────────────────
// DISK FREED TRACKER
// ─────────────────────────────────────────────
function getFreedTotal() {
  return totalFreed;
}

module.exports = {
  safeDelete,
  restoreFile,
  getQuarantineFiles,
  getFreedTotal
};