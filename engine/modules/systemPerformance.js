const os = require("os");

// ─────────────────────────────
// SCAN SYSTEM PERFORMANCE
// ─────────────────────────────
function scanSystemPerformance(systemContext = null) {
  
  const stats = getPerformanceStats();
  
  let severity = "good";
  let issues = [];
  
  // High CPU usage
  if (stats.cpuUsagePercent > 80) {
    severity = "warning";
    issues.push("High CPU usage detected");
  }
  
  // High RAM usage
  if (stats.ramUsagePercent > 85) {
    severity = "warning";
    issues.push("High memory usage detected");
  }
  
  // Low RAM available
  if (stats.ramAvailableMB < 500) {
    severity = "critical";
    issues.push("Critical low memory");
  }
  
  return {
    itemsFound: issues.length,
    severity: severity === "critical" ? "critical" : (issues.length > 0 ? "warning" : "clean"),
    category: "System Performance",
    stats: stats,
    issues: issues
  };
}

// ─────────────────────────────
// GET PERFORMANCE STATS
// ─────────────────────────────
function getPerformanceStats() {
  
  const cpus = os.cpus();
  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const usedMem = totalMem - freeMem;
  
  // Calculate CPU usage
  let totalIdle = 0;
  let totalTick = 0;
  
  cpus.forEach(cpu => {
    for (let type in cpu.times) {
      totalTick += cpu.times[type];
    }
    totalIdle += cpu.times.idle;
  });
  
  const cpuUsagePercent = 100 - Math.floor(100 * totalIdle / totalTick);
  
  return {
    cpuUsagePercent,
    cpuCount: cpus.length,
    ramTotalMB: Math.round(totalMem / 1024 / 1024),
    ramUsedMB: Math.round(usedMem / 1024 / 1024),
    ramAvailableMB: Math.round(freeMem / 1024 / 1024),
    ramUsagePercent: Math.round((usedMem / totalMem) * 100),
    uptime: os.uptime(),
    bootTimeMs: Date.now() - (os.uptime() * 1000)
  };
}

// ─────────────────────────────
// GET PERFORMANCE SCORE (0-100)
// ─────────────────────────────
function getPerformanceScore() {
  const stats = getPerformanceStats();
  
  let score = 100;
  
  // Deduct based on CPU usage
  if (stats.cpuUsagePercent > 50) {
    score -= (stats.cpuUsagePercent - 50) * 0.5;
  }
  
  // Deduct based on RAM usage
  if (stats.ramUsagePercent > 75) {
    score -= (stats.ramUsagePercent - 75) * 1.5;
  }
  
  return Math.max(0, Math.round(score));
}

module.exports = { scanSystemPerformance, getPerformanceStats, getPerformanceScore };
