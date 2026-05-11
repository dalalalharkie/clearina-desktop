const { app, BrowserWindow, ipcMain, Menu } = require("electron");
const path = require("path");
const express = require("express");
const jwt = require("jsonwebtoken");
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);

require("dotenv").config();

// ─────────────────────────────
// ENGINES
// ─────────────────────────────
const scanEngine = require("./engine/scanEngine");
const cleanupEngine = require("./engine/cleanupEngine");
const systemMonitor = require("./engine/systemMonitor");
const authManager = require("./engine/authManager");
const licenseManager = require("./engine/licenseManager");

// ─────────────────────────────
// GLOBALS
// ─────────────────────────────
let mainWindow;
let expressServer;
let expressApp;

// ─────────────────────────────
// SAAS PLANS
// ─────────────────────────────
const PLANS = {
  pro: {
    name: "Clearina Professional",
    price: 80.34,
    devices: 3,
    durationMonths: 12
  },

  premium: {
    name: "Clearina Premium",
    price: 89.95,
    devices: 5,
    durationMonths: 12
  },

  royal: {
    name: "Clearina Royal",
    price: 163.60,
    devices: 5,
    durationMonths: 24
  }
};

// ─────────────────────────────
// EXPRESS SERVER
// ─────────────────────────────
function setupExpressServer() {

  expressApp = express();

  const PORT = process.env.PORT || 5000;

  // ─────────────────────────────
  // STRIPE WEBHOOK
  // MUST BE BEFORE express.json()
  // ─────────────────────────────
  expressApp.post(
    "/api/payment/webhook",
    express.raw({ type: "application/json" }),

    async (req, res) => {

      let event;

      try {

        event = stripe.webhooks.constructEvent(
          req.body,
          req.headers["stripe-signature"],
          process.env.STRIPE_WEBHOOK_SECRET
        );

      } catch (err) {

        console.error("Webhook signature error:", err.message);

        return res.status(400).send(`Webhook Error: ${err.message}`);
      }

      try {

        // ─────────────────────────────
        // PAYMENT SUCCESS
        // ─────────────────────────────
        if (event.type === "checkout.session.completed") {

          const session = event.data.object;

          await licenseManager.activateSubscription({
            userId: session.metadata.userId,
            planId: session.metadata.planId,
            devicesAllowed: Number(session.metadata.devices),
            stripeSubscriptionId: session.payment_intent,
            status: "active"
          });

          console.log("Subscription activated");
        }

        // ─────────────────────────────
        // SUBSCRIPTION CANCELED
        // ─────────────────────────────
        if (event.type === "customer.subscription.deleted") {

          const subscription = event.data.object;

          await licenseManager.cancelSubscription(
            subscription.id
          );

          console.log("Subscription canceled");
        }

        res.json({ received: true });

      } catch (err) {

        console.error("Webhook processing error:", err);

        res.status(500).json({
          success: false,
          error: err.message
        });
      }
    }
  );

  // ─────────────────────────────
  // JSON BODY PARSER
  // MUST COME AFTER WEBHOOK
  // ─────────────────────────────
  expressApp.use(express.json());

  // ─────────────────────────────
  // AUTH ROUTES
  // ─────────────────────────────

  expressApp.post("/api/auth/signup", async (req, res) => {

    try {

      const { email, password, name } = req.body;

      const user = await authManager.signup(
        email,
        password,
        name
      );

      const token = jwt.sign(
        { userId: user.id },
        process.env.JWT_SECRET,
        { expiresIn: "30d" }
      );

      res.json({
        success: true,
        token,
        user
      });

    } catch (err) {

      res.status(400).json({
        success: false,
        error: err.message
      });
    }
  });

  expressApp.post("/api/auth/signin", async (req, res) => {

    try {

      const { email, password } = req.body;

      const user = await authManager.signin(
        email,
        password
      );

      const token = jwt.sign(
        { userId: user.id },
        process.env.JWT_SECRET,
        { expiresIn: "30d" }
      );

      res.json({
        success: true,
        token,
        user
      });

    } catch (err) {

      res.status(400).json({
        success: false,
        error: err.message
      });
    }
  });

  // ─────────────────────────────
  // STRIPE CHECKOUT
  // ─────────────────────────────
  expressApp.post("/api/payment/checkout", async (req, res) => {

    try {

      const { planId, userId } = req.body;

      const plan = PLANS[planId];

      if (!plan) {
        throw new Error("Invalid plan selected");
      }

      const session = await stripe.checkout.sessions.create({

        payment_method_types: ["card"],

        mode: "payment",

        line_items: [
          {
            price_data: {

              currency: "usd",

              product_data: {
                name: plan.name
              },

              unit_amount: Math.round(plan.price * 100)
            },

            quantity: 1
          }
        ],

        metadata: {
          userId,
          planId,
          devices: plan.devices
        },

        success_url:
          "https://yourdomain.com/payment-success",

        cancel_url:
          "https://yourdomain.com/payment-cancel"
      });

      res.json({
        success: true,
        url: session.url
      });

    } catch (err) {

      console.error(err);

      res.status(400).json({
        success: false,
        error: err.message
      });
    }
  });

  // ─────────────────────────────
  // LICENSE ROUTES
  // ─────────────────────────────

  expressApp.get("/api/license/:userId", async (req, res) => {

    try {

      const license = await licenseManager.getLicense(
        req.params.userId
      );

      res.json({
        success: true,
        license
      });

    } catch (err) {

      res.status(400).json({
        success: false,
        error: err.message
      });
    }
  });

  expressApp.post("/api/license/validate", async (req, res) => {

    try {

      const { licenseKey } = req.body;

      const valid =
        await licenseManager.validateLicense(
          licenseKey
        );

      res.json({
        success: true,
        valid
      });

    } catch (err) {

      res.status(400).json({
        success: false,
        error: err.message
      });
    }
  });

  // ─────────────────────────────
  // SYSTEM ROUTE
  // ─────────────────────────────
  expressApp.get("/api/system/info", async (req, res) => {

    try {

      const info =
        await systemMonitor.getSystemInfo();

      res.json({
        success: true,
        info
      });

    } catch (err) {

      res.status(500).json({
        success: false
      });
    }
  });

  // ─────────────────────────────
  // START EXPRESS SERVER
  // ─────────────────────────────
  expressServer = expressApp.listen(PORT, () => {

    console.log(
      `Clearina SaaS server running on port ${PORT}`
    );
  });
}

// ─────────────────────────────
// ELECTRON WINDOW
// ─────────────────────────────
function createWindow() {

  mainWindow = new BrowserWindow({

    width: 1200,
    height: 800,

    frame: false,

    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  Menu.setApplicationMenu(null);

  mainWindow.loadFile(
    path.join(__dirname, "ui", "index.html")
  );
}

// ─────────────────────────────
// APP READY
// ─────────────────────────────
app.whenReady().then(() => {

  setupExpressServer();

  createWindow();

  app.on("activate", () => {

    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// ─────────────────────────────
// APP CLOSE
// ─────────────────────────────
app.on("window-all-closed", () => {

  if (expressServer) {
    expressServer.close();
  }

  if (process.platform !== "darwin") {
    app.quit();
  }
});

// ─────────────────────────────
// WINDOW CONTROLS
// ─────────────────────────────
ipcMain.on("window:minimize", () => {
  mainWindow?.minimize();
});

ipcMain.on("window:maximize", () => {

  if (!mainWindow) return;

  if (mainWindow.isMaximized()) {
    mainWindow.unmaximize();
  } else {
    mainWindow.maximize();
  }
});

ipcMain.on("window:close", () => {
  mainWindow?.close();
});

// ─────────────────────────────
// AUTH IPC
// ─────────────────────────────
ipcMain.handle(
  "auth:signup",
  async (_, data) => {

    return await authManager.signup(
      data.email,
      data.password,
      data.name
    );
  }
);

ipcMain.handle(
  "auth:signin",
  async (_, data) => {

    return await authManager.signin(
      data.email,
      data.password
    );
  }
);

// ─────────────────────────────
// LICENSE IPC
// ─────────────────────────────
ipcMain.handle(
  "license:validate",
  async (_, licenseKey) => {

    return await licenseManager.validateLicense(
      licenseKey
    );
  }
);

ipcMain.handle(
  "license:get",
  async (_, userId) => {

    return await licenseManager.getLicense(
      userId
    );
  }
);

// ─────────────────────────────
// PAYMENT IPC
// ─────────────────────────────
ipcMain.handle(
  "payment:createCheckout",
  async (_, data) => {

    const { planId, userId } = data;

    const plan = PLANS[planId];

    if (!plan) {
      throw new Error("Invalid plan");
    }

    const session =
      await stripe.checkout.sessions.create({

        payment_method_types: ["card"],

        mode: "payment",

        line_items: [
          {
            price_data: {
              currency: "usd",

              product_data: {
                name: plan.name
              },

              unit_amount:
                Math.round(plan.price * 100)
            },

            quantity: 1
          }
        ],

        metadata: {
          userId,
          planId,
          devices: plan.devices
        },

        success_url:
          "https://yourdomain.com/success",

        cancel_url:
          "https://yourdomain.com/cancel"
      });

    return {
      url: session.url
    };
  }
);

// ─────────────────────────────
// ENGINE IPC
// ─────────────────────────────
ipcMain.handle("scan:start", async (event) => {

  return await scanEngine.runFullScan((data) => {

    event.sender.send(
      "scan:progress",
      data
    );
  });
});

ipcMain.handle("cleanup:run", async (event) => {

  return await cleanupEngine.runCleanup((data) => {

    event.sender.send(
      "cleanup:progress",
      data
    );
  });
});

ipcMain.handle("system:info", async () => {

  return await systemMonitor.getSystemInfo();
});