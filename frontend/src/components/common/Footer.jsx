
import {
  useId,
  useRef,
} from "react";

import { Link } from "react-router-dom";

import {
  ArrowUpRight,
  ArrowUp,
  MapPin,
} from "lucide-react";

import {
  motion,
  useScroll,
  useTransform,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from "motion/react";

import "../../styles/footer.css";

/* =========================================================
   HALF LIGHT V2

   THE LAST TIDE
   Interactive editorial footer
   ========================================================= */

const exploreLinks = [
  { label: "Rooms & Suites", to: "/rooms" },
  { label: "Dining", to: "/dining" },
  {
    label: "Facilities & Experiences",
    to: "/facilities",
  },
  {
    label: "Gatherings & Events",
    to: "/events",
  },
  {
    label: "Offers & Escapes",
    to: "/offers",
  },
];

const hotelLinks = [
  { label: "Our Story", to: "/about" },
  { label: "Gallery", to: "/gallery" },
  { label: "Contact Us", to: "/contact" },
];

const EDITORIAL_EASE = [0.22, 1, 0.36, 1];

const WAVE_COUNT = 12;

/* =========================================================
   FOOTER NAVIGATION COLUMN
   ========================================================= */

function FooterColumn({ title, links }) {
  return (
    <div className="hl-footer__column">

      <h3 className="hl-footer__column-title">
        {title}
      </h3>

      <ul className="hl-footer__link-list">

        {links.map((item) => (
          <li key={item.to}>

            <Link
              to={item.to}
              className="hl-footer__nav-link"
            >
              <span>{item.label}</span>

              <ArrowUpRight
                size={15}
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </Link>

          </li>
        ))}

      </ul>

    </div>
  );
}

/* =========================================================
   THE LAST TIDE

   Lightweight, scroll-responsive coastal artwork.

   - Theme-aware sun and moon
   - Pointer-controlled metallic reflection
   - Responsive ocean linework
   - No canvas or WebGL
   - No continuous animation loops
   ========================================================= */

function FooterSignature() {
  const sceneRef = useRef(null);

  const reducedMotion = useReducedMotion();

  const uniqueId = useId().replace(/:/g, "");

  const ids = {
    metal: `footer-metal-${uniqueId}`,
    moonMask: `footer-moon-${uniqueId}`,
    horizonClip: `footer-horizon-${uniqueId}`,
    wordmarkClip: `footer-wordmark-${uniqueId}`,
    reflection: `footer-reflection-${uniqueId}`,
    wavesClip: `footer-waves-${uniqueId}`,
    reflectionFade: `footer-fade-${uniqueId}`,
  };

  /* =======================================================
     SCROLL-RESPONSIVE CELESTIAL REVEAL
     ======================================================= */

  const { scrollYProgress } = useScroll({
    target: sceneRef,

    offset: [
      "start end",
      "center center",
    ],
  });

  const celestialY = useTransform(
    scrollYProgress,
    [0, 1],
    [78, 0]
  );

  const celestialOpacity = useTransform(
    scrollYProgress,
    [0, 0.6, 1],
    [0.35, 0.9, 1]
  );

  const wordmarkY = useTransform(
    scrollYProgress,
    [0, 1],
    [20, 0]
  );

  /* =======================================================
     POINTER POSITION

     Motion values avoid React state updates
     for every pointer movement.
     ======================================================= */

  const pointerX = useMotionValue(700);
  const pointerY = useMotionValue(290);

  const reflectionStrength =
    useMotionValue(0.35);

  const waveMovement =
    useMotionValue(0);

  const smoothX = useSpring(pointerX, {
    stiffness: 115,
    damping: 28,
    mass: 0.65,
  });

  const smoothY = useSpring(pointerY, {
    stiffness: 115,
    damping: 28,
    mass: 0.65,
  });

  const smoothReflection = useSpring(
    reflectionStrength,
    {
      stiffness: 100,
      damping: 26,
    }
  );

  const smoothWaves = useSpring(
    waveMovement,
    {
      stiffness: 65,
      damping: 20,
    }
  );

  /* =======================================================
     POINTER INTERACTIONS
     ======================================================= */

  const handlePointerMove = (event) => {
    if (
      reducedMotion ||
      event.pointerType === "touch"
    ) {
      return;
    }

    const bounds =
      sceneRef.current?.getBoundingClientRect();

    if (!bounds?.width || !bounds.height) {
      return;
    }

    const localX = Math.min(
      1,
      Math.max(
        0,
        (event.clientX - bounds.left) /
          bounds.width
      )
    );

    const localY = Math.min(
      1,
      Math.max(
        0,
        (event.clientY - bounds.top) /
          bounds.height
      )
    );

    pointerX.set(localX * 1400);
    pointerY.set(localY * 420);

    reflectionStrength.set(1);

    waveMovement.set(
      (localX - 0.5) * 38
    );
  };

  const resetPointer = () => {
    pointerX.set(700);
    pointerY.set(290);

    reflectionStrength.set(0.35);

    waveMovement.set(0);
  };

  return (
    <div className="hl-footer__signature">

      {/* ===============================================
          SIGNATURE METADATA
          =============================================== */}

      <div className="hl-footer__signature-top">

        <span>
          Where light meets the tide
        </span>

        <span className="hl-footer__signature-hint">
          <span
            className="hl-footer__interaction-dot"
            aria-hidden="true"
          />

          <span className="hl-footer__day-text">
            Follow the sunlight
          </span>

          <span className="hl-footer__night-text">
            Follow the moonlight
          </span>
        </span>

      </div>

      {/* ===============================================
          INTERACTIVE ARTWORK
          =============================================== */}

      <div
        ref={sceneRef}

        className="hl-footer__scene"

        onPointerMove={handlePointerMove}
        onPointerLeave={resetPointer}
        onPointerCancel={resetPointer}
      >

        <svg
          className="hl-footer__scene-svg"

          viewBox="0 0 1400 420"

          xmlns="http://www.w3.org/2000/svg"

          role="img"

          aria-label="Half Light signature artwork featuring a coastal horizon, celestial light and ocean waves"
        >

          {/* ===========================================
              SVG DEFINITIONS
              =========================================== */}

          <defs>

            <linearGradient
              id={ids.metal}
              x1="0%"
              y1="0%"
              x2="85%"
              y2="100%"
            >
              <stop
                offset="0%"
                stopColor="#FFF1C6"
              />

              <stop
                offset="32%"
                stopColor="#E5C28A"
              />

              <stop
                offset="65%"
                stopColor="#BA8850"
              />

              <stop
                offset="100%"
                stopColor="#98603A"
              />
            </linearGradient>

            {/* Crescent moon silhouette */}

            <mask
              id={ids.moonMask}
              maskUnits="userSpaceOnUse"
              x="0"
              y="0"
              width="1400"
              height="420"
            >
              <rect
                width="1400"
                height="420"
                fill="white"
              />

              <circle
                cx="741"
                cy="83"
                r="79"
                fill="black"
              />
            </mask>

            {/* Celestial elements remain above horizon */}

            <clipPath id={ids.horizonClip}>
              <rect
                x="0"
                y="0"
                width="1400"
                height="158"
              />
            </clipPath>

            {/* Typography reflection mask */}

            <clipPath id={ids.wordmarkClip}>

              <text
                x="700"
                y="342"

                textAnchor="middle"

                textLength="1370"

                lengthAdjust="spacingAndGlyphs"

                className="hl-footer__svg-wordmark"
              >
                HALF LIGHT
              </text>

            </clipPath>

            {/* Restrict wave artwork to ocean area */}

            <clipPath id={ids.wavesClip}>
              <rect
                x="0"
                y="159"
                width="1400"
                height="191"
              />
            </clipPath>

            <radialGradient
              id={ids.reflection}
            >
              <stop
                offset="0%"
                stopColor="#FFF3CE"
              />

              <stop
                offset="25%"
                stopColor="#F0D59C"
              />

              <stop
                offset="52%"
                stopColor="#D5A66A"
              />

              <stop
                offset="78%"
                stopColor="#A76E41"
                stopOpacity="0.75"
              />

              <stop
                offset="100%"
                stopColor="#A76E41"
                stopOpacity="0"
              />
            </radialGradient>

            <linearGradient
              id={ids.reflectionFade}
              x1="0%"
              y1="0%"
              x2="0%"
              y2="100%"
            >
              <stop
                offset="0%"
                stopColor="#E5C28A"
                stopOpacity="0.32"
              />

              <stop
                offset="100%"
                stopColor="#E5C28A"
                stopOpacity="0"
              />
            </linearGradient>

          </defs>

          {/* ===========================================
              CELESTIAL ARTWORK
              =========================================== */}

          <g
            clipPath={`url(#${ids.horizonClip})`}
          >

            <motion.g
              style={{
                y: reducedMotion
                  ? 0
                  : celestialY,

                opacity: reducedMotion
                  ? 1
                  : celestialOpacity,
              }}
            >

              {/* Fine orbital detailing */}

              <circle
                cx="700"
                cy="104"
                r="105"

                className="hl-footer__orbit"
              />

              <circle
                cx="700"
                cy="104"
                r="120"

                className="hl-footer__orbit hl-footer__orbit--outer"
              />

              {/* DAYLIGHT — SUN */}

              <g className="hl-footer__sun">

                <circle
                  cx="700"
                  cy="104"
                  r="82"

                  fill={`url(#${ids.metal})`}
                />

                <circle
                  cx="700"
                  cy="104"
                  r="72"

                  fill="none"

                  stroke="#FFF1C6"
                  strokeWidth="0.65"

                  opacity="0.55"
                />

              </g>

              {/* AFTERGLOW — CRESCENT MOON */}

              <g className="hl-footer__moon">

                <circle
                  cx="700"
                  cy="104"
                  r="82"

                  fill={`url(#${ids.metal})`}

                  mask={`url(#${ids.moonMask})`}
                />

              </g>

            </motion.g>

          </g>

          {/* ===========================================
              COASTAL HORIZON
              =========================================== */}

          <line
            x1="0"
            y1="158"
            x2="1400"
            y2="158"

            className="hl-footer__horizon-line"
          />

          {/* ===========================================
              WATER REFLECTION
              =========================================== */}

          <g
            clipPath={`url(#${ids.wavesClip})`}
          >

            {Array.from(
              { length: 15 },
              (_, index) => {
                const width =
                  18 + index * 7;

                const y =
                  165 + index * 8;

                return (
                  <line
                    key={index}

                    x1={700 - width}
                    y1={y}
                    x2={700 + width}
                    y2={y}

                    stroke={`url(#${ids.reflectionFade})`}

                    strokeWidth={
                      index % 3 === 0
                        ? 2.2
                        : 1.2
                    }

                    strokeLinecap="round"

                    opacity={
                      0.9 - index * 0.04
                    }
                  />
                );
              }
            )}

          </g>

          {/* ===========================================
              POINTER-RESPONSIVE WAVE LINEWORK
              =========================================== */}

          <g
            clipPath={`url(#${ids.wavesClip})`}
          >

            <motion.g
              style={{
                x: reducedMotion
                  ? 0
                  : smoothWaves,
              }}
            >

              {Array.from(
                { length: WAVE_COUNT },
                (_, index) => {
                  const y =
                    170 + index * 14;

                  const amplitude =
                    3 + index * 0.45;

                  return (
                    <path
                      key={index}

                      d={`
                        M -100 ${y}

                        C 80 ${y - amplitude},
                          230 ${y + amplitude},
                          400 ${y}

                        S 720 ${y - amplitude},
                          900 ${y}

                        S 1240 ${y + amplitude},
                          1500 ${y}
                      `}

                      className="hl-footer__wave"

                      opacity={
                        0.24 - index * 0.012
                      }
                    />
                  );
                }
              )}

            </motion.g>

          </g>

          {/* ===========================================
              LIVING WORDMARK
              =========================================== */}

          <motion.g
            style={{
              y: reducedMotion
                ? 0
                : wordmarkY,
            }}
          >

            {/* Base typography */}

            <text
              x="700"
              y="342"

              textAnchor="middle"

              textLength="1370"

              lengthAdjust="spacingAndGlyphs"

              className="hl-footer__svg-wordmark"
            >
              HALF LIGHT
            </text>

            {/* Metallic reflection confined to letters */}

            <g
              clipPath={`url(#${ids.wordmarkClip})`}
            >

              <motion.ellipse
                cx={
                  reducedMotion
                    ? 700
                    : smoothX
                }

                cy={
                  reducedMotion
                    ? 290
                    : smoothY
                }

                rx="300"
                ry="210"

                fill={`url(#${ids.reflection})`}

                style={{
                  opacity: reducedMotion
                    ? 0.3
                    : smoothReflection,
                }}
              />

              {/* Fine coastal engraving within letters */}

              <g className="hl-footer__wordmark-engraving">

                {Array.from(
                  { length: 7 },
                  (_, index) => {
                    const y =
                      260 + index * 12;

                    return (
                      <path
                        key={index}

                        d={`
                          M 0 ${y}

                          Q 350 ${y - 14}
                            700 ${y}

                          T 1400 ${y}
                        `}
                      />
                    );
                  }
                )}

              </g>

            </g>

          </motion.g>

        </svg>

      </div>

      {/* ===============================================
          CLOSING SIGNATURE
          =============================================== */}

      <div className="hl-footer__signature-bottom">

        <span>
          Sri Lanka
        </span>

        <p>
          Until we meet <em>by the sea.</em>
        </p>

        <span>
          Indian Ocean
        </span>

      </div>

    </div>
  );
}

/* =========================================================
   MAIN FOOTER
   ========================================================= */

export default function Footer() {
  const reducedMotion = useReducedMotion();

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,

      behavior:
        reducedMotion
          ? "instant"
          : "smooth",
    });
  };

  return (
    <footer className="hl-footer">

      <div className="site-container hl-footer__inner">

        {/* =============================================
            TOP EDITORIAL RULE
            ============================================= */}

        <div className="hl-footer__topline">

          <span>
            The final note — Half Light
          </span>

          <span>
            Ahungalla · Sri Lanka
          </span>

        </div>

        {/* =============================================
            FUNCTIONAL FOOTER CONTENT
            ============================================= */}

        <motion.div
          className="hl-footer__top"

          initial={
            reducedMotion
              ? false
              : {
                  opacity: 0.6,
                  y: 18,
                }
          }

          whileInView={{
            opacity: 1,
            y: 0,
          }}

          viewport={{
            once: true,
            amount: 0.15,
          }}

          transition={{
            duration:
              reducedMotion ? 0 : 0.8,

            ease: EDITORIAL_EASE,
          }}
        >

          {/* ===========================================
              EDITORIAL INTRODUCTION
              =========================================== */}

          <div className="hl-footer__intro">

            <span className="hl-footer__eyebrow">
              Until the next tide
            </span>

            <h2>
              Stay a little
              <br />
              <em>longer.</em>
            </h2>

            <p>
              Come for the coast.
              Stay for the feeling.
              Discover a different rhythm of life
              on Sri Lanka&apos;s southwest shores.
            </p>

            <Link
              to="/booking"
              className="hl-footer__booking"
            >

              <span>
                Plan your stay
              </span>

              <ArrowUpRight
                size={19}
                strokeWidth={1.5}
                aria-hidden="true"
              />

            </Link>

          </div>

          {/* ===========================================
              NAVIGATION
              =========================================== */}

          <nav
            className="hl-footer__navigation"
            aria-label="Footer navigation"
          >

            <FooterColumn
              title="Discover"
              links={exploreLinks}
            />

            <FooterColumn
              title="Half Light"
              links={hotelLinks}
            />

            {/* =========================================
                LOCATION AND CONTACT
                ========================================= */}

            <div className="hl-footer__column hl-footer__contact">

              <h3 className="hl-footer__column-title">
                Find us by the sea
              </h3>

              <div className="hl-footer__address">

                <MapPin
                  size={17}
                  strokeWidth={1.4}
                  aria-hidden="true"
                />

                <address>

                  <strong>
                    Half Light
                  </strong>

                  <span>
                    Ahungalla, Galle
                  </span>

                  <span>
                    Southern Province
                  </span>

                  <span>
                    Sri Lanka
                  </span>

                </address>

              </div>

              <a
                href="https://www.google.com/maps/search/?api=1&query=Ahungalla%2C%20Galle%2C%20Sri%20Lanka"

                target="_blank"

                rel="noopener noreferrer"

                className="hl-footer__nav-link hl-footer__directions"
              >

                <span>
                  Explore the area
                </span>

                <ArrowUpRight
                  size={15}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />

              </a>

              <Link
                to="/contact"
                className="hl-footer__nav-link"
              >

                <span>
                  Contact the hotel
                </span>

                <ArrowUpRight
                  size={15}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />

              </Link>

              <p className="hl-footer__contact-note">
                Reservations, celebrations
                and everything in between.
              </p>

            </div>

          </nav>

        </motion.div>

        {/* =============================================
            INTERACTIVE COASTAL SIGNATURE
            ============================================= */}

        <FooterSignature />

        {/* =============================================
            BOTTOM BAR
            ============================================= */}

        <div className="hl-footer__bottom">

          <div className="hl-footer__identity">

            <span>
              © {new Date().getFullYear()} Half Light
            </span>

            <span
              className="hl-footer__separator"
              aria-hidden="true"
            >
              /
            </span>

            <span>
              Ahungalla, Sri Lanka
            </span>

          </div>

          <div className="hl-footer__bottom-right">

            <span className="hl-footer__closing">
              A place to find your own rhythm.
            </span>

            <button
              type="button"

              onClick={scrollToTop}

              className="hl-footer__back-top"

              aria-label="Back to top"
            >

              <span>
                Back to top
              </span>

              <span className="hl-footer__back-top-icon">

                <ArrowUp
                  size={18}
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
