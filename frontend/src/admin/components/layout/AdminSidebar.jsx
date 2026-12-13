import {
  NavLink,
  Link,
} from "react-router-dom";

import {
  ArrowUpRight,
  X,
} from "lucide-react";

import {
  adminNavigation,
} from "../../config/adminNavigation.js";

import brand from
  "../../../assets/images/branding/half-light-brand-lockup.png";

export default function AdminSidebar({
  mobileOpen,
  onClose,
}) {
  return (
    <aside
      id="half-light-admin-sidebar"

      className={[
        "ha-sidebar",

        mobileOpen
          ? "ha-sidebar--open"
          : "",
      ].join(" ")}
    >
      {/* BRAND IDENTITY */}

      <div className="ha-sidebar-brand">
        <Link
          to="/admin"
          onClick={onClose}
          aria-label="Half Light admin overview"
        >
          <img
            src={brand}
            alt="Half Light"
          />
        </Link>

        <button
          type="button"
          className="ha-sidebar-close"
          onClick={onClose}
          aria-label="Close navigation"
        >
          <X size={20} />
        </button>

        <span>
          Property management
        </span>
      </div>

      {/* PROPERTY INFORMATION */}

      <div className="ha-property-label">
        <span className="ha-property-monogram">
          HL
        </span>

        <div>
          <strong>
            Half Light Hotel
          </strong>

          <small>
            Ahungalla · Sri Lanka
          </small>
        </div>
      </div>

      {/* NAVIGATION GROUPS */}

      <nav
        className="ha-navigation"
        aria-label="Administration"
      >
        {adminNavigation.map((group) => (
          <section
            key={group.label}
            className="ha-nav-group"
          >
            <p>{group.label}</p>

            {group.items.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}

                  end={
                    item.path === "/admin"
                  }

                  onClick={onClose}

                  className={({ isActive }) =>
                    [
                      "ha-nav-link",

                      isActive
                        ? "ha-nav-link--active"
                        : "",
                    ].join(" ")
                  }
                >
                  <Icon
                    size={18}
                    strokeWidth={1.7}
                  />

                  <span>
                    {item.label}
                  </span>
                </NavLink>
              );
            })}
          </section>
        ))}
      </nav>

      {/* RETURN TO GUEST WEBSITE */}

      <div className="ha-sidebar-footer">
        <Link to="/">
          <span>
            Guest website
          </span>

          <ArrowUpRight size={16} />
        </Link>

        <small>
          Half Light · Management Console
        </small>
      </div>
    </aside>
  );
}