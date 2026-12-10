
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  motion,
  useMotionValue,
  useReducedMotion,
} from "motion/react";

import { Link } from "react-router-dom";

import {
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ArrowUp,
} from "lucide-react";

import {
  cuisines,
  culinaryVoyage,
} from "../data/cuisinesData.js";

import "../styles/cuisines.css";


/* =========================================================
   HALF LIGHT — CULINARY ATLAS V2
   Compact scroll-driven culinary exhibition
   ========================================================= */


const TOTAL = cuisines.length;

const DESKTOP_QUERY =
  "(min-width: 1100px) and (min-height: 760px) and (prefers-reduced-motion: no-preference)";


const CUISINE_CODES = [
  "LK",
  "IN",
  "CN",
  "IT",
  "EU",
  "JP",
  "TH",
  "MD",
  "ME",
  "MX",
];


const ATLAS_LAYOUTS = [
  "classic",
  "reverse",
  "structured",
  "classic",
  "reverse",
  "structured",
  "reverse",
  "classic",
  "structured",
  "reverse",
];


/* =========================================================
   01 — PALETTE UTILITIES
   ========================================================= */

function getPalette(cuisine) {
  const { light, dark, accent, decorative } =
    cuisine.palette;

  return {
    "--atlas-light-bg": light.background,
    "--atlas-light-surface": light.surface,
    "--atlas-light-text": light.text,
    "--atlas-light-muted": light.muted,
    "--atlas-light-accent": light.accent,

    "--atlas-dark-bg": dark.background,
    "--atlas-dark-surface": dark.surface,
    "--atlas-dark-text": dark.text,
    "--atlas-dark-muted": dark.muted,
    "--atlas-dark-accent": dark.accent,

    "--atlas-decorative": decorative,
    "--atlas-brand-accent": accent,
  };
}


function formatNumber(number) {
  return String(number).padStart(2, "0");
}


function clampIndex(index) {
  return Math.max(
    0,
    Math.min(TOTAL - 1, index)
  );
}


/* =========================================================
   ATLAS READING ZONES
   ========================================================= */

const READING_ZONE = 0.55;


function clampProgress(value) {
  return Math.max(
    0,
    Math.min(1, value)
  );
}


/*
  Smooth horizontal acceleration and deceleration.
*/

function smoothStep(value) {
  const t = clampProgress(value);

  return t * t * (3 - 2 * t);
}


/*
  Each cuisine receives its own reading interval.

  First 55%:
  The composition remains completely stationary.

  Remaining 45%:
  The exhibition transitions to the next cuisine.

  The final cuisine receives a complete reading interval
  before the exhibition releases.
*/

function getAtlasPosition(progress) {
  const units =
    clampProgress(progress) * TOTAL;

  const chapter =
    clampIndex(Math.floor(units));

  if (chapter === TOTAL - 1) {
    return {
      position: TOTAL - 1,
      activeIndex: TOTAL - 1,
    };
  }

  const localProgress =
    units - chapter;

  const transitionProgress =
    clampProgress(
      (localProgress - READING_ZONE) /
      (1 - READING_ZONE)
    );

  const position =
    chapter + smoothStep(transitionProgress);

  return {
    position,
    activeIndex:
      clampIndex(Math.round(position)),
  };
}

/* =========================================================
   02 — CUSTOM CULINARY COMPASS
   No additional image assets required
   ========================================================= */

function CulinaryCompass() {
  const [hoveredIndex, setHoveredIndex] =
    useState(null);

  const [focusedIndex, setFocusedIndex] =
    useState(null);

  const activeIndex =
    focusedIndex ?? hoveredIndex;

  const activeCuisine =
    activeIndex === null
      ? null
      : cuisines[activeIndex];

  const centre = 240;
  const radius = 180;

  const reducedMotion = useReducedMotion();


  const navigateToCuisine = (event, cuisine) => {
    /*
      Preserve normal browser behaviour for opening
      links in another tab.
    */

    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    event.preventDefault();

    const hash = `#cv-${cuisine.id}`;

    if (window.location.hash !== hash) {
      window.history.pushState(
        window.history.state,
        "",
        hash
      );
    }

    /*
      Notify the existing Atlas hash controller.
      Also works when selecting the same cuisine twice.
    */

    window.dispatchEvent(
      new HashChangeEvent("hashchange")
    );

    setHoveredIndex(null);
    setFocusedIndex(null);
  };


  return (
    <div className="atlas-compass">

      <svg
        viewBox="0 0 480 480"
        className="atlas-compass__svg"
        role="group"
        aria-label="Explore culinary destinations"
      >

        <circle
          cx="240"
          cy="240"
          r="219"
          className="atlas-compass__outer"
        />

        <circle
          cx="240"
          cy="240"
          r="199"
          className="atlas-compass__dashed"
        />

        <circle
          cx="240"
          cy="240"
          r="157"
          className="atlas-compass__ring"
        />

        <circle
          cx="240"
          cy="240"
          r="126"
          className="atlas-compass__ring"
        />

        {Array.from(
          { length: 60 },
          (_, index) => {

            const angle =
              index * Math.PI / 30;

            const outerRadius = 212;

            const innerRadius =
              index % 5 === 0 ? 204 : 208;

            return (
              <line
                key={index}
                x1={
                  centre +
                  innerRadius * Math.cos(angle)
                }
                y1={
                  centre +
                  innerRadius * Math.sin(angle)
                }
                x2={
                  centre +
                  outerRadius * Math.cos(angle)
                }
                y2={
                  centre +
                  outerRadius * Math.sin(angle)
                }
                className="atlas-compass__tick"
              />
            );
          }
        )}

        {/* Destination connecting lines */}

        {cuisines.map((cuisine, index) => {

          const angle =
            index * Math.PI * 2 / TOTAL -
            Math.PI / 2;

          const x =
            centre + radius * Math.cos(angle);

          const y =
            centre + radius * Math.sin(angle);

          return (
            <line
              key={cuisine.id}
              x1={centre}
              y1={centre}
              x2={x}
              y2={y}
              className={[
                "atlas-compass__spoke",
                activeIndex === index
                  ? "is-active"
                  : "",
              ].join(" ")}
            />
          );

        })}


        {/* Central compass surface */}

        <circle
          cx="240"
          cy="240"
          r="89"
          className="atlas-compass__centre"
        />


        {/* Default brand identity */}

        <motion.g
          aria-hidden="true"
          animate={{
            opacity: activeCuisine ? 0 : 1,
          }}
          transition={{
            duration: reducedMotion ? 0 : 0.2,
          }}
          pointerEvents="none"
        >

          <text
            x="240"
            y="224"
            textAnchor="middle"
            className="atlas-compass__brand"
          >
            HL
          </text>

          <text
            x="240"
            y="251"
            textAnchor="middle"
            className="atlas-compass__label"
          >
            THE HALF LIGHT
          </text>

          <text
            x="240"
            y="269"
            textAnchor="middle"
            className="atlas-compass__label"
          >
            TABLE
          </text>

          <text
            x="240"
            y="299"
            textAnchor="middle"
            className="atlas-compass__edition"
          >
            VOL. 01
          </text>

        </motion.g>


        {/* Destination identity */}

        {activeCuisine && (

          <motion.g
            key={activeCuisine.id}
            aria-hidden="true"
            initial={{
              opacity: reducedMotion ? 1 : 0,
            }}
            animate={{
              opacity: 1,
            }}
            transition={{
              duration: reducedMotion ? 0 : 0.25,
            }}
            pointerEvents="none"
          >

            <text
              x="240"
              y="204"
              textAnchor="middle"
              className="atlas-compass__destination-number"
            >
              {activeCuisine.number} / {formatNumber(TOTAL)}
            </text>

            <text
              x="240"
              y="240"
              textAnchor="middle"
              className="atlas-compass__destination"
              style={{
                fontSize:
                  activeCuisine.name.length > 12
                    ? "18px"
                    : activeCuisine.name.length > 9
                      ? "22px"
                      : "27px",
              }}
            >
              {activeCuisine.name}
            </text>

            <text
              x="240"
              y="260"
              textAnchor="middle"
              className="atlas-compass__destination-title"
            >
              {activeCuisine.title}
            </text>

            <text
              x="240"
              y="290"
              textAnchor="middle"
              className="atlas-compass__destination-action"
            >
              EXPLORE →
            </text>

          </motion.g>

        )}


        {/* Interactive destination nodes */}

        {cuisines.map((cuisine, index) => {

          const angle =
            index * Math.PI * 2 / TOTAL -
            Math.PI / 2;

          const x =
            centre + radius * Math.cos(angle);

          const y =
            centre + radius * Math.sin(angle);

          const isActive =
            activeIndex === index;

          return (
            <a
              key={cuisine.id}
              href={`#cv-${cuisine.id}`}
              aria-label={`Explore ${cuisine.label}`}
              className={[
                "atlas-compass__destination-link",
                isActive ? "is-active" : "",
              ].join(" ")}
              onPointerEnter={() =>
                setHoveredIndex(index)
              }
              onPointerLeave={() =>
                setHoveredIndex(null)
              }
              onFocus={() =>
                setFocusedIndex(index)
              }
              onBlur={() =>
                setFocusedIndex(null)
              }
              onClick={(event) =>
                navigateToCuisine(event, cuisine)
              }
            >

              <g transform={`translate(${x} ${y})`}>

                {/* Larger interaction area */}

                <circle
                  r="27"
                  fill="transparent"
                />

                <circle
                  r="25"
                  className="atlas-compass__node-halo"
                />

                <circle
                  r="19"
                  className="atlas-compass__node"
                />

                <text
                  x="0"
                  y="4"
                  textAnchor="middle"
                  className="atlas-compass__code"
                >
                  {CUISINE_CODES[index]}
                </text>

              </g>

            </a>
          );

        })}

      </svg>

      <div className="atlas-compass__coordinates">

        <span>
          10 traditions
        </span>

        <span>
          30 perspectives
        </span>

      </div>

      <p className="atlas-compass__instruction">

        {activeCuisine
          ? `Discover ${activeCuisine.name} cuisine`
          : "Explore a destination on the compass"}

      </p>

    </div>
  );
}

/* =========================================================
   03 — COMPACT OPENING
   ========================================================= */

function AtlasOpening() {
  const reducedMotion = useReducedMotion();

  return (
    <section
      id="atlas-opening"
      className="atlas-opening"
      aria-labelledby="atlas-opening-title"
    >

      <div className="atlas-container">

        <div className="atlas-opening__masthead">

          <span>
            Half Light / Culinary Atlas
          </span>

          <span>
            The Ember Dining collection
          </span>

        </div>

        <div className="atlas-opening__grid">

          <motion.div
            className="atlas-opening__content"
            initial={
              reducedMotion
                ? false
                : { opacity: 0, y: 20 }
            }
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: reducedMotion ? 0 : 0.7,
              ease: [0.22, 1, 0.36, 1],
            }}
          >

            <p className="atlas-kicker">
              The pleasure of discovery
            </p>

            <h1 id="atlas-opening-title">

              <span>
                Ten traditions.
              </span>

              <em>
                One table.
              </em>

            </h1>

            <p className="atlas-opening__description">
              {culinaryVoyage.description}
            </p>

            <a
              href="#culinary-exhibition"
              className="atlas-opening__action"
            >

              Begin the voyage

              <ArrowDownRight
                size={20}
                strokeWidth={1.5}
              />

            </a>

          </motion.div>

          <motion.div
            className="atlas-opening__visual"
            initial={
              reducedMotion
                ? false
                : {
                    opacity: 0,
                    scale: 0.95,
                  }
            }
            animate={{
              opacity: 1,
              scale: 1,
            }}
            transition={{
              duration: reducedMotion ? 0 : 0.9,
              ease: [0.22, 1, 0.36, 1],
            }}
          >

            <CulinaryCompass />

          </motion.div>

        </div>

        <div className="atlas-opening__footer">

          <span>
            Rooted in our island
          </span>

          <span className="atlas-opening__footer-line" />

          <span>
            Inspired by the world
          </span>

        </div>

      </div>

    </section>
  );
}


/* =========================================================
   04 — PHOTOGRAPH
   ========================================================= */

function AtlasImage({
  asset,
  className = "",
  eager = false,
}) {
  return (
    <figure
      className={`atlas-image ${className}`}
    >

      <img
        src={asset.image}
        alt={asset.alt}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "auto"}
        decoding="async"
        style={{
          objectPosition:
            asset.position || "50% 50%",
        }}
      />

    </figure>
  );
}


/* =========================================================
   05 — COMPACT SUPPORTING STORY
   ========================================================= */

function DishStory({
  story,
  type,
}) {
  const isSignature =
    type === "signature";

  return (
    <section
      className={[
        "atlas-dish",
        `atlas-dish--${type}`,
      ].join(" ")}
    >

      <AtlasImage
        asset={story}
        className="atlas-dish__image"
      />

      <div className="atlas-dish__content">

        <span className="atlas-dish__label">

          <span className="atlas-dish__label-line" />

          {
            isSignature
              ? "01 / The signature"
              : "02 / A closer look"
          }

        </span>

        <h3>
          {story.title}
        </h3>

        <p className="atlas-dish__name">
          {story.dish}
        </p>

        <p className="atlas-dish__description">
          {story.description}
        </p>

      </div>

    </section>
  );
}


/* =========================================================
   06 — SINGLE CUISINE EXHIBITION PANEL
   ========================================================= */

function CuisinePanel({
  cuisine,
  index,
}) {
  const layout =
    ATLAS_LAYOUTS[index % ATLAS_LAYOUTS.length];

  return (
    <article
      id={`cv-${cuisine.id}`}
      data-cuisine={cuisine.id}
      className={[
        "atlas-panel",
        `atlas-panel--${layout}`,
      ].join(" ")}
      style={getPalette(cuisine)}
      aria-labelledby={`atlas-title-${cuisine.id}`}
    >

      <div className="atlas-panel__inner">

        {/* Chapter heading */}

        <header className="atlas-panel__heading">

          <div>

            <div className="atlas-panel__metadata">

              <span>
                {cuisine.number} / {formatNumber(TOTAL)}
              </span>

              <span className="atlas-panel__metadata-line" />

              <span>
                {cuisine.name} cuisine
              </span>

            </div>

            <h2 id={`atlas-title-${cuisine.id}`}>
              {cuisine.title}
            </h2>

          </div>

          <div className="atlas-panel__origin">

            <span>
              {cuisine.origin}
            </span>

            <em>
              {cuisine.subtitle}
            </em>

          </div>

        </header>


        {/* Compact photographic exhibition */}

        <div className="atlas-panel__body">

          <div className="atlas-panel__primary">

            <div className="atlas-panel__hero">

              <AtlasImage
                asset={cuisine.hero}
                className="atlas-panel__hero-image"
                eager={index === 0}
              />

              <div className="atlas-panel__hero-shade" />

              <span className="atlas-panel__hero-region">
                {cuisine.region}
              </span>

              <div className="atlas-panel__hero-caption">

                <span>
                  The tradition
                </span>

                <em>
                  {cuisine.hero.caption}
                </em>

              </div>

            </div>

            <div className="atlas-panel__introduction">

              <p>
                {cuisine.description}
              </p>

              <div className="atlas-characteristics">

                {cuisine.characteristics.map((item) => (
                  <span key={item}>
                    {item}
                  </span>
                ))}

              </div>

            </div>

          </div>


          {/* Two supporting photographs with stories */}

          <div className="atlas-panel__stories">

            <DishStory
              story={cuisine.signature}
              type="signature"
            />

            <div className="atlas-panel__story-rule" />

            <DishStory
              story={cuisine.editorial}
              type="editorial"
            />

          </div>

        </div>


        {/* Cuisine highlights */}

        <div className="atlas-panel__footer">

          <span className="atlas-panel__footer-label">
            Around the table
          </span>

          <ul className="atlas-panel__highlights">

            {cuisine.highlights.map((highlight) => (
              <li key={highlight}>
                {highlight}
              </li>
            ))}

          </ul>

        </div>

      </div>

    </article>
  );
}


/* =========================================================
   07 — HORIZONTAL SCROLL CONTROLLER

   Desktop:
   Vertical document scroll drives the horizontal track.

   Mobile / short screens / reduced motion:
   Native horizontal scrolling, arrows and chapter links.

   No wheel-event interception.
   No forced vertical scroll snapping.
   ========================================================= */

function useAtlasController({
  sectionRef,
  stageRef,
  viewportRef,
}) {
  const x = useMotionValue(0);

  const desktopModeRef = useRef(false);

  const [activeIndex, setActiveIndex] =
    useState(0);


  const goToCuisine = useCallback((requestedIndex) => {
    const index =
      clampIndex(requestedIndex);

    const section = sectionRef.current;
    const stage = stageRef.current;
    const viewport = viewportRef.current;

    if (!section || !stage || !viewport) {
      return;
    }

    if (desktopModeRef.current) {

      const stickyTop =
        Number.parseFloat(
          window.getComputedStyle(stage).top
        ) || 0;

      const sectionTop =
        window.scrollY +
        section.getBoundingClientRect().top;

      const travel = Math.max(
        0,
        section.offsetHeight -
        stage.offsetHeight
      );

      /*
      Navigate into the stationary reading zone
      rather than landing during a transition
      */
      const progress =
        (index + READING_ZONE * 0.45) / TOTAL;
          

      window.scrollTo({
        top: Math.max(
          0,
          sectionTop -
          stickyTop +
          travel * progress
        ),
        behavior: "instant",
      });

    } else {

      viewport.scrollTo({
        left: viewport.clientWidth * index,
        behavior: "instant",
      });

    }

    setActiveIndex(index);

  }, [sectionRef, stageRef, viewportRef]);


  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const viewport = viewportRef.current;

    if (!section || !stage || !viewport) {
      return undefined;
    }

    const media =
      window.matchMedia(DESKTOP_QUERY);

    let frame = 0;

    let initialized = false;

    let previousMode = false;


    const update = () => {
      frame = 0;

      const desktopMode = media.matches;

      desktopModeRef.current = desktopMode;

      const width = viewport.clientWidth;

      if (!width) return;


      if (
        initialized &&
        previousMode !== desktopMode
      ) {
        /*
          Clear transforms and native scroll offsets
          when switching between interaction modes.
        */

        viewport.scrollLeft = 0;

        x.set(0);
      }

      previousMode = desktopMode;
      initialized = true;


      if (desktopMode) {

        const stickyTop =
          Number.parseFloat(
            window.getComputedStyle(stage).top
          ) || 0;

        const travel = Math.max(
          1,
          section.offsetHeight -
          stage.offsetHeight
        );

        const sectionRect =
          section.getBoundingClientRect();

        const rawProgress =
          (stickyTop - sectionRect.top) /
          travel;

        const progress = Math.max(
          0,
          Math.min(1, rawProgress)
        );

        const {
          position,
          activeIndex: nextIndex,
          } = getAtlasPosition(progress);


        x.set(-position * width);

        setActiveIndex((previous) =>
          previous === nextIndex
            ? previous
            : nextIndex
        );

      } else {

        x.set(0);

        const nextIndex =
          clampIndex(
            Math.round(
              viewport.scrollLeft / width
            )
          );

        setActiveIndex((previous) =>
          previous === nextIndex
            ? previous
            : nextIndex
        );

      }

    };


    const scheduleUpdate = () => {
      if (frame) return;

      frame =
        window.requestAnimationFrame(update);
    };


    const observer =
      new ResizeObserver(scheduleUpdate);

    observer.observe(stage);
    observer.observe(viewport);


    window.addEventListener(
      "scroll",
      scheduleUpdate,
      { passive: true }
    );

    window.addEventListener(
      "resize",
      scheduleUpdate
    );

    viewport.addEventListener(
      "scroll",
      scheduleUpdate,
      { passive: true }
    );

    media.addEventListener(
      "change",
      scheduleUpdate
    );


    /*
      Preserve links using our previous cuisine IDs.

      Example:
      /cuisines#cv-japanese
    */
const restoreHash = () => {
  const hash =
    window.location.hash;

  const index =
    cuisines.findIndex(
      (cuisine) =>
        hash === `#cv-${cuisine.id}`
    );

  if (index < 0) {
    return;
  }

  desktopModeRef.current =
    media.matches;

  if (!media.matches) {
    section.scrollIntoView({
      block: "start",
      behavior: "instant",
    });
  }

  goToCuisine(index);
};


    const initialFrame =
      window.requestAnimationFrame(() => {
        update();
        restoreHash();
      });


    window.addEventListener(
      "hashchange",
      restoreHash
    );


    return () => {

      observer.disconnect();

      window.removeEventListener(
        "scroll",
        scheduleUpdate
      );

      window.removeEventListener(
        "resize",
        scheduleUpdate
      );

      viewport.removeEventListener(
        "scroll",
        scheduleUpdate
      );

      media.removeEventListener(
        "change",
        scheduleUpdate
      );

      window.removeEventListener(
        "hashchange",
        restoreHash
      );

      window.cancelAnimationFrame(
        initialFrame
      );

      if (frame) {
        window.cancelAnimationFrame(frame);
      }

    };

  }, [
    sectionRef,
    stageRef,
    viewportRef,
    goToCuisine,
    x,
  ]);


  return {
    x,
    activeIndex,
    goToCuisine,
  };
}


/* =========================================================
   08 — INTEGRATED CUISINE NAVIGATION
   ========================================================= */

function AtlasNavigation({
  activeIndex,
  goToCuisine,
}) {
  const linksRef = useRef(null);

  const activeCuisine =
    cuisines[activeIndex];


  useEffect(() => {
    const links = linksRef.current;

    if (!links) return;

    const selected =
      links.querySelector(
        '[aria-current="true"]'
      );

    if (!selected) return;

    const linksRect =
      links.getBoundingClientRect();

    const selectedRect =
      selected.getBoundingClientRect();

    const target =
      links.scrollLeft +
      selectedRect.left -
      linksRect.left -
      links.clientWidth / 2 +
      selected.clientWidth / 2;

    links.scrollTo({
      left: Math.max(0, target),
      behavior: "instant",
    });

  }, [activeIndex]);


  return (
    <nav
      className="atlas-navigation"
      aria-label="Culinary exhibition navigation"
      style={getPalette(activeCuisine)}
    >

      <div className="atlas-navigation__inner">

        <div className="atlas-navigation__counter">

          <strong>
            {formatNumber(activeIndex + 1)}
          </strong>

          <span>
            / {formatNumber(TOTAL)}
          </span>

        </div>

        <button
          type="button"
          className="atlas-navigation__arrow"
          disabled={activeIndex === 0}
          onClick={() =>
            goToCuisine(activeIndex - 1)
          }
          aria-label="Previous cuisine"
        >

          <ArrowLeft
            size={19}
            strokeWidth={1.5}
          />

        </button>

        <div
          ref={linksRef}
          className="atlas-navigation__links"
        >

          {cuisines.map((cuisine, index) => (
            <button
              key={cuisine.id}
              type="button"
              className={[
                "atlas-navigation__link",
                activeIndex === index
                  ? "is-active"
                  : "",
              ].filter(Boolean).join(" ")}
              aria-current={
                activeIndex === index
                  ? "true"
                  : undefined
              }
              onClick={() =>
                goToCuisine(index)
              }
            >

              <span>
                {cuisine.number}
              </span>

              {cuisine.name}

            </button>
          ))}

        </div>

        <button
          type="button"
          className="atlas-navigation__arrow"
          disabled={activeIndex === TOTAL - 1}
          onClick={() =>
            goToCuisine(activeIndex + 1)
          }
          aria-label="Next cuisine"
        >

          <ArrowRight
            size={19}
            strokeWidth={1.5}
          />

        </button>

      </div>

      <div
        className="atlas-navigation__progress"
        aria-hidden="true"
      >

        <div
          style={{
            transform: `scaleX(${
              (activeIndex + 1) / TOTAL
            })`,
          }}
        />

      </div>

    </nav>
  );
}


/* =========================================================
   09 — MAIN CULINARY EXHIBITION
   ========================================================= */

function CulinaryExhibition() {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const viewportRef = useRef(null);

  const {
    x,
    activeIndex,
    goToCuisine,
  } = useAtlasController({
    sectionRef,
    stageRef,
    viewportRef,
  });


  const handleKeyboard = (event) => {
    if (event.target !== event.currentTarget) {
      return;
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();

      goToCuisine(activeIndex + 1);
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();

      goToCuisine(activeIndex - 1);
    }

    if (event.key === "Home") {
      event.preventDefault();

      goToCuisine(0);
    }

    if (event.key === "End") {
      event.preventDefault();

      goToCuisine(TOTAL - 1);
    }
  };


  return (
    <section
      ref={sectionRef}
      id="culinary-exhibition"
      className="atlas-exhibition"
      aria-label="Explore ten culinary traditions"
      style={{
        "--atlas-steps": TOTAL,
      }}
    >

      <div
        ref={stageRef}
        className="atlas-stage"
      >

        <div
          ref={viewportRef}
          className="atlas-viewport"
          tabIndex={0}
          onKeyDown={handleKeyboard}
          aria-label="Culinary exhibition. Use left and right arrow keys to change cuisine."
        >

          <motion.div
            className="atlas-track"
            style={{ x }}
          >

            {cuisines.map((cuisine, index) => (
              <CuisinePanel
                key={cuisine.id}
                cuisine={cuisine}
                index={index}
              />
            ))}

          </motion.div>

        </div>

        <AtlasNavigation
          activeIndex={activeIndex}
          goToCuisine={goToCuisine}
        />

      </div>

    </section>
  );
}


/* =========================================================
   10 — COMPACT CLOSING
   ========================================================= */

function AtlasClosing() {
  return (
    <section
      className="atlas-closing"
      aria-labelledby="atlas-closing-title"
    >

      <div className="atlas-container atlas-closing__inner">

        <div className="atlas-closing__heading">

          <p className="atlas-kicker">
            The Half Light table
          </p>

          <h2 id="atlas-closing-title">

            Every flavour

            <em>
              has a story.
            </em>

          </h2>

        </div>

        <div className="atlas-closing__content">

          <p>
            {culinaryVoyage.closingDescription}
          </p>

          <Link
            to="/dining"
            className="atlas-closing__action"
          >

            Discover Ember Dining

            <ArrowUpRight
              size={19}
              strokeWidth={1.5}
            />

          </Link>

          <a
            href="#atlas-opening"
            className="atlas-closing__back"
          >

            <ArrowUp
              size={15}
              strokeWidth={1.5}
            />

            Return to the beginning

          </a>

        </div>

      </div>

    </section>
  );
}


/* =========================================================
   11 — PAGE
   ========================================================= */

export default function Cuisines() {
  useEffect(() => {
    const previousTitle =
      document.title;

    document.title =
      "Culinary Atlas | Half Light";

    return () => {
      document.title = previousTitle;
    };
  }, []);


  return (
    <div className="atlas-page">

      <VoyageIntroduction />

      <CulinaryExhibition />

      <AtlasClosing />

    </div>
  );
}


function VoyageIntroduction() {
  return <AtlasOpening />;
}
