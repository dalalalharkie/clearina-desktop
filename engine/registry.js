const { scanJunkFiles } = require("./modules/junkFiles");
const { scanStartupPrograms } = require("./modules/startupPrograms");
const { scanSystemPerformance } = require("./modules/systemPerformance");
const { scanDiskHealth } = require("./modules/diskHealth");

// ─────────────────────────────
// REGISTRY OF ALL HEALTH MODULES
// ─────────────────────────────
const healthModules = {
  "junkFiles": scanJunkFiles,
  "startupPrograms": scanStartupPrograms,
  "systemPerformance": scanSystemPerformance,
  "diskHealth": scanDiskHealth
};

// ─────────────────────────────
// RUN MODULE SCAN
// ─────────────────────────────
function runModuleScan(moduleKey, context) {
  const scanner = healthModules[moduleKey];
  
  if (!scanner) {
    return {
      itemsFound: 0,
      severity: "clean",
      error: `Module ${moduleKey} not found`
    };
  }
  
  try {
    return scanner(context);
  } catch (err) {
    console.error(`Error scanning ${moduleKey}:`, err);
    return {
      itemsFound: 0,
      severity: "clean",
      error: err.message
    };
  }
}

// ─────────────────────────────
// RUN ALL HEALTH CHECKS
// ─────────────────────────────
function runAllHealthChecks(context) {
  const results = {};
  
  for (const [key, scanner] of Object.entries(healthModules)) {
    try {
      results[key] = scanner(context);
    } catch (err) {
      console.error(`Error in ${key}:`, err);
      results[key] = {
        itemsFound: 0,
        severity: "clean",
        error: err.message
      };
    }
  }
  
  return results;
}

// ─────────────────────────────
// GET MODULE LIST
// ─────────────────────────────
function getAvailableModules() {
  return Object.keys(healthModules);
}

module.exports = { 
  runModuleScan,
  runAllHealthChecks,
  getAvailableModules,
  healthModules
};
