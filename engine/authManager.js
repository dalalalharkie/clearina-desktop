const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");

// ─────────────────────────────
// DATABASE
// ─────────────────────────────
const dataDir = path.join(__dirname, "..", "database");

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const usersFile = path.join(dataDir, "users.json");

// create file if not exists
if (!fs.existsSync(usersFile)) {
  fs.writeFileSync(
    usersFile,
    JSON.stringify([], null, 2)
  );
}

// ─────────────────────────────
// HELPERS
// ─────────────────────────────
function loadUsers() {

  try {

    const raw = fs.readFileSync(
      usersFile,
      "utf8"
    );

    return JSON.parse(raw);

  } catch (err) {

    console.error("User load error:", err);

    return [];
  }
}

function saveUsers(users) {

  fs.writeFileSync(
    usersFile,
    JSON.stringify(users, null, 2)
  );
}

// ─────────────────────────────
// SIGNUP
// ─────────────────────────────
async function signup(email, password, name) {

  if (!email || !password) {
    throw new Error("Missing credentials");
  }

  const users = loadUsers();

  const existing = users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase()
  );

  if (existing) {
    throw new Error("Email already exists");
  }

  const hashedPassword = await bcrypt.hash(
    password,
    12
  );

  const user = {

    id: crypto.randomUUID(),

    email: email.toLowerCase(),

    password: hashedPassword,

    name: name || "User",

    role: "customer",

    createdAt: new Date().toISOString(),

    lastLogin: null
  };

  users.push(user);

  saveUsers(users);

  // never expose password
  const safeUser = { ...user };
  delete safeUser.password;

  return safeUser;
}

// ─────────────────────────────
// SIGNIN
// ─────────────────────────────
async function signin(email, password) {

  const users = loadUsers();

  const user = users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase()
  );

  if (!user) {
    throw new Error("Invalid email or password");
  }

  const validPassword =
    await bcrypt.compare(
      password,
      user.password
    );

  if (!validPassword) {
    throw new Error("Invalid email or password");
  }

  user.lastLogin = new Date().toISOString();

  saveUsers(users);

  const safeUser = { ...user };

  delete safeUser.password;

  return safeUser;
}

// ─────────────────────────────
// GET USER
// ─────────────────────────────
async function getUser(userId) {

  const users = loadUsers();

  const user = users.find(
    (u) => u.id === userId
  );

  if (!user) {
    throw new Error("User not found");
  }

  const safeUser = { ...user };

  delete safeUser.password;

  return safeUser;
}

// ─────────────────────────────
// DELETE USER
// ─────────────────────────────
async function deleteUser(userId) {

  const users = loadUsers();

  const filtered = users.filter(
    (u) => u.id !== userId
  );

  saveUsers(filtered);

  return true;
}

// ─────────────────────────────
// UPDATE USER
// ─────────────────────────────
async function updateUser(
  userId,
  updates
) {

  const users = loadUsers();

  const user = users.find(
    (u) => u.id === userId
  );

  if (!user) {
    throw new Error("User not found");
  }

  if (updates.name) {
    user.name = updates.name;
  }

  if (updates.email) {
    user.email =
      updates.email.toLowerCase();
  }

  saveUsers(users);

  const safeUser = { ...user };

  delete safeUser.password;

  return safeUser;
}

// ─────────────────────────────
// EXPORTS
// ─────────────────────────────
module.exports = {

  signup,

  signin,

  getUser,

  deleteUser,

  updateUser
};