const scanEngine = require("./scanEngine");
const cleanupEngine = require("./cleanupEngine");
const junkCleaner = require("./junkCleaner");
const duplicateEngine = require("./duplicateEngine");
const systemMonitor = require("./systemMonitor");

class Scanner {

  constructor() {
    this.running = false;
  }

  // ─────────────────────────────
  // FULL SYSTEM SCAN
  // ─────────────────────────────
  async start(progressCallback) {

    if (this.running) return;
    this.running = true;

    try {
      await scanEngine.runFullScan(progressCallback);
    } finally {
      this.running = false;
    }
  }

  // ─────────────────────────────
  // CLEANUP ACTIONS
  // ─────────────────────────────
  async fixIssues(categories, progressCallback) {

    for (const cat of categories) {

      if (cat === "junkFiles") {
        await junkCleaner.clean(progressCallback);
      }

      if (cat === "registryIssues") {
        await cleanupEngine.fixRegistry(progressCallback);
      }

      if (cat === "duplicates") {
        await duplicateEngine.findAndRemove(progressCallback);
      }
    }

    progressCallback({
      status: "complete",
      updated: Date.now()
    });
  }

  // ─────────────────────────────
  // LIVE SYSTEM INFO
  // ─────────────────────────────
  getSystemStats() {
    return systemMonitor.getStats();
  }
}

module.exports = new Scanner();