
import { Link } from "react-router-dom";
import { ArrowUpRight, ArrowUp } from "lucide-react";

import "../../styles/footer.css";

const exploreLinks = [
  { label: "Rooms & Suites", to: "/rooms" },
  { label: "Dining", to: "/dining" },
  { label: "Facilities", to: "/facilities" },
  { label: "Gatherings", to: "/events" },
];

const hotelLinks = [
  { label: "Our Story", to: "/about" },
  { label: "Gallery", to: "/gallery" },
  { label: "Contact", to: "/contact" },
];

export default function Footer() {
  const scrollToTop = () => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    window.scrollTo({
      top: 0,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <footer className="hl-footer">
      <div className="hl-footer__inner site-container">
        <div className="hl-footer__topline">
          <span>THE FINAL NOTE — HALF LIGHT</span>
          <span>HOTEL · DINING · GATHERINGS</span>
        </div>

        <div className="hl-footer__top">
          <div className="hl-footer__intro">
            <span className="hl-footer__eyebrow">
              THE ART OF SLOWING DOWN
            </span>

            <h2>
              Stay a little
              <br />
              <em>longer.</em>
            </h2>

            <p>
              A considered escape in the heart of the city.
              Come for a moment. Stay for the feeling.
            </p>

            <Link to="/booking" className="hl-footer__booking">
              <span>PLAN YOUR STAY</span>
              <ArrowUpRight
                size={17}
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </Link>
          </div>

          <nav
            className="hl-footer__navigation"
            aria-label="Footer navigation"
          >
            <div className="hl-footer__column">
              <span className="hl-footer__column-title">
                EXPLORE
              </span>

              {exploreLinks.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="hl-footer__nav-link"
                >
                  <span>{item.label}</span>
                  <ArrowUpRight
                    size={14}
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>

            <div className="hl-footer__column">
              <span className="hl-footer__column-title">
                HALF LIGHT
              </span>

              {hotelLinks.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="hl-footer__nav-link"
                >
                  <span>{item.label}</span>
                  <ArrowUpRight
                    size={14}
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>

            <div className="hl-footer__column hl-footer__contact">
              <span className="hl-footer__column-title">
                GET IN TOUCH
              </span>

              <p className="hl-footer__location">
                Sri Lanka
              </p>

              <Link
                to="/contact"
                className="hl-footer__nav-link"
              >
                <span>Contact the hotel</span>
                <ArrowUpRight
                  size={14}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </Link>

              <p className="hl-footer__contact-note">
                Reservations, private gatherings,
                <br />
                and everything in between.
              </p>
            </div>
          </nav>
        </div>

        <div className="hl-footer__signature">
          <div className="hl-footer__brand" aria-label="Half Light">
            <span className="hl-footer__brand-half">
              HALF
            </span>
            <span className="hl-footer__brand-light">
              LIGHT
            </span>
          </div>
        </div>

        <div className="hl-footer__bottom">
          <div className="hl-footer__identity">
            <span>
              © {new Date().getFullYear()} HALF LIGHT
            </span>

            <span className="hl-footer__separator">
              /
            </span>

            <span>
              HOTEL · DINING · GATHERINGS
            </span>
          </div>

          <div className="hl-footer__bottom-right">
            <span className="hl-footer__closing">
              BETWEEN THE RUSH AND THE QUIET.
            </span>

            <button
              type="button"
              onClick={scrollToTop}
              className="hl-footer__back-top"
              aria-label="Back to top"
            >
              <span>BACK TO TOP</span>

              <span className="hl-footer__back-top-icon">
                <ArrowUp
                  size={16}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
