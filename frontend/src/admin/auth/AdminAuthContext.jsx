import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  AdminAuthContext,
} from "./adminAuthContext.js";

import {
  adminApi,
  getStoredToken,
  setAccessToken,
} from "../api/adminApi.js";

import {
  ADMIN_ENDPOINTS as API,
} from "../api/adminEndpoints.js";

export default function AdminAuthProvider({
  children,
}) {
  const [admin, setAdmin] = useState(null);

  const [status, setStatus] =
    useState("loading");

  const [sessionError, setSessionError] =
    useState("");

  // -------------------------------------------------------
  // CLEAR SESSION
  // -------------------------------------------------------

  const clearSession = useCallback(() => {
    setAccessToken(null);

    setAdmin(null);

    setStatus("anonymous");
  }, []);

  // -------------------------------------------------------
  // ACCEPT AUTHENTICATED SESSION
  // -------------------------------------------------------

  const acceptSession = useCallback((data) => {
    if (
      !data?.token ||
      !data.admin ||
      data.admin.role !== "admin" ||
      data.admin.isActive === false
    ) {
      throw new Error(
        "A valid administrator session is required."
      );
    }

    setAccessToken(data.token);

    setAdmin(data.admin);

    setSessionError("");

    setStatus("authenticated");
  }, []);

  // -------------------------------------------------------
  // RESTORE EXISTING SESSION
  // -------------------------------------------------------

  const restoreSession = useCallback(
    async (signal) => {
      setStatus("loading");

      setSessionError("");

      const token = getStoredToken();

      if (!token) {
        clearSession();
        return;
      }

      setAccessToken(token);

      try {
        const response = await adminApi.get(
          API.auth.profile,

          undefined,

          { signal }
        );

        if (signal?.aborted) {
          return;
        }

        if (
          response.data?.role !== "admin" ||
          response.data?.isActive === false
        ) {
          clearSession();
          return;
        }

        setAdmin(response.data);

        setStatus("authenticated");

      } catch (error) {
        if (
          error.name === "AbortError" ||
          signal?.aborted
        ) {
          return;
        }

        if (
          [401, 403].includes(error.status)
        ) {
          clearSession();

        } else {
          setSessionError(error.message);

          setStatus("unavailable");
        }
      }
    },
    [clearSession]
  );

  // -------------------------------------------------------
  // SESSION INITIALIZATION
  // -------------------------------------------------------

  useEffect(() => {
    const controller =
      new AbortController();

    function handleExpired() {
      clearSession();

      setSessionError(
        "Your session has expired. Please sign in again."
      );
    }

    window.addEventListener(
      "half-light:session-expired",
      handleExpired
    );

    queueMicrotask(() => {
      if (!controller.signal.aborted) {
        void restoreSession(controller.signal);
      }
    });

    return () => {
      controller.abort();

      window.removeEventListener(
        "half-light:session-expired",
        handleExpired
      );
    };
  }, [restoreSession, clearSession]);

  // -------------------------------------------------------
  // ADMIN LOGIN
  // -------------------------------------------------------

  async function login(email, password) {
    const response = await adminApi.post(
      API.auth.login,

      {
        email: email.trim(),
        password,
      },

      {
        authenticated: false,
      }
    );

    acceptSession(response.data);

    return response.data.admin;
  }

  // -------------------------------------------------------
  // ADMIN LOGOUT
  // -------------------------------------------------------

  async function logout() {
    try {
      await adminApi.post(
        API.auth.logout,
        {}
      );

    } catch {
      clearSession();

      return {
        serverRevoked: false,
      };
    }

    clearSession();

    return {
      serverRevoked: true,
    };
  }

  // -------------------------------------------------------
  // CHANGE PASSWORD
  // -------------------------------------------------------

  async function changePassword(
    currentPassword,
    newPassword
  ) {
    const response = await adminApi.put(
      API.auth.changePassword,

      {
        currentPassword,
        newPassword,
      },

      {
        expireSessionOnUnauthorized: false,
      }
    );

    acceptSession(response.data);

    return response;
  }

  // -------------------------------------------------------
  // CONTEXT PROVIDER
  // -------------------------------------------------------

  return (
    <AdminAuthContext.Provider
      value={{
        admin,

        status,

        sessionError,

        isAuthenticated:
          status === "authenticated",

        login,

        logout,

        changePassword,

        restoreSession,

        clearSession,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}