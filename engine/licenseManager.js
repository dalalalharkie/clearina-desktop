const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

// ─────────────────────────────
// DATABASE FILE
// ─────────────────────────────
const dataDir = path.join(__dirname, "..", "database");

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const licensesFile = path.join(dataDir, "licenses.json");

// ─────────────────────────────
// INIT DATABASE
// ─────────────────────────────
if (!fs.existsSync(licensesFile)) {
  fs.writeFileSync(
    licensesFile,
    JSON.stringify([], null, 2)
  );
}

// ─────────────────────────────
// HELPERS
// ─────────────────────────────
function loadLicenses() {

  try {

    const raw = fs.readFileSync(
      licensesFile,
      "utf8"
    );

    return JSON.parse(raw);

  } catch (err) {

    console.error("Load license error:", err);

    return [];
  }
}

function saveLicenses(licenses) {

  fs.writeFileSync(
    licensesFile,
    JSON.stringify(licenses, null, 2)
  );
}

function generateLicenseKey() {

  const random = crypto
    .randomBytes(24)
    .toString("hex")
    .toUpperCase();

  return `CLR-${random}`;
}

function calculateExpiryDate(months) {

  const date = new Date();

  date.setMonth(date.getMonth() + months);

  return date.toISOString();
}

// ─────────────────────────────
// PLAN CONFIG
// ─────────────────────────────
const PLAN_DETAILS = {

  pro: {
    name: "Clearina Professional",
    devicesAllowed: 3,
    durationMonths: 12
  },

  premium: {
    name: "Clearina Premium",
    devicesAllowed: 5,
    durationMonths: 12
  },

  royal: {
    name: "Clearina Royal",
    devicesAllowed: 5,
    durationMonths: 24
  }
};

// ─────────────────────────────
// CREATE / ACTIVATE LICENSE
// ─────────────────────────────
async function activateSubscription({
  userId,
  planId,
  devicesAllowed,
  stripeSubscriptionId,
  status = "active"
}) {

  const licenses = loadLicenses();

  const existing = licenses.find(
    (l) => l.userId === userId
  );

  const plan = PLAN_DETAILS[planId];

  if (!plan) {
    throw new Error("Invalid plan");
  }

  const licenseData = {

    id: crypto.randomUUID(),

    userId,

    planId,

    planName: plan.name,

    licenseKey: generateLicenseKey(),

    devicesAllowed:
      devicesAllowed || plan.devicesAllowed,

    devicesUsed: [],

    stripeSubscriptionId,

    status,

    activatedAt: new Date().toISOString(),

    expiresAt: calculateExpiryDate(
      plan.durationMonths
    )
  };

  // ─────────────────────────────
  // UPDATE EXISTING
  // ─────────────────────────────
  if (existing) {

    Object.assign(existing, licenseData);

    saveLicenses(licenses);

    return existing;
  }

  // ─────────────────────────────
  // CREATE NEW
  // ─────────────────────────────
  licenses.push(licenseData);

  saveLicenses(licenses);

  return licenseData;
}

// ─────────────────────────────
// GET LICENSE
// ─────────────────────────────
async function getLicense(userId) {

  const licenses = loadLicenses();

  const license = licenses.find(
    (l) => l.userId === userId
  );

  if (!license) {
    throw new Error("License not found");
  }

  return license;
}

// ─────────────────────────────
// VALIDATE LICENSE
// ─────────────────────────────
async function validateLicense(licenseKey) {

  const licenses = loadLicenses();

  const license = licenses.find(
    (l) => l.licenseKey === licenseKey
  );

  if (!license) {
    return false;
  }

  // ─────────────────────────────
  // STATUS CHECK
  // ─────────────────────────────
  if (license.status !== "active") {
    return false;
  }

  // ─────────────────────────────
  // EXPIRY CHECK
  // ─────────────────────────────
  const now = new Date();
  const expiry = new Date(license.expiresAt);

  if (now > expiry) {

    license.status = "expired";

    saveLicenses(licenses);

    return false;
  }

  return true;
}

// ─────────────────────────────
// REGISTER DEVICE
// ─────────────────────────────
async function registerDevice(
  licenseKey,
  deviceId
) {

  const licenses = loadLicenses();

  const license = licenses.find(
    (l) => l.licenseKey === licenseKey
  );

  if (!license) {
    throw new Error("License not found");
  }

  // already registered
  if (license.devicesUsed.includes(deviceId)) {
    return true;
  }

  // limit reached
  if (
    license.devicesUsed.length >=
    license.devicesAllowed
  ) {
    throw new Error(
      "Maximum devices reached"
    );
  }

  license.devicesUsed.push(deviceId);

  saveLicenses(licenses);

  return true;
}

// ─────────────────────────────
// REMOVE DEVICE
// ─────────────────────────────
async function removeDevice(
  licenseKey,
  deviceId
) {

  const licenses = loadLicenses();

  const license = licenses.find(
    (l) => l.licenseKey === licenseKey
  );

  if (!license) {
    throw new Error("License not found");
  }

  license.devicesUsed =
    license.devicesUsed.filter(
      (d) => d !== deviceId
    );

  saveLicenses(licenses);

  return true;
}

// ─────────────────────────────
// CANCEL SUBSCRIPTION
// ─────────────────────────────
async function cancelSubscription(
  stripeSubscriptionId
) {

  const licenses = loadLicenses();

  const license = licenses.find(
    (l) =>
      l.stripeSubscriptionId ===
      stripeSubscriptionId
  );

  if (!license) {
    return false;
  }

  license.status = "canceled";

  saveLicenses(licenses);

  return true;
}

// ─────────────────────────────
// EXPIRE LICENSES AUTO CHECK
// ─────────────────────────────
async function cleanupExpiredLicenses() {

  const licenses = loadLicenses();

  const now = new Date();

  let changed = false;

  for (const license of licenses) {

    if (
      new Date(license.expiresAt) < now &&
      license.status === "active"
    ) {

      license.status = "expired";

      changed = true;
    }
  }

  if (changed) {
    saveLicenses(licenses);
  }
}

// ─────────────────────────────
// EXPORTS
// ─────────────────────────────
module.exports = {

  activateSubscription,

  getLicense,

  validateLicense,

  registerDevice,

  removeDevice,

  cancelSubscription,

  cleanupExpiredLicenses
};