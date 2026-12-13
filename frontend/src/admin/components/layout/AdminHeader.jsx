import {
  useState,
  useEffect,
} from "react";

import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  Menu,
  Bell,
  LogOut,
} from "lucide-react";

import ThemeSwitch from
  "../../../components/common/ThemeSwitch.jsx";

import {
  useAdminAuth,
} from "../../auth/adminAuthContext.js";

import {
  adminWorkspaces,
} from "../../config/adminNavigation.js";

import {
  getInitials,
  HOTEL_TIMEZONE,
} from "../../utils/adminFormatters.js";

export default function AdminHeader({
  onMenuToggle,
  mobileOpen,
}) {
  const {
    admin,
    logout,
  } = useAdminAuth();

  const location = useLocation();

  const navigate = useNavigate();

  const [loggingOut, setLoggingOut] =
    useState(false);

  const [clock, setClock] =
    useState(() => new Date());

  // -------------------------------------------------------
  // HOTEL CLOCK
  // -------------------------------------------------------

  useEffect(() => {
    const timer = window.setInterval(
      () => setClock(new Date()),
      1000
    );

    return () =>
      window.clearInterval(timer);
  }, []);

  const hotelTime =
    new Intl.DateTimeFormat(
      "en-GB",
      {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: HOTEL_TIMEZONE,
      }
    ).format(clock);

  // -------------------------------------------------------
  // CURRENT WORKSPACE
  // -------------------------------------------------------

  const currentWorkspace =
    adminWorkspaces.find(
      (item) =>
        item.path !== "/admin" &&
        (
          location.pathname === item.path ||
          location.pathname.startsWith(
            `${item.path}/`
          )
        )
    )?.label || "Overview";

  // -------------------------------------------------------
  // SIGN OUT
  // -------------------------------------------------------

  async function handleLogout() {
    if (loggingOut) return;

    const confirmed =
      window.confirm(
        "Sign out of all Half Light administrator sessions?"
      );

    if (!confirmed) return;

    setLoggingOut(true);

    const result = await logout();

    navigate("/admin/login", {
      replace: true,

      state: {
        notice: result.serverRevoked

          ? "You have been signed out."

          : "Signed out locally. Server-side session revocation could not be confirmed.",
      },
    });
  }

  return (
    <header className="ha-header">
      {/* WORKSPACE NAVIGATION */}

      <div className="ha-header-leading">
        <button
          type="button"
          className="ha-icon-button ha-menu-toggle"
          onClick={onMenuToggle}
          aria-label="Toggle navigation"
          aria-expanded={mobileOpen}
          aria-controls="half-light-admin-sidebar"
        >
          <Menu size={23} />
        </button>

        <div className="ha-breadcrumb">
          <span>
            Management
          </span>

          <span aria-hidden="true">
            /
          </span>

          <strong>
            {currentWorkspace}
          </strong>
        </div>
      </div>

      {/* ADMIN CONTROLS */}

      <div className="ha-header-actions">

        {/* HOTEL TIME */}

        <div className="ha-hotel-clock">
          <strong>
            {hotelTime}
          </strong>

          <small>
            Hotel time · SLST
          </small>
        </div>

        {/* DAYLIGHT / AFTERGLOW */}

        <ThemeSwitch />

        {/* COMMUNICATIONS */}

        <Link
          to="/admin/communications"
          className="ha-icon-button"
          aria-label="Open communications"
          title="Communications"
        >
          <Bell
            size={20}
            strokeWidth={1.7}
          />
        </Link>

        <div className="ha-header-divider" />

        {/* ADMIN PROFILE */}

        <Link
          to="/admin/settings"
          className="ha-admin-profile"
          aria-label="Administrator settings"
        >
          <span className="ha-avatar">
            {getInitials(admin?.name)}
          </span>

          <span className="ha-profile-text">
            <strong>
              {admin?.name || "Administrator"}
            </strong>

            <small>
              Administrator
            </small>
          </span>
        </Link>

        {/* SIGN OUT */}

        <button
          type="button"
          className="ha-icon-button"
          onClick={handleLogout}
          disabled={loggingOut}
          aria-label="Sign out"
          title="Sign out"
        >
          <LogOut size={19} />
        </button>
      </div>
    </header>
  );
}