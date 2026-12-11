import {
  useEffect,
  useState,
} from "react";

import {
  Outlet,
  useLocation,
} from "react-router-dom";

import AdminSidebar from
  "../components/layout/AdminSidebar.jsx";

import AdminHeader from
  "../components/layout/AdminHeader.jsx";

export default function AdminLayout() {
  const [mobileOpen, setMobileOpen] =
    useState(false);

  const location = useLocation();

  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: "instant",
    });
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return;

    function handleKey(event) {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    }

    function handleResize() {
      if (window.innerWidth > 1050) {
        setMobileOpen(false);
      }
    }

    window.addEventListener(
      "keydown",
      handleKey
    );

    window.addEventListener(
      "resize",
      handleResize
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKey
      );

      window.removeEventListener(
        "resize",
        handleResize
      );
    };
  }, [mobileOpen]);

  return (
    <div className="hl-admin ha-shell">
      <a
        href="#admin-content"
        className="hl-skip-link"
        onClick={(event) => {
          const content =
            document.getElementById("admin-content");

          if (!content) return;

          event.preventDefault();
          content.focus();
        }}
      >
        Skip to workspace
      </a>

      {mobileOpen && (
        <button
          type="button"
          className="ha-sidebar-overlay"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <AdminSidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <div className="ha-main">
        <AdminHeader
          mobileOpen={mobileOpen}
          onMenuToggle={() =>
            setMobileOpen(
              (previous) => !previous
            )
          }
        />

        <main
          id="admin-content"
          className="ha-content"
          tabIndex={-1}
        >
          <Outlet />
        </main>

        <footer className="ha-main-footer">
          <span>Half Light Hotel</span>

          <span>
            Property Management System
          </span>
        </footer>
      </div>
    </div>
  );
}