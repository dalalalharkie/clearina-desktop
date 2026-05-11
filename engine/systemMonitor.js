const os = require("os");

// ─────────────────────────────────────────────
// SYSTEM PERFORMANCE
// ─────────────────────────────────────────────
function getSystemStats() {

  const cpus = os.cpus();

  let totalIdle = 0;
  let totalTick = 0;

  cpus.forEach(cpu => {
    for (let type in cpu.times) {
      totalTick += cpu.times[type];
    }
    totalIdle += cpu.times.idle;
  });

  const cpuUsage = 100 - Math.floor(100 * totalIdle / totalTick);

  const usedMem = os.totalmem() - os.freemem();

  return {
    cpu: cpuUsage,
    ramUsedMB: Math.round(usedMem / 1024 / 1024),
    ramTotalMB: Math.round(os.totalmem() / 1024 / 1024)
  };
}

// ─────────────────────────────────────────────
// MAIN EXPORT (MATCHES main.js IPC HANDLER)
// ─────────────────────────────────────────────
async function getSystemInfo() {
  try {
    const stats = getSystemStats();
    const platform = os.platform();
    const uptime = os.uptime();

    return {
      ...stats,
      platform,
      uptime,
      hostname: os.hostname(),
      totalDiskSpaceMB: 0, // 🔥 TODO: use 'diskusage' npm to get real disk info
      error: null
    };
  } catch (err) {
    return { error: err.message };
  }
}

module.exports = { getSystemInfo, getSystemStats };
