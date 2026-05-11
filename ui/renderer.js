// ─────────────────────────────
// STATE
// ─────────────────────────────
const state = {
  lastScan: null,
  scanning: false,
  cleaning: false,
  scanResults: {},
  currentPage: "health"
};

let scanListenerAttached = false;

// ─────────────────────────────
// PAGE ROUTER
// ─────────────────────────────
function navigateTo(page) {
  state.currentPage = page;
  
  // Update active nav item
  document.querySelectorAll(".nav-item").forEach(item => {
    item.classList.remove("active");
  });
  document.querySelector(`[data-page="${page}"]`).classList.add("active");
  
  // Render page
  switch (page) {
    case "health":
      renderHealthPage();
      break;
    case "cleaning":
      renderCleaningPage();
      break;
    case "drivers":
      renderDriversPage();
      break;
    case "software":
      renderSoftwarePage();
      break;
    case "cloud":
      renderCloudPage();
      break;
    case "uninstaller":
      renderUninstallerPage();
      break;
    case "duplicates":
      renderDuplicatesPage();
      break;
    case "startup":
      renderStartupPage();
      break;
    case "settings":
      renderSettingsPage();
      break;
    case "about":
      renderAboutPage();
      break;
    default:
      renderHealthPage();
  }
}

// ─────────────────────────────
// 1. HEALTH CHECK PAGE
// ─────────────────────────────
function renderHealthPage() {
  const main = document.getElementById("main-content");
  
  main.innerHTML = `
    <div class="page-header">
      <div>
        <div class="page-title">Health Check</div>
        <div class="page-subtitle">Comprehensive system health analysis</div>
      </div>
      <button id="btn-scan" class="btn-scan">
        ${state.scanning ? "🔄 Scanning..." : "📊 Start Scan"}
      </button>
    </div>
    
    <div class="health-banner">
      <div class="progress-wrap">
        <div class="progress-bar" id="progress-bar"></div>
      </div>
      <div id="scan-live" style="font-size:12px;color:#6b7280;margin-top:10px;font-family:monospace;overflow:hidden;text-overflow:ellipsis;">
        Waiting to start scan...
      </div>
    </div>
    
    <div class="categories-grid" id="categories"></div>
  `;
  
  document.getElementById("btn-scan").onclick = startScan;
  renderCategories();
}

// ─────────────────────────────
// 2. CLEANING PAGE
// ─────────────────────────────
function renderCleaningPage() {
  const main = document.getElementById("main-content");
  
  main.innerHTML = `
    <div class="page-header">
      <div>
        <div class="page-title">Custom Cleaning & Performance</div>
        <div class="page-subtitle">Choose what to clean and optimize</div>
      </div>
      <button id="btn-clean-now" class="btn-fix">🧹 Clean Now</button>
    </div>
    
    <div class="options-grid">
      <label class="checkbox-item">
        <input type="checkbox" checked id="clean-temp" />
        <span class="checkbox-label">Temporary Files</span>
        <span class="checkbox-desc">Clean temp folders and cache</span>
      </label>
      
      <label class="checkbox-item">
        <input type="checkbox" checked id="clean-cache" />
        <span class="checkbox-label">Browser Cache</span>
        <span class="checkbox-desc">Clear all browser caches</span>
      </label>
      
      <label class="checkbox-item">
        <input type="checkbox" checked id="clean-logs" />
        <span class="checkbox-label">Log Files</span>
        <span class="checkbox-desc">Remove system log files</span>
      </label>
      
      <label class="checkbox-item">
        <input type="checkbox" id="clean-recycle" />
        <span class="checkbox-label">Recycle Bin</span>
        <span class="checkbox-desc">Empty recycle bin completely</span>
      </label>
    </div>
    
    <div id="clean-progress" style="display:none;margin-top:20px;">
      <div class="progress-wrap">
        <div class="progress-bar" id="clean-bar"></div>
      </div>
      <div id="clean-live" style="font-size:12px;color:#6b7280;margin-top:10px;font-family:monospace;"></div>
    </div>
  `;
  
  document.getElementById("btn-clean-now").onclick = () => {
    document.getElementById("clean-progress").style.display = "block";
    startClean();
  };
}

// ─────────────────────────────
// 3. DRIVERS PAGE
// ─────────────────────────────
function renderDriversPage() {
  const main = document.getElementById("main-content");
  
  main.innerHTML = `
    <div class="page-header">
      <div>
        <div class="page-title">Driver Update Manager</div>
        <div class="page-subtitle">Keep your device drivers up to date</div>
      </div>
      <button id="btn-check-drivers" class="btn-scan">🔍 Check for Updates</button>
    </div>
    
    <div class="info-box">
      ℹ️ Outdated drivers can cause performance issues and security vulnerabilities. Clearina will check for available updates for all your hardware drivers.
    </div>
    
    <div id="drivers-list" style="margin-top:20px;">
      <div class="placeholder-message">
        Click "Check for Updates" to scan for outdated drivers...
      </div>
    </div>
  `;
  
  document.getElementById("btn-check-drivers").onclick = () => {
    const list = document.getElementById("drivers-list");
    list.innerHTML = `
      <div class="loader-text">Scanning for driver updates...</div>
      <div class="progress-wrap">
        <div class="progress-bar" id="driver-progress"></div>
      </div>
    `;
    
    // Simulate checking
    setTimeout(() => {
      list.innerHTML = `
        <div class="driver-item">
          <div class="driver-name">NVIDIA Graphics Driver</div>
          <div class="driver-version">Current: 456.71 → Available: 461.09</div>
          <button class="btn-small">Update</button>
        </div>
        <div class="driver-item">
          <div class="driver-name">Intel Chipset Driver</div>
          <div class="driver-version">Current: 10.1.18.7 → Available: 10.1.27.3</div>
          <button class="btn-small">Update</button>
        </div>
      `;
    }, 2000);
  };
}

// ─────────────────────────────
// 4. SOFTWARE UPDATES PAGE
// ─────────────────────────────
function renderSoftwarePage() {
  const main = document.getElementById("main-content");
  
  main.innerHTML = `
    <div class="page-header">
      <div>
        <div class="page-title">Software Update Manager</div>
        <div class="page-subtitle">Keep all your applications up to date</div>
      </div>
      <button id="btn-check-apps" class="btn-scan">🔄 Check Updates</button>
    </div>
    
    <div class="info-box">
      ℹ️ Software updates often include security patches and bug fixes. Clearina can help you stay current.
    </div>
    
    <div id="apps-list" style="margin-top:20px;">
      <div class="placeholder-message">
        Click "Check Updates" to scan installed applications...
      </div>
    </div>
  `;
  
  document.getElementById("btn-check-apps").onclick = () => {
    const list = document.getElementById("apps-list");
    list.innerHTML = `<div class="loader-text">Checking for software updates...</div>`;
    
    setTimeout(() => {
      list.innerHTML = `
        <div class="app-item">
          <div class="app-name">Google Chrome</div>
          <div class="app-version">Current: 89.0.1234 → Available: 90.0.5678</div>
          <button class="btn-small">Update</button>
        </div>
        <div class="app-item">
          <div class="app-name">7-Zip</div>
          <div class="app-version">Current: 19.00 → Available: 21.02</div>
          <button class="btn-small">Update</button>
        </div>
      `;
    }, 1500);
  };
}

// ─────────────────────────────
// 5. CLOUD STORAGE CLEANER
// ─────────────────────────────
function renderCloudPage() {
  const main = document.getElementById("main-content");
  
  main.innerHTML = `
    <div class="page-header">
      <div>
        <div class="page-title">Cloud Storage Cleaner</div>
        <div class="page-subtitle">Clean your OneDrive, Dropbox, and Google Drive</div>
      </div>
    </div>
    
    <div class="cloud-services">
      <div class="cloud-card">
        <div class="cloud-icon">☁️</div>
        <div class="cloud-name">OneDrive</div>
        <div class="cloud-status">Not connected</div>
        <button class="btn-small">Connect</button>
      </div>
      
      <div class="cloud-card">
        <div class="cloud-icon">📦</div>
        <div class="cloud-name">Dropbox</div>
        <div class="cloud-status">Not connected</div>
        <button class="btn-small">Connect</button>
      </div>
      
      <div class="cloud-card">
        <div class="cloud-icon">🔵</div>
        <div class="cloud-name">Google Drive</div>
        <div class="cloud-status">Not connected</div>
        <button class="btn-small">Connect</button>
      </div>
    </div>
    
    <div class="info-box" style="margin-top:20px;">
      ℹ️ Connect your cloud accounts to find and remove duplicate files, empty folders, and old backups.
    </div>
  `;
}

// ─────────────────────────────
// 6. APPLICATION UNINSTALLER
// ─────────────────────────────
function renderUninstallerPage() {
  const main = document.getElementById("main-content");
  
  main.innerHTML = `
    <div class="page-header">
      <div>
        <div class="page-title">Application Uninstaller</div>
        <div class="page-subtitle">Cleanly remove applications and their files</div>
      </div>
      <button id="btn-scan-apps" class="btn-scan">🔍 Scan Applications</button>
    </div>
    
    <div id="apps-grid" style="margin-top:20px;">
      <div class="placeholder-message">
        Click "Scan Applications" to list installed programs...
      </div>
    </div>
  `;
  
  document.getElementById("btn-scan-apps").onclick = () => {
    const grid = document.getElementById("apps-grid");
    grid.innerHTML = `<div class="loader-text">Scanning installed applications...</div>`;
    
    setTimeout(() => {
      grid.innerHTML = `
        <div class="app-uninstall">
          <div class="app-info">
            <strong>Visual Studio Code</strong>
            <small>v1.55.2 · 245 MB</small>
          </div>
          <button class="btn-small btn-danger">Uninstall</button>
        </div>
        <div class="app-uninstall">
          <div class="app-info">
            <strong>Node.js</strong>
            <small>v14.16.0 · 156 MB</small>
          </div>
          <button class="btn-small btn-danger">Uninstall</button>
        </div>
      `;
    }, 1500);
  };
}

// ─────────────────────────────
// 7. DUPLICATE FILE FINDER
// ─────────────────────────────
function renderDuplicatesPage() {
  const main = document.getElementById("main-content");
  
  main.innerHTML = `
    <div class="page-header">
      <div>
        <div class="page-title">Duplicate File Finder</div>
        <div class="page-subtitle">Find and remove duplicate files</div>
      </div>
      <button id="btn-find-dupes" class="btn-scan">🔍 Find Duplicates</button>
    </div>
    
    <div id="dupes-results" style="margin-top:20px;">
      <div class="placeholder-message">
        Click "Find Duplicates" to scan your system...
      </div>
    </div>
  `;
  
  document.getElementById("btn-find-dupes").onclick = () => {
    const results = document.getElementById("dupes-results");
    results.innerHTML = `
      <div class="progress-wrap">
        <div class="progress-bar" id="dupes-progress"></div>
      </div>
      <div style="margin-top:10px;font-size:12px;color:#6b7280;">Scanning for duplicates...</div>
    `;
    
    // Simulate scan
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 30;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        
        results.innerHTML = `
          <div class="duplicate-group">
            <div class="group-header">document.pdf (5.2 MB) - 3 duplicates found</div>
            <label class="checkbox-item">
              <input type="checkbox" />
              <span>Document/document.pdf (Original)</span>
            </label>
            <label class="checkbox-item">
              <input type="checkbox" checked />
              <span>Desktop/document.pdf</span>
            </label>
            <label class="checkbox-item">
              <input type="checkbox" checked />
              <span>Backup/document.pdf</span>
            </label>
          </div>
          <button class="btn-fix">Delete Selected</button>
        `;
      } else {
        document.getElementById("dupes-progress").style.width = progress + "%";
      }
    }, 200);
  };
}

// ─────────────────────────────
// 8. STARTUP PROGRAM MANAGER
// ─────────────────────────────
function renderStartupPage() {
  const main = document.getElementById("main-content");
  
  main.innerHTML = `
    <div class="page-header">
      <div>
        <div class="page-title">Startup Program Manager</div>
        <div class="page-subtitle">Control which programs run at startup</div>
      </div>
      <button id="btn-refresh-startup" class="btn-scan">🔄 Refresh</button>
    </div>
    
    <div id="startup-list" style="margin-top:20px;">
      <div class="startup-item">
        <label class="checkbox-toggle">
          <input type="checkbox" checked />
          <span class="toggle-slider"></span>
        </label>
        <div class="startup-info">
          <div class="startup-name">Windows Search</div>
          <small>Essential system service</small>
        </div>
      </div>
      
      <div class="startup-item">
        <label class="checkbox-toggle">
          <input type="checkbox" checked />
          <span class="toggle-slider"></span>
        </label>
        <div class="startup-info">
          <div class="startup-name">Dropbox</div>
          <small>Startup delay: 15 seconds</small>
        </div>
      </div>
      
      <div class="startup-item">
        <label class="checkbox-toggle">
          <input type="checkbox" />
          <span class="toggle-slider"></span>
        </label>
        <div class="startup-info">
          <div class="startup-name">Discord</div>
          <small>Startup delay: 8 seconds</small>
        </div>
      </div>
    </div>
    
    <div class="info-box" style="margin-top:20px;">
      ℹ️ Disabling unnecessary startup programs can improve boot time and system performance.
    </div>
  `;
}

// ─────────────────────────────
// SETTINGS PAGE
// ─────────────────────────────
function renderSettingsPage() {
  const main = document.getElementById("main-content");
  
  main.innerHTML = `
    <div class="page-header">
      <div class="page-title">Settings</div>
    </div>
    
    <div class="settings-group">
      <h3>General</h3>
      <label class="checkbox-item">
        <input type="checkbox" checked />
        <span class="checkbox-label">Run at startup</span>
      </label>
      <label class="checkbox-item">
        <input type="checkbox" checked />
        <span class="checkbox-label">Auto-scan on startup</span>
      </label>
    </div>
    
    <div class="settings-group">
      <h3>Notifications</h3>
      <label class="checkbox-item">
        <input type="checkbox" checked />
        <span class="checkbox-label">Enable notifications</span>
      </label>
      <label class="checkbox-item">
        <input type="checkbox" />
        <span class="checkbox-label">Notify on high disk usage</span>
      </label>
    </div>
  `;
}

// ─────────────────────────────
// ABOUT PAGE
// ─────────────────────────────
function renderAboutPage() {
  const main = document.getElementById("main-content");
  
  main.innerHTML = `
    <div class="page-header">
      <div class="page-title">About Clearina</div>
    </div>
    
    <div class="about-container" style="max-width:600px;margin-top:30px;">
      <div style="text-align:center;margin-bottom:30px;">
        <div style="font-size:60px;margin-bottom:10px;">C</div>
        <div style="font-size:24px;font-weight:600;">Clearina</div>
        <div style="color:#6b7280;margin-bottom:20px;">Clean. Faster. Smarter.</div>
        <div style="color:#6b7280;font-size:14px;">Version 1.0.0</div>
      </div>
      
      <div style="padding:20px;background:#f3f4f6;border-radius:8px;margin-bottom:20px;line-height:1.6;">
        <p>Clearina is a powerful system optimization tool designed to clean up your PC, improve performance, and maintain your system health.</p>
        <p style="margin-top:10px;">With Clearina, you can:</p>
        <ul style="margin:10px 0 0 20px;">
          <li>Remove junk files and temporary data</li>
          <li>Manage startup programs</li>
          <li>Find and remove duplicates</li>
          <li>Monitor system performance</li>
          <li>Keep drivers and software up to date</li>
        </ul>
      </div>
      
      <div style="color:#6b7280;font-size:13px;text-align:center;">
        <p>© 2024 Clearina. All rights reserved.</p>
        <p><a href="#" style="color:#3b82f6;">Privacy Policy</a> · <a href="#" style="color:#3b82f6;">Terms of Service</a></p>
      </div>
    </div>
  `;
}

// ─────────────────────────────
// CATEGORY RENDER
// ─────────────────────────────
function renderCategories() {
  const el = document.getElementById("categories");
  if (!el) return;
  
  el.innerHTML = Object.entries(state.scanResults).map(([key, val]) => {
    const icon = {
      "junkFiles": "🗑️",
      "startupPrograms": "🚀",
      "systemPerformance": "⚡",
      "diskHealth": "💾"
    }[key] || "📊";
    
    return `
      <div class="cat-card">
        <div class="cat-icon">${icon}</div>
        <div class="cat-title">${key}</div>
        <div class="cat-value">${val?.itemsFound ?? 0} issues</div>
        <div class="cat-severity ${val?.severity || "clean"}">${val?.severity || "clean"}</div>
      </div>
    `;
  }).join("");
}

// ─────────────────────────────
// RESET SCAN UI
// ─────────────────────────────
function resetScanUI() {
  const live = document.getElementById("scan-live");
  const bar = document.getElementById("progress-bar");
  
  if (live) live.textContent = "Starting scan...";
  if (bar) bar.style.width = "0%";
}

// ─────────────────────────────
// START SCAN
// ─────────────────────────────
async function startScan() {
  state.scanning = true;
  state.scanResults = {};
  renderHealthPage();
  
  resetScanUI();
  
  if (scanListenerAttached) {
    window.clearina.removeListeners("scan-progress");
  }
  scanListenerAttached = true;
  
  window.clearina.onScanProgress((data) => {
    const bar = document.getElementById("progress-bar");
    const live = document.getElementById("scan-live");
    
    if (data.status === "scanning") {
      state.scanResults[data.category] = { itemsFound: 0, severity: "info" };
      
      if (bar) bar.style.width = data.percent + "%";
      if (live) {
        live.textContent = data.currentFile ? `Scanning: ${data.currentFile}` : "Scanning...";
      }
    }
    
    if (data.status === "done") {
      state.scanResults[data.category] = data.result;
      renderCategories();
    }
    
    if (data.status === "complete") {
      state.scanning = false;
      state.lastScan = data;
      scanListenerAttached = false;
      
      renderHealthPage();
    }
  });
  
  await window.clearina.startScan();
}

// ─────────────────────────────
// START CLEAN
// ─────────────────────────────
async function startClean() {
  state.cleaning = true;
  
  window.clearina.onCleanProgress((data) => {
    const bar = document.getElementById("clean-bar");
    const live = document.getElementById("clean-live");
    
    if (data.status === "cleaning") {
      if (bar) bar.style.width = data.percent + "%";
      if (live) live.textContent = `Cleaning: ${data.file}`;
    }
    
    if (data.status === "clean_complete") {
      state.cleaning = false;
      state.scanResults = {};
      
      if (live) live.textContent = `✅ Cleaned ${data.deletedCount} files, freed ${Math.round(data.freedBytes / 1024 / 1024)} MB`;
    }
  });
  
  await window.clearina.startClean();
}

// ─────────────────────────────
// BOOT
// ─────────────────────────────
window.addEventListener("DOMContentLoaded", () => {
  // Setup nav listeners
  document.querySelectorAll(".nav-item").forEach(item => {
    item.addEventListener("click", (e) => {
      const page = e.currentTarget.getAttribute("data-page");
      navigateTo(page);
    });
  });
  
  // Pro plan button
  document.querySelector(".pro-btn").addEventListener("click", () => {
    document.getElementById("pro-modal").style.display = "flex";
  });
  
  // Modal close
  document.getElementById("modal-close").addEventListener("click", () => {
    document.getElementById("pro-modal").style.display = "none";
  });
  
  // Initial render
  renderHealthPage();
});
