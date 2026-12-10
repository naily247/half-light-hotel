
import { Link } from "react-router-dom";

import { ArrowUpRight } from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "motion/react";

import offersBrandIdentity from "../../assets/images/offers/offers-brand-identity.png";

import "../../styles/offersShowcase.css";

/* =========================================================
   HALF LIGHT V2

   OFFERS & ESCAPES
   ========================================================= */

const EDITORIAL_EASE = [0.22, 1, 0.36, 1];

export default function OffersShowcase() {
  const reducedMotion = useReducedMotion();

  const entranceVariants = {
    hidden: {
      opacity: 0,
      y: reducedMotion ? 0 : 20,
    },

    visible: {
      opacity: 1,
      y: 0,

      transition: {
        duration: reducedMotion ? 0 : 0.85,
        ease: EDITORIAL_EASE,
      },
    },
  };

  const artworkVariants = {
    hidden: {
      opacity: 0,
      y: reducedMotion ? 0 : 30,
      scale: reducedMotion ? 1 : 0.97,
    },

    visible: {
      opacity: 1,
      y: 0,
      scale: 1,

      transition: {
        duration: reducedMotion ? 0 : 1.15,
        ease: EDITORIAL_EASE,
      },
    },
  };

  return (
    <section
      id="offers"
      className="hl-offers"
      aria-labelledby="hl-offers-title"
    >
      <div className="site-container hl-offers__container">

        {/* ===============================================
            SECTION METADATA
            =============================================== */}

        <header className="hl-offers__topline">

          <span className="hl-offers__eyebrow">
            06 / Offers & Escapes
          </span>

          <span className="hl-offers__topline-note">
            Beyond the expected
          </span>

        </header>

        {/* ===============================================
            EDITORIAL COMPOSITION
            =============================================== */}

        <motion.div
          className="hl-offers__composition"
          initial={reducedMotion ? false : "hidden"}
          whileInView="visible"
          viewport={{
            once: true,
            amount: 0.2,
          }}
        >

          {/* =============================================
              LEFT — HALF LIGHT BRAND IDENTITY
              ============================================= */}

          <motion.div
            className="hl-offers__artwork"
            variants={artworkVariants}
          >

            <div className="hl-offers__artwork-stage">

              <motion.img
                src={offersBrandIdentity}
                alt="Half Light branded leather luggage tag and curated offers card in petrol teal, champagne gold and coral, featuring Ahungalla, Galle, Sri Lanka"

                className="hl-offers__brand-image"

                loading="lazy"
                decoding="async"
                draggable={false}

                whileHover={
                  reducedMotion
                    ? undefined
                    : {
                        y: -6,
                        rotate: -1.5,
                        scale: 1.015,
                      }
                }

                transition={{
                  duration: reducedMotion ? 0 : 0.65,
                  ease: EDITORIAL_EASE,
                }}
              />

            </div>

            <div
              className="hl-offers__artwork-caption"
              aria-hidden="true"
            >

              <span className="hl-offers__caption-line" />

              <span>
                The Half Light Collection
              </span>

              <span className="hl-offers__caption-line" />

            </div>

          </motion.div>

          {/* =============================================
              RIGHT — EDITORIAL CONTENT
              ============================================= */}

          <motion.div
            className="hl-offers__content"
            variants={entranceVariants}
          >

            <span className="hl-offers__content-label">
              The art of getting away
            </span>

            <h2 id="hl-offers-title">
              An invitation
              <br />
              <em>to escape.</em>
            </h2>

            <p className="hl-offers__description">
              Discover exclusive offers,
              thoughtfully curated packages
              and more ways to experience
              Half Light.
            </p>

            <p className="hl-offers__secondary-copy">
              Whether it is a spontaneous coastal
              retreat or something worth celebrating,
              make your time by the sea entirely yours.
            </p>

            <Link
              to="/offers"
              className="hl-offers__action"
            >

              <span>
                Discover offers & packages
              </span>

              <ArrowUpRight
                size={19}
                strokeWidth={1.5}
                aria-hidden="true"
              />

            </Link>

            <div className="hl-offers__location">

              <span
                className="hl-offers__location-dot"
                aria-hidden="true"
              />

              <span>
                Ahungalla, Galle · Sri Lanka
              </span>

            </div>

          </motion.div>

        </motion.div>

      </div>
    </section>
  );
}
