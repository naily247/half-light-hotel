import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Link,
  useLocation,
} from "react-router-dom";

import {
  ArrowUpRight,
  ChevronDown,
  Menu,
  X,
} from "lucide-react";

import {
  navigation,
  reservationNavigation,
} from "../../data/navigation.js";

import MegaMenu from "./MegaMenu.jsx";
import ThemeSwitch from "./ThemeSwitch.jsx";
import { Fragment } from "react";

import "../../styles/navbar.css";

const allNavigation = [
  ...navigation,
  reservationNavigation,
];

export default function Navbar() {
  const location = useLocation();

  const headerRef = useRef(null);
  const menuTriggerRef = useRef(null);
  const groupTriggers = useRef({});

  const [scrolled, setScrolled] = useState(
    () => window.scrollY > 40
  );

  const [activeMenu, setActiveMenu] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isHomePage = location.pathname === "/";

  const useSolidNavbar =
    !isHomePage ||
    scrolled ||
    Boolean(activeMenu) ||
    mobileOpen;

  function closeMenus() {
    setActiveMenu(null);
    setMobileOpen(false);
  }

  function toggleMenu(id) {
    setActiveMenu((current) =>
      current === id ? null : id
    );
  }

  function toggleMobileNavigation() {
    setActiveMenu(null);
    setMobileOpen((current) => !current);
  }

  /* ----------------------------------------
     Header scroll state
  ---------------------------------------- */

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 40);
    }

    handleScroll();

    window.addEventListener(
      "scroll",
      handleScroll,
      { passive: true }
    );

    return () => {
      window.removeEventListener(
        "scroll",
        handleScroll
      );
    };
  }, []);

  /* ----------------------------------------
     Outside click and keyboard dismissal
  ---------------------------------------- */

  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        headerRef.current &&
        !headerRef.current.contains(event.target)
      ) {
        closeMenus();
      }
    }

    function handleEscape(event) {
      if (event.key !== "Escape") return;

      if (activeMenu) {
        groupTriggers.current[activeMenu]?.focus();

        setActiveMenu(null);
        return;
      }

      if (mobileOpen) {
        menuTriggerRef.current?.focus();

        setMobileOpen(false);
      }
    }

    document.addEventListener(
      "pointerdown",
      handleOutsideClick
    );

    document.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      document.removeEventListener(
        "pointerdown",
        handleOutsideClick
      );

      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, [activeMenu, mobileOpen]);

  /* ----------------------------------------
     Responsive breakpoint reset
  ---------------------------------------- */

  useEffect(() => {
    const mediaQuery = window.matchMedia(
      "(min-width: 1100px)"
    );

    function handleBreakpointChange() {
      closeMenus();
    }

    mediaQuery.addEventListener(
      "change",
      handleBreakpointChange
    );

    return () => {
      mediaQuery.removeEventListener(
        "change",
        handleBreakpointChange
      );
    };
  }, []);

  /* ----------------------------------------
     Focus management
  ---------------------------------------- */

  function handleHeaderBlur(event) {
    if (
      event.relatedTarget &&
      !headerRef.current?.contains(event.relatedTarget)
    ) {
      closeMenus();
    }
  }

  return (
    <header
      ref={headerRef}
      onBlur={handleHeaderBlur}
      className={[
        "site-navbar",
        useSolidNavbar
          ? "site-navbar--scrolled"
          : "site-navbar--transparent",
        mobileOpen
          ? "site-navbar--mobile-open"
          : "",
      ].join(" ")}
    >
      <div className="site-navbar__inner site-container">

        {/* Brand */}

        <Link
          to="/"
          className="site-navbar__brand"
          onClick={closeMenus}
          aria-label="Half Light home"
        >
          <img
            src="/brand/half-light-logo.png"
            alt="Half Light"
            className="site-navbar__logo"
            width="84"
            height="84"
            decoding="async"
          />
        </Link>

        {/* Main navigation */}

        <nav
          id="hl-main-navigation"
          aria-label="Main navigation"
          className={[
            "site-navbar__nav",
            mobileOpen ? "is-mobile-open" : "",
          ].join(" ")}
        >
          <div className="site-navbar__mobile-intro">
            <span>Discover Half Light</span>

            <p>
              Life along <em>the coast.</em>
            </p>
          </div>

          {allNavigation.map((group) => {
            const isOpen = activeMenu === group.id;
            const isReserve = group.id === "reserve";

return (
  <Fragment key={group.id}>

    {isReserve && (
      <div className="site-navbar__theme-desktop">
        <ThemeSwitch />
      </div>
    )}

    <div
      className={[
        "site-navbar__group",
        isReserve
          ? "site-navbar__group--reserve"
          : "",
      ].join(" ")}
    >
                <button
                  ref={(element) => {
                    groupTriggers.current[group.id] =
                      element;
                  }}
                  type="button"
                  className={[
                    "site-navbar__nav-trigger",
                    isOpen ? "is-active" : "",
                    isReserve
                      ? "site-navbar__reserve-trigger"
                      : "",
                  ].join(" ")}
                  aria-expanded={isOpen}
                  aria-controls={`hl-menu-${group.id}`}
                  onClick={() => toggleMenu(group.id)}
                >
                  <span className="site-navbar__chapter">
                    {isReserve ? "07" : group.number}
                  </span>

                  <span>{group.label}</span>

                  {isReserve ? (
                    <ArrowUpRight
                      size={18}
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  ) : (
                    <ChevronDown
                      size={13}
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  )}
                </button>

                <div
                  id={`hl-menu-${group.id}`}
                  className="site-navbar__panel"
                  hidden={!isOpen}
                >
                  {isOpen && (
                    <MegaMenu
                      key={group.id}
                      group={group}
                      onNavigate={closeMenus}
                    />
                  )}
                </div>
              </div>
              </Fragment>
            );
          })}
        </nav>

        {/* Mobile controls */}

        <div className="site-navbar__mobile-actions">

  <ThemeSwitch />
          <Link
            to="/#reservation"
            className="site-navbar__quick-booking"
            onClick={closeMenus}
          >
            <span>Book a stay</span>

            <ArrowUpRight
              size={15}
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </Link>

          <button
            ref={menuTriggerRef}
            type="button"
            className="site-navbar__menu"
            aria-label={
              mobileOpen
                ? "Close navigation"
                : "Open navigation"
            }
            aria-expanded={mobileOpen}
            aria-controls="hl-main-navigation"
            onClick={toggleMobileNavigation}
          >
            {mobileOpen ? (
              <X
                size={25}
                strokeWidth={1.5}
                aria-hidden="true"
              />
            ) : (
              <Menu
                size={25}
                strokeWidth={1.5}
                aria-hidden="true"
              />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}