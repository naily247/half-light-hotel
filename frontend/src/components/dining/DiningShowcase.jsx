import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "motion/react";

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
} from "lucide-react";

import {
  diningExperiences,
} from "../../data/diningData.js";

import "../../styles/diningShowcase.css";

/* =========================================================
   MOTION CONFIGURATION
   ========================================================= */

const REVEAL_DURATION = 0.75;

const TRANSITION_EASE = [0.22, 1, 0.36, 1];

const formatNumber = (number) =>
  String(number).padStart(2, "0");

/* =========================================================
   VENUE PHOTOGRAPHY VARIANTS

   The outgoing photograph remains underneath.
   The incoming photograph is revealed directionally.
   ========================================================= */

const venueVariants = {
  enter: (direction) => ({
    clipPath:
      direction > 0
        ? "inset(0% 0% 0% 100%)"
        : "inset(0% 100% 0% 0%)",

    zIndex: 2,
  }),

  center: {
    clipPath: "inset(0% 0% 0% 0%)",

    zIndex: 2,

    transition: {
      clipPath: {
        duration: REVEAL_DURATION,
        ease: TRANSITION_EASE,
      },
    },
  },

  exit: {
    clipPath: "inset(0% 0% 0% 0%)",

    zIndex: 1,

    opacity: 0,

    transition: {
      opacity: {
        duration: 0.01,
        delay: REVEAL_DURATION,
      },
    },
  },
};

/* =========================================================
   CULINARY PHOTOGRAPHY VARIANTS

   Controlled exit and delayed entrance.
   No rotation or excessive movement.
   ========================================================= */

const culinaryVariants = {
  enter: (direction) => ({
    opacity: 0,
    x: direction * 42,
    y: 8,
    scale: 0.96,
  }),

  center: {
    opacity: 1,
    x: 0,
    y: 0,
    scale: 1,

    transition: {
      duration: 0.53,
      delay: 0.22,
      ease: TRANSITION_EASE,
    },
  },

  exit: (direction) => ({
    opacity: 0,
    x: direction * -28,
    y: -4,
    scale: 0.98,

    transition: {
      duration: 0.22,
      ease: [0.4, 0, 1, 1],
    },
  }),
};

/* =========================================================
   EDITORIAL TYPOGRAPHY VARIANTS
   ========================================================= */

const copyVariants = {
  enter: {},

  center: {
    transition: {
      delayChildren: 0.2,
      staggerChildren: 0.055,
    },
  },

  exit: {
    transition: {
      staggerChildren: 0.025,
      staggerDirection: -1,
    },
  },
};

const copyItemVariants = {
  enter: {
    opacity: 0,
    y: 13,
  },

  center: {
    opacity: 1,
    y: 0,

    transition: {
      duration: 0.38,
      ease: TRANSITION_EASE,
    },
  },

  exit: {
    opacity: 0,
    y: -7,

    transition: {
      duration: 0.18,
      ease: "easeIn",
    },
  },
};

/* =========================================================
   IMAGE PREPARATION

   Decode incoming images before beginning the transition.
   ========================================================= */

const imageCache = new Map();

function prepareImage(source) {
  if (imageCache.has(source)) {
    return imageCache.get(source);
  }

  const promise = new Promise((resolve, reject) => {
    const image = new Image();

    image.onload = async () => {
      try {
        if (typeof image.decode === "function") {
          await image.decode();
        }
      } catch {
        // The image has loaded. Continue if decoding fails.
      }

      resolve();
    };

    image.onerror = () => {
      reject(new Error(`Unable to load dining image: ${source}`));
    };

    image.src = source;
  }).catch((error) => {
    imageCache.delete(source);
    throw error;
  });

  imageCache.set(source, promise);

  return promise;
}

function prepareExperience(index) {
  const experience = diningExperiences[index];

  return Promise.all([
    prepareImage(experience.venue),
    prepareImage(experience.culinary),
  ]);
}

/* =========================================================
   DINING SHOWCASE
   ========================================================= */

export default function DiningShowcase() {
  const [selection, setSelection] = useState({
    index: 0,
    direction: 1,
  });

  const [isTransitioning, setIsTransitioning] =
    useState(false);

  const [loadError, setLoadError] = useState("");

  const sectionRef = useRef(null);
  const transitionLock = useRef(false);
  const mountedRef = useRef(false);

  const reducedMotion = useReducedMotion();

  const activeIndex = selection.index;
  const direction = selection.direction;

  const total = diningExperiences.length;

  const experience = diningExperiences[activeIndex];

  const previousIndex =
    (activeIndex - 1 + total) % total;

  const nextIndex =
    (activeIndex + 1) % total;

  const previousItem =
    diningExperiences[previousIndex];

  const nextItem =
    diningExperiences[nextIndex];

  /* =======================================================
     COMPONENT LIFECYCLE
     ======================================================= */

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  /* =======================================================
     PRELOAD NEIGHBOURING EXPERIENCES

     Only begin preloading when the dining section
     approaches the viewport.
     ======================================================= */

  useEffect(() => {
    const section = sectionRef.current;

    if (!section) return undefined;

    const preloadNeighbours = () => {
      prepareExperience(nextIndex).catch(() => {});
      prepareExperience(previousIndex).catch(() => {});
    };

    if (typeof IntersectionObserver === "undefined") {
      preloadNeighbours();
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;

        preloadNeighbours();

        observer.disconnect();
      },
      {
        rootMargin: "300px 0px",
        threshold: 0,
      }
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, [nextIndex, previousIndex]);

  /* =======================================================
     DIRECTION-AWARE NAVIGATION
     ======================================================= */

  const changeExperience = async (step) => {
    if (transitionLock.current) return;

    const targetIndex =
      (activeIndex + step + total) % total;

    transitionLock.current = true;

    setIsTransitioning(true);
    setLoadError("");

    try {
      await prepareExperience(targetIndex);
    } catch (error) {
      console.error(error);

      if (mountedRef.current) {
        transitionLock.current = false;
        setIsTransitioning(false);

        setLoadError(
          "This dining experience could not load. Please try again."
        );
      }

      return;
    }

    if (!mountedRef.current) return;

    setSelection({
      index: targetIndex,
      direction: step,
    });

    if (reducedMotion) {
      transitionLock.current = false;
      setIsTransitioning(false);
    }
  };

  /* =======================================================
     RELEASE THE TRANSITION LOCK
     ======================================================= */

  const finishTransition = (definition) => {
    if (definition !== "center") return;

    if (!transitionLock.current) return;

    transitionLock.current = false;

    setIsTransitioning(false);
  };

  return (
    <section
      id="dining"
      ref={sectionRef}
      className="hl-dining"
      aria-labelledby="dining-heading"
    >
      <div className="site-container hl-dining__container">

        {/* SECTION INTRODUCTION */}

        <div className="hl-dining__topline">
          <span>04 / The Half Light Table</span>

          <span className="hl-dining__topline-right">
            From sunrise to supper
          </span>
        </div>

        <div className="hl-dining__heading">
          <h2 id="dining-heading">
            A taste of <em>the coast.</em>
          </h2>

          <p>
            Six experiences.
            <br />
            A world of flavours.
          </p>
        </div>

        {/* INDEPENDENT PHOTOGRAPHY AREAS */}

        <div className="hl-dining__visuals">

          {/* =============================================
              VENUE — DIRECTIONAL ARCHITECTURAL REVEAL
              ============================================= */}

          <figure className="hl-dining__venue">

            <figcaption className="hl-dining__figure-heading">
              <span>The setting</span>

              <span>
                {formatNumber(activeIndex + 1)}
                {" / "}
                {formatNumber(total)}
              </span>
            </figcaption>

            <div className="hl-dining__venue-frame">

              {reducedMotion ? (
                <img
                  src={experience.venue}
                  alt={experience.venueAlt}
                  className="hl-dining__venue-image"
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                />
              ) : (
                <AnimatePresence
                  initial={false}
                  mode="sync"
                  custom={direction}
                >
                  <motion.div
                    key={experience.id}
                    className="hl-dining__venue-layer"
                    custom={direction}
                    variants={venueVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                  >
                    <motion.img
                      src={experience.venue}
                      alt={experience.venueAlt}
                      className="hl-dining__venue-image"
                      initial={{ scale: 1.035 }}
                      animate={{ scale: 1 }}
                      transition={{
                        duration: REVEAL_DURATION,
                        ease: TRANSITION_EASE,
                      }}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                    />
                  </motion.div>
                </AnimatePresence>
              )}

              <span className="hl-dining__venue-mark">
                Half Light
                {" / "}
                {formatNumber(activeIndex + 1)}
              </span>

            </div>

          </figure>

          {/* =============================================
              CULINARY — COORDINATED SERVING MOTION
              ============================================= */}

          <figure className="hl-dining__culinary">

            <figcaption className="hl-dining__figure-heading">
              <span>The flavours</span>

              <span>From our kitchen</span>
            </figcaption>

            <div className="hl-dining__culinary-frame">

              {reducedMotion ? (
                <img
                  src={experience.culinary}
                  alt={experience.culinaryAlt}
                  className="hl-dining__culinary-image"
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                />
              ) : (
                <AnimatePresence
                  initial={false}
                  mode="sync"
                  custom={direction}
                >
                  <motion.div
                    key={experience.id}
                    className="hl-dining__culinary-layer"
                    custom={direction}
                    variants={culinaryVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    onAnimationComplete={finishTransition}
                  >
                    <img
                      src={experience.culinary}
                      alt={experience.culinaryAlt}
                      className="hl-dining__culinary-image"
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                    />
                  </motion.div>
                </AnimatePresence>
              )}

            </div>

          </figure>

        </div>

        {/* ===============================================
            EDITORIAL INFORMATION
            =============================================== */}

        <div className="hl-dining__information">

          <div
            className="hl-dining__copy"
            aria-live="polite"
            aria-atomic="true"
          >

            {reducedMotion ? (
              <div className="hl-dining__active-copy">
                <p className="hl-dining__label">
                  {formatNumber(activeIndex + 1)}
                  {" / "}
                  {experience.category}
                </p>

                <h3>{experience.name}</h3>

                <p className="hl-dining__description">
                  {experience.description}
                </p>
              </div>
            ) : (
              <AnimatePresence
                initial={false}
                mode="sync"
              >
                <motion.div
                  key={experience.id}
                  className="hl-dining__active-copy"
                  variants={copyVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                >
                  <motion.p
                    className="hl-dining__label"
                    variants={copyItemVariants}
                  >
                    {formatNumber(activeIndex + 1)}
                    {" / "}
                    {experience.category}
                  </motion.p>

                  <motion.h3
                    variants={copyItemVariants}
                  >
                    {experience.name}
                  </motion.h3>

                  <motion.p
                    className="hl-dining__description"
                    variants={copyItemVariants}
                  >
                    {experience.description}
                  </motion.p>

                </motion.div>
              </AnimatePresence>
            )}

          </div>

          {/* =============================================
              STATIONARY INTERACTION AREA
              ============================================= */}

          <div className="hl-dining__interaction">

            <div className="hl-dining__actions">

              <Link
                to="/dining"
                className="hl-dining__explore-link"
              >
                Explore dining

                <ArrowUpRight
                  size={17}
                  strokeWidth={1.5}
                />
              </Link>

              <Link
                to="/dining#dining-reservations"
                className="hl-dining__reserve-link"
              >
                Table reservations

                <ArrowUpRight
                  size={18}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </Link>

            </div>

            <div
              className="hl-dining__navigation"
              role="group"
              aria-label="Browse dining experiences"
            >

              {/* Previous experience */}

              <button
                type="button"
                className="hl-dining__nav-button hl-dining__nav-button--previous"
                onClick={() => changeExperience(-1)}
                aria-label={`Previous experience: ${previousItem.name}`}
                aria-disabled={isTransitioning}
              >
                <span className="hl-dining__arrow">
                  <ArrowLeft
                    size={19}
                    strokeWidth={1.5}
                  />
                </span>

                <span className="hl-dining__nav-text">
                  <span className="hl-dining__nav-direction">
                    Previous
                  </span>

                  <span className="hl-dining__nav-name">
                    {previousItem.shortName}
                  </span>
                </span>
              </button>

              {/* Position indicator */}

              <div
                className="hl-dining__position"
                aria-hidden="true"
              >
                <div className="hl-dining__counter">
                  <span className="hl-dining__counter-current">
                    {formatNumber(activeIndex + 1)}
                  </span>

                  <span>/</span>

                  <span>{formatNumber(total)}</span>
                </div>

                <div className="hl-dining__progress">

                  {diningExperiences.map((item, index) => (
                    <span
                      key={item.id}
                      className={
                        index === activeIndex
                          ? "is-active"
                          : ""
                      }
                    />
                  ))}

                </div>
              </div>

              {/* Next experience */}

              <button
                type="button"
                className="hl-dining__nav-button hl-dining__nav-button--next"
                onClick={() => changeExperience(1)}
                aria-label={`Next experience: ${nextItem.name}`}
                aria-disabled={isTransitioning}
              >
                <span className="hl-dining__nav-text">
                  <span className="hl-dining__nav-direction">
                    Next
                  </span>

                  <span className="hl-dining__nav-name">
                    {nextItem.shortName}
                  </span>
                </span>

                <span className="hl-dining__arrow">
                  <ArrowRight
                    size={19}
                    strokeWidth={1.5}
                  />
                </span>
              </button>

            </div>

            {loadError && (
              <p
                className="hl-dining__load-error"
                role="status"
              >
                {loadError}
              </p>
            )}

          </div>

        </div>

      </div>
    </section>
  );
}