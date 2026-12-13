import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import {
  useAdminAuth,
} from "./adminAuthContext.js";

import {
  AdminLoading,
  AdminError,
} from "../components/ui/AdminUI.jsx";

export default function ProtectedAdminRoute() {
  const {
    status,
    sessionError,
    restoreSession,
    clearSession,
  } = useAdminAuth();

  const location = useLocation();

  // -------------------------------------------------------
  // SESSION VALIDATION
  // -------------------------------------------------------

  if (status === "loading") {
    return (
      <div className="hl-admin hl-admin-session">
        <AdminLoading
          text="Verifying your session…"
        />
      </div>
    );
  }

  // -------------------------------------------------------
  // SERVER / NETWORK UNAVAILABLE
  // -------------------------------------------------------

  if (status === "unavailable") {
    return (
      <div className="hl-admin hl-admin-session">
        <AdminError
          message={sessionError}
          onRetry={() => restoreSession()}
        />

        <button
          type="button"
          className="ha-button ha-button--secondary"
          onClick={clearSession}
        >
          Return to sign in
        </button>
      </div>
    );
  }

  // -------------------------------------------------------
  // UNAUTHENTICATED USER
  // -------------------------------------------------------

  if (status !== "authenticated") {
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{
          from:
            location.pathname +
            location.search,
        }}
      />
    );
  }

  // -------------------------------------------------------
  // AUTHENTICATED ADMINISTRATOR
  // -------------------------------------------------------

  return <Outlet />;
}