const fs = require("fs");
const crypto = require("crypto");

// ─────────────────────────────────────────────
// HASH FILE
// ─────────────────────────────────────────────
function hash(file) {
  try {
    const buffer = fs.readFileSync(file);
    return crypto.createHash("sha256").update(buffer).digest("hex");
  } catch {
    return null;
  }
}

// ─────────────────────────────────────────────
// FIND DUPLICATES
// ─────────────────────────────────────────────
function findDuplicates(files) {

  const map = {};
  const duplicates = [];

  for (const file of files) {

    const h = hash(file);
    if (!h) continue;

    if (map[h]) {
      duplicates.push(file);
    } else {
      map[h] = file;
    }
  }

  return {
    itemsFound: duplicates.length,
    files: duplicates
  };
}

module.exports = { findDuplicates };