const API_BASE = (
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api"
).replace(/\/+$/, "");

const STORAGE_KEY = "half-light-admin-session";

let accessToken = null;

// ---------------------------------------------------------
// API ERROR
// ---------------------------------------------------------

export class AdminApiError extends Error {
  constructor(message, status = 0, code = null) {
    super(message);

    this.name = "AdminApiError";
    this.status = status;
    this.code = code;
  }
}

// ---------------------------------------------------------
// SESSION STORAGE
// ---------------------------------------------------------

export function getStoredToken() {
  try {
    return sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setAccessToken(token) {
  accessToken = token || null;

  try {
    if (accessToken) {
      sessionStorage.setItem(
        STORAGE_KEY,
        accessToken
      );
    } else {
      sessionStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // The current session can still use memory.
  }
}

// ---------------------------------------------------------
// CENTRAL API REQUEST
// ---------------------------------------------------------

export async function adminRequest(
  path,
  {
    method = "GET",
    body,
    query,
    signal,
    authenticated = true,
    expireSessionOnUnauthorized = true,
  } = {}
) {
  if (
    typeof path !== "string" ||
    !path.startsWith("/") ||
    path.startsWith("//") ||
    path.includes("://")
  ) {
    throw new AdminApiError(
      "Invalid API path"
    );
  }

  const url = new URL(`${API_BASE}${path}`);

  if (query) {
    Object.entries(query).forEach(
      ([key, value]) => {
        if (
          value !== undefined &&
          value !== null &&
          value !== ""
        ) {
          url.searchParams.set(
            key,
            String(value)
          );
        }
      }
    );
  }

  const requestToken = accessToken;

  const headers = {
    Accept: "application/json",
  };

  if (body !== undefined) {
    headers["Content-Type"] =
      "application/json";
  }

  if (authenticated && requestToken) {
    headers.Authorization =
      `Bearer ${requestToken}`;
  }

  let response;

  try {
    response = await fetch(url, {
      method,
      headers,
      signal,
      cache: "no-store",

      ...(body !== undefined
        ? {
            body: JSON.stringify(body),
          }
        : {}),
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw error;
    }

    throw new AdminApiError(
      "Unable to connect to Half Light. Check your connection and try again."
    );
  }

  const data = await response
    .json()
    .catch(() => null);

  // Only expire the session if the failed request
  // belongs to the currently active access token.

  if (
    response.status === 401 &&
    authenticated &&
    expireSessionOnUnauthorized &&
    requestToken &&
    requestToken === accessToken
  ) {
    setAccessToken(null);

    window.dispatchEvent(
      new Event("half-light:session-expired")
    );
  }

  if (
    !response.ok ||
    data?.success === false
  ) {
    throw new AdminApiError(
      data?.message ||
        `Request failed (${response.status})`,

      response.status,

      data?.code
    );
  }

  if (!data) {
    throw new AdminApiError(
      "The server returned an invalid response.",
      response.status
    );
  }

  return data;
}

// ---------------------------------------------------------
// REQUEST METHODS
// ---------------------------------------------------------

export const adminApi = {
  get: (path, query, options = {}) =>
    adminRequest(path, {
      ...options,
      query,
    }),

  post: (path, body, options = {}) =>
    adminRequest(path, {
      ...options,
      method: "POST",
      body,
    }),

  put: (path, body, options = {}) =>
    adminRequest(path, {
      ...options,
      method: "PUT",
      body,
    }),

  patch: (path, body, options = {}) =>
    adminRequest(path, {
      ...options,
      method: "PATCH",
      body,
    }),

  delete: (path, options = {}) =>
    adminRequest(path, {
      ...options,
      method: "DELETE",
    }),
};