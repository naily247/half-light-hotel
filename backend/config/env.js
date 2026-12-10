import dotenv from "dotenv";
import { fileURLToPath } from "node:url";

// Always load the backend environment file,
// regardless of the current terminal directory.
dotenv.config({
  path: fileURLToPath(new URL("../.env", import.meta.url)),
});

const readRequired = (name) => {
  const value = process.env[name];

  if (typeof value !== "string" || !value.trim()) {
    throw new Error(
      `Missing required environment variable: ${name}`
    );
  }

  return value.trim();
};

const readPort = () => {
  const value = process.env.PORT ?? "5000";

  if (!/^\d+$/.test(value)) {
    throw new Error("PORT must be a valid integer.");
  }

  const port = Number(value);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be between 1 and 65535.");
  }

  return port;
};

const readNodeEnv = () => {
  const value = process.env.NODE_ENV ?? "development";

  const allowed = [
    "development",
    "test",
    "production",
  ];

  if (!allowed.includes(value)) {
    throw new Error(
      "NODE_ENV must be development, test, or production."
    );
  }

  return value;
};

const readMongoUri = () => {
  const uri = readRequired("MONGO_URI");

  if (
    !uri.startsWith("mongodb://") &&
    !uri.startsWith("mongodb+srv://")
  ) {
    throw new Error(
      "MONGO_URI must be a valid MongoDB connection URI."
    );
  }

  return uri;
};

const readJwtSecret = () => {
  const secret = readRequired("JWT_SECRET");

  const placeholders = [
    "your_jwt_secret",
    "change_me",
    "changeme",
    "secret",
    "replace_with_a_secure_random_secret",
  ];

  if (
    secret.length < 32 ||
    placeholders.includes(secret.toLowerCase())
  ) {
    throw new Error(
      "JWT_SECRET must be a strong secret of at least 32 characters."
    );
  }

  return secret;
};

const readClientOrigins = (nodeEnv) => {
  const value =
    process.env.CLIENT_ORIGINS ??
    (nodeEnv === "production"
      ? ""
      : "http://localhost:5173,http://127.0.0.1:5173");

  const origins = value
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (origins.length === 0) {
    throw new Error(
      "At least one CLIENT_ORIGINS value is required."
    );
  }

  for (const origin of origins) {
    let url;

    try {
      url = new URL(origin);
    } catch {
      throw new Error("CLIENT_ORIGINS contains an invalid URL.");
    }

    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.origin !== origin
    ) {
      throw new Error(
        "CLIENT_ORIGINS must contain valid HTTP or HTTPS origins without paths or trailing slashes."
      );
    }

    if (
      nodeEnv === "production" &&
      url.protocol !== "https:"
    ) {
      throw new Error(
        "Production client origins must use HTTPS."
      );
    }
  }

  return Object.freeze([...new Set(origins)]);
};

const nodeEnv = readNodeEnv();

const env = Object.freeze({
  NODE_ENV: nodeEnv,
  PORT: readPort(),

  MONGO_URI: readMongoUri(),
  JWT_SECRET: readJwtSecret(),

  CLIENT_ORIGINS: readClientOrigins(nodeEnv),

  HOTEL_TIMEZONE: "Asia/Colombo",
  HOTEL_CURRENCY: "LKR",

  IS_DEVELOPMENT: nodeEnv === "development",
  IS_TEST: nodeEnv === "test",
  IS_PRODUCTION: nodeEnv === "production",
});

export default env;
