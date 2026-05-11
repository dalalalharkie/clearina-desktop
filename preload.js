const { contextBridge, ipcRenderer } = require("electron");

// ─────────────────────────────
// CLEARINA API
// ─────────────────────────────
contextBridge.exposeInMainWorld("clearina", {

  // ─────────────────────────────
  // SCAN
  // ─────────────────────────────
  startScan: () =>
    ipcRenderer.invoke("scan:start"),

  startClean: () =>
    ipcRenderer.invoke("cleanup:run"),

  getSystemInfo: () =>
    ipcRenderer.invoke("system:info"),

  // ─────────────────────────────
  // AUTH
  // ─────────────────────────────
  signup: (data) =>
    ipcRenderer.invoke("auth:signup", data),

  signin: (data) =>
    ipcRenderer.invoke("auth:signin", data),

  // ─────────────────────────────
  // LICENSE
  // ─────────────────────────────
  validateLicense: (licenseKey) =>
    ipcRenderer.invoke(
      "license:validate",
      licenseKey
    ),

  getLicense: (userId) =>
    ipcRenderer.invoke(
      "license:get",
      userId
    ),

  // ─────────────────────────────
  // PAYMENT
  // ─────────────────────────────
  createCheckout: (data) =>
    ipcRenderer.invoke(
      "payment:createCheckout",
      data
    ),

  // ─────────────────────────────
  // EVENTS
  // ─────────────────────────────
  onScanProgress: (callback) =>
    ipcRenderer.on(
      "scan:progress",
      (_, data) => callback(data)
    ),

  onCleanProgress: (callback) =>
    ipcRenderer.on(
      "cleanup:progress",
      (_, data) => callback(data)
    )
});

// ─────────────────────────────
// WINDOW CONTROLS
// ─────────────────────────────
contextBridge.exposeInMainWorld(
  "windowControls",
  {

    minimize: () =>
      ipcRenderer.send("window:minimize"),

    maximize: () =>
      ipcRenderer.send("window:maximize"),

    close: () =>
      ipcRenderer.send("window:close")
  }
);