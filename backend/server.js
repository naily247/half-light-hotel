import env from "./config/env.js";

import createApp from "./app.js";

import connectDB, {
  disconnectDB,
} from "./config/db.js";

// ---------------------------------------------------------
// SERVER LIFECYCLE STATE
// ---------------------------------------------------------

const SHUTDOWN_TIMEOUT_MS = 15000;

const startupController = new AbortController();

let server = null;
let startupPromise = null;
let isShuttingDown = false;

// ---------------------------------------------------------
// CLOSE HTTP SERVER
// ---------------------------------------------------------

const closeHTTPServer = async () => {
  if (!server || !server.listening) {
    return;
  }

  await new Promise((resolve, reject) => {
    server.close((error) => {
      if (error) {
        return reject(error);
      }

      return resolve();
    });
  });

  console.log("[Shutdown] HTTP server closed.");
};

// ---------------------------------------------------------
// GRACEFUL SHUTDOWN
// ---------------------------------------------------------

const shutdown = async (
  reason,
  exitCode = 0
) => {
  if (isShuttingDown) {
    return;
  }

  isShuttingDown = true;

  console.log("");
  console.log("----------------------------------------");
  console.log("HALF LIGHT — SERVER SHUTDOWN");
  console.log("----------------------------------------");
  console.log(`[Shutdown] Reason: ${reason}`);

  startupController.abort();

  const forceShutdownTimer = setTimeout(() => {
    console.error(
      "[Shutdown] Graceful shutdown deadline exceeded."
    );

    server?.closeAllConnections();

    process.exit(1);
  }, SHUTDOWN_TIMEOUT_MS);

  forceShutdownTimer.unref();

  let finalExitCode = exitCode;

  try {
    // Allow an interrupted startup attempt to settle.
    if (startupPromise) {
      await startupPromise.catch(() => {});
    }

    // Stop accepting requests and drain active connections.
    await closeHTTPServer();

  } catch (error) {
    finalExitCode = 1;

    console.error(
      "[Shutdown] HTTP server closure failed:",
      error.name
    );
  }

  try {
    // Close database connections after HTTP requests finish.
    await disconnectDB();

  } catch (error) {
    finalExitCode = 1;

    console.error(
      "[Shutdown] Database disconnection failed:",
      error.name
    );
  }

  clearTimeout(forceShutdownTimer);

  console.log(
    "[Shutdown] Cleanup completed."
  );

  console.log("----------------------------------------");

  process.exit(finalExitCode);
};

// ---------------------------------------------------------
// HTTP SERVER STARTUP
// ---------------------------------------------------------

const startServer = async () => {
  await connectDB({
    signal: startupController.signal,
  });

  if (isShuttingDown) {
    return;
  }

  const app = createApp();

  await new Promise((resolve, reject) => {
    server = app.listen(env.PORT);

    const onListening = () => {
      server.off("error", onStartupError);
      resolve();
    };

    const onStartupError = (error) => {
      server.off("listening", onListening);
      reject(error);
    };

    server.once("listening", onListening);
    server.once("error", onStartupError);
  });

  server.on("error", (error) => {
    console.error(
      "[Server] HTTP server error:",
      error.code || error.name
    );

    void shutdown("HTTP_SERVER_ERROR", 1);
  });

  if (isShuttingDown) {
    return;
  }

  console.log("----------------------------------------");
  console.log("HALF LIGHT — BACKEND API");
  console.log("----------------------------------------");

  console.log(`Environment: ${env.NODE_ENV}`);
  console.log(`Port: ${env.PORT}`);
  console.log(`Timezone: ${env.HOTEL_TIMEZONE}`);
  console.log(`Currency: ${env.HOTEL_CURRENCY}`);

  console.log(
    `API: http://localhost:${env.PORT}/api`
  );

  console.log(
    `Health: http://localhost:${env.PORT}/api/health`
  );

  console.log(
    `Readiness: http://localhost:${env.PORT}/api/ready`
  );

  console.log("----------------------------------------");
};

// ---------------------------------------------------------
// PROCESS SIGNAL HANDLING
// ---------------------------------------------------------

process.once("SIGINT", () => {
  void shutdown("SIGINT");
});

process.once("SIGTERM", () => {
  void shutdown("SIGTERM");
});

// ---------------------------------------------------------
// START APPLICATION
// ---------------------------------------------------------

startupPromise = startServer();

startupPromise.catch((error) => {
  if (isShuttingDown) {
    return;
  }

  if (error.code === "EADDRINUSE") {
    console.error(
      `[Server] Port ${env.PORT} is already in use.`
    );

  } else if (error.code === "EACCES") {
    console.error(
      `[Server] Permission denied for port ${env.PORT}.`
    );

  } else {
    console.error(
      "[Server] Unable to start the Half Light API."
    );
  }

  void shutdown("STARTUP_FAILURE", 1);
});
