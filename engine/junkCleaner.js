const fs = require("fs");
const path = require("path");
const os = require("os");

// ─────────────────────────────────────────────
// TARGET JUNK LOCATIONS
// ─────────────────────────────────────────────
function getTargets() {
  return [
    os.tmpdir(),
    path.join(os.homedir(), "Downloads")
  ];
}

// ─────────────────────────────────────────────
// DELETE SAFE FILE
// ─────────────────────────────────────────────
function deleteFile(file) {
  try {
    const stat = fs.statSync(file);

    if (stat.isDirectory()) return 0;

    fs.unlinkSync(file);

    return stat.size;

  } catch {
    return 0;
  }
}

// ─────────────────────────────────────────────
// CLEAN JUNK
// ─────────────────────────────────────────────
async function cleanJunk(progressCallback) {

  let freed = 0;
  let count = 0;

  const targets = getTargets();

  for (const dir of targets) {

    let files = [];

    try {
      files = fs.readdirSync(dir);
    } catch {
      continue;
    }

    for (const f of files) {

      const full = path.join(dir, f);

      freed += deleteFile(full);
      count++;

      progressCallback({
        status: "cleaning",
        file: full,
        freedBytes: freed,
        percent: Math.min(count / 200 * 100, 100)
      });
    }
  }

  progressCallback({
    status: "complete",
    freedBytes: freed
  });

  return freed;
}

module.exports = { cleanJunk };
