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
   HALF LIGHT V2 — FACILITY PHOTOGRAPHY
   ========================================================= */

import infinityPoolImage from "../../assets/images/facilities/infinity-pool.png";
import wellnessImage from "../../assets/images/facilities/wellness-sanctuary.png";
import fitnessImage from "../../assets/images/facilities/fitness-studio.png";
import beachRetreatImage from "../../assets/images/facilities/beach-retreat.png";
import adventuresImage from "../../assets/images/facilities/coastal-adventures.png";
import playhouseImage from "../../assets/images/facilities/playhouse.png";
import littleTidesImage from "../../assets/images/facilities/little-tides.png";

import "../../styles/facilitiesShowcase.css";

/* =========================================================
   EXPERIENCE COLLECTION
   ========================================================= */

const experienceCategories = [
  {
    id: "unwind",
    number: "01",
    name: "Unwind",
    subtitle: "Rest & restore",

    description:
      "Find a quieter rhythm by the sea.",

    experiences: [
      {
        id: "infinity-pool",
        number: "01",
        title: "The Infinity Pool",
        label: "Swim & relax",

        tagline:
          "Swim into the horizon.",

        image: infinityPoolImage,

        alt:
          "Oceanfront infinity swimming pool with limestone decking, teak loungers and white parasols",

        position: "center",
      },
      {
        id: "wellness-sanctuary",
        number: "02",
        title: "The Wellness Sanctuary",
        label: "Restore & rejuvenate",

        tagline:
          "A moment entirely for yourself.",

        image: wellnessImage,

        alt:
          "Contemporary wellness sanctuary with hydrotherapy facilities, treatment suites and relaxation seating",

        position: "center 55%",
      },
      {
        id: "beach-retreat",
        number: "03",
        title: "The Beach Retreat",
        label: "Slow down & reconnect",

        tagline:
          "Life at the ocean's pace.",

        image: beachRetreatImage,

        alt:
          "Beachfront relaxation area with terracotta parasols, teak loungers and private shaded retreats",

        position: "center 58%",
      },
    ],
  },

  {
    id: "move",
    number: "02",
    name: "Move",
    subtitle: "Explore & energise",

    description:
      "Make every moment a little more adventurous.",

    experiences: [
      {
        id: "fitness-studio",
        number: "04",
        title: "The Fitness Studio",
        label: "Strength & performance",

        tagline:
          "Find your strength.",

        image: fitnessImage,

        alt:
          "Ocean-facing fitness centre with cardio equipment, free weights and a dedicated blue functional training area",

        position: "center 48%",
      },
      {
        id: "coastal-adventures",
        number: "05",
        title: "Coastal Adventures",
        label: "Explore & discover",

        tagline:
          "The coast is yours to discover.",

        image: adventuresImage,

        alt:
          "Beachfront adventure centre with kayaks, surfboards, safety equipment and a volleyball court",

        position: "center",
      },
    ],
  },

  {
    id: "play",
    number: "03",
    name: "Play",
    subtitle: "Connect & discover",

    description:
      "Make memories, share moments and enjoy a little play.",

    experiences: [
      {
        id: "playhouse",
        number: "06",
        title: "The Playhouse",
        label: "Social & digital gaming",

        tagline:
          "A little friendly competition.",

        image: playhouseImage,

        alt:
          "Contemporary indoor recreation centre with billiards, table tennis, console gaming and racing simulators",

        position: "center",
      },
      {
        id: "little-tides",
        number: "07",
        title: "Little Tides",
        label: "Little guests, big adventures",

        tagline:
          "A little world of wonder.",

        image: littleTidesImage,

        alt:
          "Pastel children's activity centre with soft play structures, creative tables and reading areas",

        position: "center",
      },
    ],
  },
];

/* =========================================================
   MOTION CONFIGURATION
   ========================================================= */

const EDITORIAL_EASE = [
  0.22,
  1,
  0.36,
  1,
];

const mosaicVariants = {
  enter: {},

  visible: {
    transition: {
      staggerChildren: 0.085,
    },
  },

  exit: {
    transition: {
      staggerChildren: 0.035,
      staggerDirection: -1,
    },
  },
};

const tileVariants = {
  enter: {
    opacity: 0,
    y: 15,
  },

  visible: {
    opacity: 1,
    y: 0,

    transition: {
      duration: 0.48,
      ease: EDITORIAL_EASE,
    },
  },

  exit: {
    opacity: 0,
    y: -7,

    transition: {
      duration: 0.16,
      ease: "easeIn",
    },
  },
};

const photographVariants = {
  enter: {
    scale: 1.055,
  },

  visible: {
    scale: 1,

    transition: {
      duration: 0.75,
      ease: EDITORIAL_EASE,
    },
  },

  exit: {
    scale: 1.015,

    transition: {
      duration: 0.18,
    },
  },
};

/* =========================================================
   EXPERIENCE TILE
   ========================================================= */

function ExperienceTile({
  experience,
  featured,
  reducedMotion,
}) {
  return (
    <motion.article
      className={[
        "hl-experiences__tile",
        featured
          ? "hl-experiences__tile--featured"
          : "",
      ]
        .filter(Boolean)
        .join(" ")}
      variants={
        reducedMotion
          ? undefined
          : tileVariants
      }
    >
      <div className="hl-experiences__photograph">

        <motion.img
          src={experience.image}
          alt={experience.alt}
          className="hl-experiences__image"
          style={{
            objectPosition: experience.position,
          }}
          variants={
            reducedMotion
              ? undefined
              : photographVariants
          }
          loading="eager"
          decoding="async"
          draggable={false}
        />

        <span
          className="hl-experiences__image-shade"
          aria-hidden="true"
        />

        <span className="hl-experiences__image-number">
          {experience.number}
          {" / "}
          07
        </span>

        <div className="hl-experiences__image-content">

          <span className="hl-experiences__image-label">
            {experience.label}
          </span>

          <h3>{experience.title}</h3>

          <p className="hl-experiences__tagline">
            {experience.tagline}
          </p>

        </div>

      </div>
    </motion.article>
  );
}

/* =========================================================
   FACILITIES & EXPERIENCES SHOWCASE
   ========================================================= */

export default function FacilitiesShowcase() {
  const [activeIndex, setActiveIndex] =
    useState(0);

  const sectionRef = useRef(null);

  const reducedMotion = useReducedMotion();

  const activeCategory =
    experienceCategories[activeIndex];

  /* =======================================================
     PREPARE ALL EXPERIENCE PHOTOGRAPHS

     Begin preloading as the section approaches
     the viewport.

     This avoids loading every facility immediately
     when the visitor first opens the homepage.
     ======================================================= */

  useEffect(() => {
    const section = sectionRef.current;

    if (!section) return undefined;

    const prepareImages = () => {
      experienceCategories.forEach(
        (category) => {
          category.experiences.forEach(
            (experience) => {
              const image = new Image();

              image.src = experience.image;
            }
          );
        }
      );
    };

    if (
      typeof IntersectionObserver ===
      "undefined"
    ) {
      prepareImages();

      return undefined;
    }

    const observer =
      new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) {
            return;
          }

          prepareImages();

          observer.disconnect();
        },
        {
          rootMargin: "300px 0px",
          threshold: 0,
        }
      );

    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  /* =======================================================
     CATEGORY SELECTION
     ======================================================= */

  const selectCategory = (index) => {
    if (index === activeIndex) return;

    setActiveIndex(index);
  };

  return (
    <section
      id="facilities"
      ref={sectionRef}
      className="hl-experiences"
      aria-labelledby="facilities-title"
    >
      <div className="site-container hl-experiences__container">

        {/* ===============================================
            SECTION METADATA
            =============================================== */}

        <div className="hl-experiences__topline">

          <span className="hl-experiences__eyebrow">
            05 / Facilities & Experiences
          </span>

          <span className="hl-experiences__topline-right">
            Your time. Your pace.
          </span>

        </div>

        {/* ===============================================
            SECTION HEADING
            =============================================== */}

        <header className="hl-experiences__heading">

          <h2 id="facilities-title">
            Beyond <em>the room.</em>
          </h2>

          <p>
            More than a place to stay.
            <br />
            A place to feel alive.
          </p>

        </header>

        {/* ===============================================
            CATEGORY NAVIGATION
            =============================================== */}

        <div
          className="hl-experiences__categories"
          role="group"
          aria-label="Choose an experience category"
        >
          {experienceCategories.map(
            (category, index) => {
              const isActive =
                index === activeIndex;

              return (
                <button
                  key={category.id}
                  type="button"
                  className={[
                    "hl-experiences__category",
                    isActive
                      ? "is-active"
                      : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  onClick={() =>
                    selectCategory(index)
                  }
                  aria-pressed={isActive}
                  aria-controls="experience-collection"
                >

                  <span className="hl-experiences__category-top">

                    <span className="hl-experiences__category-number">
                      {category.number}
                    </span>

                    <span className="hl-experiences__category-count">
                      {
                        category.experiences
                          .length
                      }
                      {" experiences"}
                    </span>

                  </span>

                  <span className="hl-experiences__category-name">
                    {category.name}
                  </span>

                  <span className="hl-experiences__category-subtitle">
                    {category.subtitle}
                  </span>

                  <span
                    className="hl-experiences__category-track"
                    aria-hidden="true"
                  >
                    {isActive && (
                      <motion.span
                        className="hl-experiences__category-indicator"
                        layoutId={
                          reducedMotion
                            ? undefined
                            : "experience-category-indicator"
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
                      />
                    )}
                  </span>

                </button>
              );
            }
          )}
        </div>

        {/* ===============================================
            INTERACTIVE EDITORIAL MOSAIC
            =============================================== */}

        <div
          id="experience-collection"
          className="hl-experiences__stage"
          aria-label={`${activeCategory.name} experiences`}
        >

          {reducedMotion ? (
            <div
              className={[
                "hl-experiences__mosaic",
                `hl-experiences__mosaic--${activeCategory.id}`,
              ].join(" ")}
            >
              {activeCategory.experiences.map(
                (experience, index) => (
                  <ExperienceTile
                    key={experience.id}
                    experience={experience}
                    featured={
                      activeCategory.id ===
                        "unwind" &&
                      index === 0
                    }
                    reducedMotion={true}
                  />
                )
              )}
            </div>
          ) : (
            <AnimatePresence
              initial={false}
              mode="wait"
            >
              <motion.div
                key={activeCategory.id}
                className={[
                  "hl-experiences__mosaic",
                  `hl-experiences__mosaic--${activeCategory.id}`,
                ].join(" ")}
                variants={mosaicVariants}
                initial="enter"
                animate="visible"
                exit="exit"
              >

                {activeCategory.experiences.map(
                  (experience, index) => (
                    <ExperienceTile
                      key={experience.id}
                      experience={experience}
                      featured={
                        activeCategory.id ===
                          "unwind" &&
                        index === 0
                      }
                      reducedMotion={false}
                    />
                  )
                )}

              </motion.div>
            </AnimatePresence>
          )}

        </div>

        {/* ===============================================
            EDITORIAL FOOTER
            =============================================== */}

        <div className="hl-experiences__bottom">

          <div
            className="hl-experiences__bottom-copy"
            aria-live="polite"
            aria-atomic="true"
          >

            <span className="hl-experiences__bottom-number">
              {activeCategory.number}
              {" / "}
              03
            </span>

            <p>
              {activeCategory.description}
            </p>

          </div>

          <Link
            to="/facilities"
            className="hl-experiences__discover"
          >
            Explore experiences

            <ArrowUpRight
              size={18}
              strokeWidth={1.5}
            />
          </Link>

        </div>

      </div>
    </section>
  );
}