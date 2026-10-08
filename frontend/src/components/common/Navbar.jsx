
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu } from "lucide-react";

import "../../styles/navbar.css";

function Navbar() {
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(
    () => window.scrollY > 40
  );

  const isHomePage = pathname === "/";

  // Only the homepage uses the transparent navbar
  // when the user is at the top of the page.
  const useSolidNavbar = !isHomePage || scrolled;

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [pathname]);

  return (
    <header
      className={`site-navbar ${
        useSolidNavbar ? "site-navbar--scrolled" : ""
      }`}
    >
      <div className="site-navbar__inner site-container">
        <Link
          to="/"
          className="site-navbar__brand"
          aria-label="Half Light home"
        >
          HALF LIGHT
        </Link>

        <nav
          className="site-navbar__nav"
          aria-label="Main navigation"
        >
          <Link to="/rooms">Stay</Link>
          <Link to="/dining">Eat & Drink</Link>
          <Link to="/events">Gather</Link>
          <Link to="/facilities">Explore</Link>
          <Link to="/about">About</Link>
        </nav>

        <div className="site-navbar__actions">
          <Link
            to="/booking"
            className="site-navbar__booking"
          >
            Book a stay
          </Link>

          <button
            className="site-navbar__menu"
            type="button"
            aria-label="Open navigation menu"
          >
            <Menu size={22} strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
