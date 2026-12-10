import mongoose from "mongoose";
import { setTimeout as delay } from "node:timers/promises";

import env from "./env.js";

// ---------------------------------------------------------
// DATABASE CONNECTION CONFIGURATION
// ---------------------------------------------------------

const MAX_CONNECTION_ATTEMPTS = 3;
const INITIAL_RETRY_DELAY_MS = 2000;

const connectionOptions = {
  serverSelectionTimeoutMS: 10000,
  connectTimeoutMS: 10000,
  heartbeatFrequencyMS: 5000,
  maxPoolSize: 10,
  minPoolSize: 0,
};

let listenersRegistered = false;

// ---------------------------------------------------------
// DATABASE CONNECTION EVENTS
// ---------------------------------------------------------

const registerConnectionListeners = () => {
  if (listenersRegistered) {
    return;
  }

  listenersRegistered = true;

  mongoose.connection.on("connected", () => {
    console.log("[Database] Connection established.");
  });

  mongoose.connection.on("disconnected", () => {
    console.warn("[Database] Connection unavailable.");
  });

  mongoose.connection.on("reconnected", () => {
    console.log("[Database] Connection restored.");
  });

  mongoose.connection.on("error", (error) => {
    console.error(
      "[Database] Connection error:",
      error.name
    );
  });

  mongoose.connection.on("close", () => {
    console.log("[Database] Connection closed.");
  });
};

// ---------------------------------------------------------
// DATABASE CONNECTION
// ---------------------------------------------------------

const connectDB = async ({ signal } = {}) => {
  registerConnectionListeners();

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  let lastError;

  for (
    let attempt = 1;
    attempt <= MAX_CONNECTION_ATTEMPTS;
    attempt++
  ) {
    signal?.throwIfAborted();

    try {
      console.log(
        `[Database] Connecting (${attempt}/${MAX_CONNECTION_ATTEMPTS})...`
      );

      await mongoose.connect(
        env.MONGO_URI,
        connectionOptions
      );

      signal?.throwIfAborted();

      console.log(
        `[Database] MongoDB connected: ${mongoose.connection.host}`
      );

      return mongoose.connection;

    } catch (error) {
      if (signal?.aborted) {
        throw error;
      }

      lastError = error;

      console.error(
        `[Database] Attempt ${attempt} failed: ${error.name}`
      );

      if (attempt < MAX_CONNECTION_ATTEMPTS) {
        const retryDelay =
          INITIAL_RETRY_DELAY_MS *
          Math.pow(2, attempt - 1);

        console.log(
          `[Database] Retrying in ${retryDelay / 1000} seconds...`
        );

        await delay(
          retryDelay,
          undefined,
          { signal }
        );
      }
    }
  }

  throw new Error(
    "Unable to establish a MongoDB connection.",
    { cause: lastError }
  );
};

// ---------------------------------------------------------
// DATABASE CONNECTION STATE
// ---------------------------------------------------------

export const isDatabaseConnected = () => {
  return mongoose.connection.readyState === 1;
};

// ---------------------------------------------------------
// DATABASE DISCONNECTION
// ---------------------------------------------------------

export const disconnectDB = async () => {
  if (mongoose.connection.readyState === 0) {
    return;
  }

  await mongoose.disconnect();

  console.log(
    "[Database] MongoDB disconnected successfully."
  );
};

export default connectDB;
