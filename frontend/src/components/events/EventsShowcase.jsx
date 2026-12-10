
import {
  useEffect,
  useRef,
  useState,
} from "react";

import { Link } from "react-router-dom";

import {
  ArrowUpRight,
} from "lucide-react";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "motion/react";


/* =========================================================
   SHARED EVENT COLLECTION
   ========================================================= */

import {
  eventExperiences,
} from "../../data/eventsData.js";

import "../../styles/eventsShowcase.css";

/* =========================================================
   MOTION CONFIGURATION
   ========================================================= */

const EDITORIAL_EASE = [
  0.22,
  1,
  0.36,
  1,
];

const TRANSITION_DURATION = 0.65;

const totalExperiences =
  eventExperiences.length;

const totalLabel = String(
  totalExperiences
).padStart(2, "0");

/* =========================================================
   IMAGE PREPARATION

   Keep a reference to loaded photographs.
   The next image is decoded before its reveal.
   ========================================================= */

const imageCache = new Map();

function prepareImage(source) {
  if (imageCache.has(source)) {
    return imageCache.get(source);
  }

  const promise = new Promise(
    (resolve, reject) => {
      const image = new Image();

      image.onload = async () => {
        try {
          if (image.decode) {
            await image.decode();
          }
        } catch {
          // Loading succeeded even if decoding failed.
        }

        resolve(image);
      };

      image.onerror = () => {
        reject(
          new Error(
            `Unable to load event photograph: ${source}`
          )
        );
      };

      image.src = source;
    }
  ).catch((error) => {
    imageCache.delete(source);

    throw error;
  });

  imageCache.set(source, promise);

  return promise;
}

/* =========================================================
   EVENTS SHOWCASE
   ========================================================= */

export default function EventsShowcase() {
  const [selection, setSelection] =
    useState({
      index: 0,
      direction: 1,
      previousIndex: null,
    });

  const [pendingIndex, setPendingIndex] =
    useState(null);

  const [loadError, setLoadError] =
    useState("");

  const sectionRef = useRef(null);
  const requestRef = useRef(0);
  const mountedRef = useRef(false);
  const buttonRefs = useRef([]);

  const reducedMotion =
    useReducedMotion();

  const activeIndex =
    selection.index;

  const activeExperience =
    eventExperiences[activeIndex];

  const previousExperience =
    selection.previousIndex !== null
      ? eventExperiences[
          selection.previousIndex
        ]
      : null;

  /* =======================================================
     LIFECYCLE
     ======================================================= */

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      requestRef.current += 1;
    };
  }, []);

  /* =======================================================
     PRELOAD ADJACENT EVENT IMAGES

     Wait until the section approaches the viewport.
     Prepare neighbouring images first.
     ======================================================= */

  useEffect(() => {
    const section = sectionRef.current;

    if (!section) {
      return undefined;
    }

    const prepareNeighbours = () => {
      const nextIndex =
        (activeIndex + 1) %
        totalExperiences;

      const previousIndex =
        (
          activeIndex -
          1 +
          totalExperiences
        ) % totalExperiences;

      prepareImage(
        eventExperiences[nextIndex].image
      ).catch(() => {});

      prepareImage(
        eventExperiences[previousIndex].image
      ).catch(() => {});
    };

    if (
      typeof IntersectionObserver ===
      "undefined"
    ) {
      prepareNeighbours();

      return undefined;
    }

    const observer =
      new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) {
            return;
          }

          prepareNeighbours();

          observer.disconnect();
        },
        {
          rootMargin: "350px 0px",
          threshold: 0,
        }
      );

    observer.observe(section);

    return () => {
      observer.disconnect();
    };
  }, [activeIndex]);

  /* =======================================================
     VISITOR-CONTROLLED SELECTION

     Latest selection wins.
     Older pending image requests cannot overwrite it.
     ======================================================= */

  const selectExperience = async (
    targetIndex
  ) => {
    const requestId =
      ++requestRef.current;

    setLoadError("");

    if (targetIndex === activeIndex) {
      setPendingIndex(null);

      return;
    }

    setPendingIndex(targetIndex);

    try {
      await prepareImage(
        eventExperiences[targetIndex].image
      );
    } catch (error) {
      console.error(error);

      if (
        mountedRef.current &&
        requestId === requestRef.current
      ) {
        setPendingIndex(null);

        setLoadError(
          "The venue photograph could not load. Please try again."
        );
      }

      return;
    }

    if (
      !mountedRef.current ||
      requestId !== requestRef.current
    ) {
      return;
    }

    setSelection({
      index: targetIndex,

      direction:
        targetIndex > activeIndex
          ? 1
          : -1,

      previousIndex:
        reducedMotion
          ? null
          : activeIndex,
    });

    setPendingIndex(null);
  };

  /* =======================================================
     KEYBOARD NAVIGATION
     ======================================================= */

  const handleIndexKeyDown = (
    event,
    index
  ) => {
    let targetIndex;

    switch (event.key) {
      case "ArrowDown":
      case "ArrowRight":
        targetIndex =
          (index + 1) %
          totalExperiences;
        break;

      case "ArrowUp":
      case "ArrowLeft":
        targetIndex =
          (
            index -
            1 +
            totalExperiences
          ) % totalExperiences;
        break;

      case "Home":
        targetIndex = 0;
        break;

      case "End":
        targetIndex =
          totalExperiences - 1;
        break;

      default:
        return;
    }

    event.preventDefault();

    buttonRefs.current[
      targetIndex
    ]?.focus();
  };

  /* =======================================================
     DIRECTIONAL IMAGE REVEAL
     ======================================================= */

  const initialMask =
    selection.direction > 0
      ? "inset(0% 0% 0% 100%)"
      : "inset(0% 100% 0% 0%)";

  const finishImageReveal = () => {
    setSelection((current) => {
      if (
        current.index !== activeIndex
      ) {
        return current;
      }

      return {
        ...current,
        previousIndex: null,
      };
    });
  };

  return (
    <section
      id="events"
      ref={sectionRef}
      className="hl-events"
      aria-labelledby="events-showcase-title"
    >
      <div className="site-container hl-events__container">

        {/* SECTION METADATA */}

        <div className="hl-events__topline">

          <span className="hl-events__eyebrow">
            08 / Gatherings & Events
          </span>

          <span className="hl-events__topline-right">
            Made for coming together
          </span>

        </div>

        {/* SECTION HEADING */}

        <header className="hl-events__heading">

          <h2 id="events-showcase-title">
            A place <em>to gather.</em>
          </h2>

          <p>
            Some moments deserve
            <br />
            a setting of their own.
          </p>

        </header>

        {/* ===============================================
            EDITORIAL EVENT PORTFOLIO
            =============================================== */}

        <div className="hl-events__portfolio">

          {/* =============================================
              LEFT — VENUE INDEX
              ============================================= */}

          <div className="hl-events__index">

            <div className="hl-events__index-heading">

              <span>
                The occasion
              </span>

              <span>
                {totalLabel} experiences
              </span>

            </div>

            <div
              className="hl-events__index-list"
              role="group"
              aria-label="Select an event experience"
            >

              {eventExperiences.map(
                (experience, index) => {
                  const isActive =
                    index === activeIndex;

                  const isPending =
                    pendingIndex === index;

                  return (
                    <button
                      key={experience.id}

                      ref={(element) => {
                        buttonRefs.current[
                          index
                        ] = element;
                      }}

                      type="button"

                      className={[
                        "hl-events__index-item",

                        isActive
                          ? "is-active"
                          : "",

                        isPending
                          ? "is-pending"
                          : "",
                      ]
                        .filter(Boolean)
                        .join(" ")}

                      onClick={() =>
                        selectExperience(index)
                      }

                      onKeyDown={(event) =>
                        handleIndexKeyDown(
                          event,
                          index
                        )
                      }

                      onPointerEnter={(
                        event
                      ) => {
                        if (
                          event.pointerType ===
                          "mouse"
                        ) {
                          prepareImage(
                            experience.image
                          ).catch(() => {});
                        }
                      }}

                      onFocus={() => {
                        prepareImage(
                          experience.image
                        ).catch(() => {});
                      }}

                      aria-pressed={
                        isActive
                      }

                      aria-controls="hl-events-gallery"
                    >

                      <span className="hl-events__index-number">
                        {experience.number}
                      </span>

                      <span className="hl-events__index-content">

                        <span className="hl-events__index-name">
                          {experience.name}
                        </span>

                        <span className="hl-events__index-category">
                          {experience.category}
                        </span>

                      </span>

                      <span
                        className="hl-events__index-arrow"
                        aria-hidden="true"
                      >
                        <ArrowUpRight
                          size={18}
                          strokeWidth={1.4}
                        />
                      </span>

                      {isActive && (
                        <motion.span
                          className="hl-events__active-marker"

                          layoutId={
                            reducedMotion
                              ? undefined
                              : "hl-events-active-marker"
                          }

                          transition={
                            reducedMotion
                              ? {
                                  duration: 0,
                                }
                              : {
                                  duration: 0.4,
                                  ease: EDITORIAL_EASE,
                                }
                          }

                          aria-hidden="true"
                        />
                      )}

                    </button>
                  );
                }
              )}

            </div>

          </div>

          {/* =============================================
              RIGHT — PHOTOGRAPHIC CANVAS
              ============================================= */}

          <div
            id="hl-events-gallery"
            className="hl-events__gallery"
            aria-busy={
              pendingIndex !== null
            }
          >

            <div className="hl-events__gallery-heading">

              <span>
                The setting
              </span>

              <span className="hl-events__gallery-count">
                {activeExperience.number}
                {" / "}
                {totalLabel}
              </span>

            </div>

            <figure className="hl-events__figure">

              <div className="hl-events__image-frame">

                {/* Previous photograph stays underneath
                    until the incoming photograph finishes
                    its reveal. */}

                {!reducedMotion &&
                  previousExperience && (
                    <img
                      key={`previous-${previousExperience.id}`}

                      src={
                        previousExperience.image
                      }

                      alt=""

                      className="hl-events__previous-image"

                      aria-hidden="true"

                      draggable={false}
                    />
                  )}

                <motion.div
                  key={activeExperience.id}

                  className="hl-events__image-layer"

                  initial={
                    reducedMotion ||
                    !previousExperience
                      ? false
                      : {
                          clipPath:
                            initialMask,
                        }
                  }

                  animate={{
                    clipPath:
                      "inset(0% 0% 0% 0%)",
                  }}

                  transition={{
                    duration:
                      reducedMotion
                        ? 0
                        : TRANSITION_DURATION,

                    ease:
                      EDITORIAL_EASE,
                  }}

                  onAnimationComplete={
                    finishImageReveal
                  }
                >

                  <img
                    src={
                      activeExperience.image
                    }

                    alt={
                      activeExperience.alt
                    }

                    className="hl-events__image"

                    loading={
                      activeIndex === 0
                        ? "lazy"
                        : "eager"
                    }

                    decoding="async"

                    draggable={false}
                  />

                </motion.div>

                <span className="hl-events__image-mark">
                  Half Light
                  {" / "}
                  {activeExperience.number}
                </span>

                {pendingIndex !== null && (
                  <span
                    className="hl-events__loading-mark"
                    aria-hidden="true"
                  >
                    Preparing venue
                  </span>
                )}

              </div>

              {/* =========================================
                  CONCISE VENUE INFORMATION
                  ========================================= */}

              <figcaption className="hl-events__caption">

                <div
                  className="hl-events__caption-content"

                  aria-live="polite"

                  aria-atomic="true"
                >

                  <AnimatePresence
                    mode="sync"
                    initial={false}
                  >

                    <motion.div
                      key={
                        activeExperience.id
                      }

                      className="hl-events__caption-copy"

                      initial={
                        reducedMotion
                          ? false
                          : {
                              opacity: 0,
                              y: 7,
                            }
                      }

                      animate={{
                        opacity: 1,
                        y: 0,
                      }}

                      exit={{
                        opacity: 0,
                      }}

                      transition={{
                        duration:
                          reducedMotion
                            ? 0
                            : 0.3,

                        ease:
                          EDITORIAL_EASE,
                      }}
                    >

                      <h3>
                        {
                          activeExperience.name
                        }
                      </h3>

                      <p>
                        {
                          activeExperience.tagline
                        }
                      </p>

                    </motion.div>

                  </AnimatePresence>

                </div>

                <Link
                  to="/events"
                  className="hl-events__venue-link"
                >

                  Discover events

                  <ArrowUpRight
                    size={18}
                    strokeWidth={1.5}
                  />

                </Link>

              </figcaption>

            </figure>

            {loadError && (
              <p
                className="hl-events__error"
                role="status"
              >
                {loadError}
              </p>
            )}

          </div>

        </div>

        {/* ===============================================
            SECTION FOOTER
            =============================================== */}

        <footer className="hl-events__footer">

          <p>
            From meaningful milestones
            to memorable gatherings.
          </p>

          <Link
            to="/events"
            className="hl-events__explore"
          >
            Explore all gatherings

            <ArrowUpRight
              size={18}
              strokeWidth={1.5}
            />
          </Link>

        </footer>

      </div>
    </section>
  );
}
