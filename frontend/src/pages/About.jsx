
import { useRef, useState } from "react";
import { Link } from "react-router-dom";

import {
  ArrowDown,
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Sun,
  Moon,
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

import arrivalImage from "../assets/images/about/the-arrival.png";
import sculptureImage from "../assets/images/about/half-light-sculpture.png";
import receptionImage from "../assets/images/about/architecture-reception.png";
import interiorImage from "../assets/images/about/architecture-interior.png";
import detailImage from "../assets/images/about/architecture-detail.png";
import daylightImage from "../assets/images/about/half-light-daylight.png";
import afterglowImage from "../assets/images/about/half-light-afterglow.png";

import "../styles/about.css";

/* =========================================================
   HALF LIGHT V2
   THE HALF LIGHT STORY
   ========================================================= */

const EASE = [0.22, 1, 0.36, 1];

const principles = [
  {
    number: "01",
    title: "Considered.",
    subtitle: "Every detail has a reason.",
    description:
      "Thoughtful spaces, purposeful design and meaningful details, shaped around the way you choose to spend your time.",
  },
  {
    number: "02",
    title: "Personal.",
    subtitle: "Every stay is its own story.",
    description:
      "The warmth of island hospitality, with the freedom to discover, celebrate and experience the coast your own way.",
  },
  {
    number: "03",
    title: "Unhurried.",
    subtitle: "Time, on your own terms.",
    description:
      "Slow mornings, long conversations and evenings without a particular ending. Moments that need no rush.",
  },
];

/* =========================================================
   SHARED EDITORIAL ELEMENTS
   ========================================================= */

function ChapterLabel({ number, title, note }) {
  return (
    <div className="hl-story__chapter-label">
      <span>
        <b>{number}</b>
        <span className="hl-story__label-slash">/</span>
        {title}
      </span>

      {note && (
        <span className="hl-story__chapter-note">
          {note}
        </span>
      )}
    </div>
  );
}

function Reveal({
  children,
  className = "",
  delay = 0,
  distance = 22,
  direction = "up",
}) {
  const ref = useRef(null);
  const reducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 98%", "start 70%"],
  });

  const start = Math.min(delay, 0.35);

  const opacity = useTransform(
    scrollYProgress,
    [start, 1],
    [0.45, 1]
  );

  const movement = useTransform(
    scrollYProgress,
    [start, 1],
    [distance, 0]
  );

  return (   
    <motion.div
      ref={ref}
      className={className}
      style={{
          opacity: reducedMotion ? 1 : opacity,

          y:
            reducedMotion || direction !== "up"
              ? 0
              : movement,

          x:
            reducedMotion || direction !== "side"
              ? 0
              : movement,
        }}
      >
        {children}
    </motion.div>
  );
}


/* =========================================================
   SCROLL-DRIVEN ARCHITECTURAL PHOTOGRAPH
   ========================================================= */

function StoryPhotograph({
  src,
  alt,
  direction = "left",
}) {
  const frameRef = useRef(null);
  const reducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: frameRef,
    offset: ["start end", "start 48%"],
  });

  const scale = useTransform(
    scrollYProgress,
    [0, 1],
    [1.065, 1]
  );

  const revealLeft = useTransform(
    scrollYProgress,
    [0, 1],
    [
      "inset(0% 12% 0% 0%)",
      "inset(0% 0% 0% 0%)",
    ]
  );

  const revealRight = useTransform(
    scrollYProgress,
    [0, 1],
    [
      "inset(0% 0% 0% 12%)",
      "inset(0% 0% 0% 0%)",
    ]
  );

  return (
    <div
      ref={frameRef}
      className="hl-story__photo-frame hl-story__scroll-photo"
    >
      <motion.div
        className="hl-story__photo-reveal"
        style={{
          clipPath: reducedMotion
            ? "none"
            : direction === "right"
              ? revealRight
              : revealLeft,
        }}
      >
        <motion.img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          style={{
            scale: reducedMotion ? 1 : scale,
          }}
        />
      </motion.div>
    </div>
  );
}

/* =========================================================
   CHAPTER I — THE ARRIVAL
   ========================================================= */

function StoryIdentity() {
  const stageRef = useRef(null);
  const reducedMotion = useReducedMotion();

  /* -----------------------------------------
     PRIMARY INTERACTION
     Scroll-driven sculpture reveal
  ----------------------------------------- */

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start end", "start 25%"],
  });

  const entranceRotation = useTransform(
    scrollYProgress,
    [0, 0.35, 0.75, 1],
    [-38, -24, 5, 0]
  );

  const entranceRotateZ = useTransform(
    scrollYProgress,
    [0, 0.6, 1],
    [-7, 1.5, 0]
  );

  const entranceScale = useTransform(
    scrollYProgress,
    [0, 0.5, 0.8, 1],
    [0.68, 0.86, 1.015, 1]
  );

  const entranceY = useTransform(
    scrollYProgress,
    [0, 0.6, 1],
    [65, 12, 0]
  );

  const entranceX = useTransform(
    scrollYProgress,
    [0, 1],
    [30, 0]
  );

  const entranceOpacity = useTransform(
    scrollYProgress,
    [0, 0.45, 0.85],
    [0.45, 0.9, 1]
  );

  /* -----------------------------------------
     SMOOTH SCROLL RESPONSE
  ----------------------------------------- */

  const springConfig = {
    stiffness: 145,
    damping: 28,
    mass: 0.55,
  };

  const smoothRotation = useSpring(
    entranceRotation,
    springConfig
  );

  const smoothRotateZ = useSpring(
    entranceRotateZ,
    springConfig
  );

  const smoothScale = useSpring(
    entranceScale,
    springConfig
  );

  const smoothEntranceY = useSpring(
    entranceY,
    springConfig
  );

  const smoothEntranceX = useSpring(
    entranceX,
    springConfig
  );

  /* -----------------------------------------
     METALLIC LIGHT SWEEP
     Masked to the original PNG silhouette
  ----------------------------------------- */

  const lightPosition = useTransform(
    scrollYProgress,
    [0.15, 0.85],
    [-110, 110]
  );

  const lightOpacity = useTransform(
    scrollYProgress,
    [0, 0.18, 0.48, 0.78, 1],
    [0, 0, 0.5, 0.15, 0]
  );

  const orbitScale = useTransform(
    scrollYProgress,
    [0, 0.8],
    [0.76, 1]
  );

  const orbitOpacity = useTransform(
    scrollYProgress,
    [0, 1],
    [0.15, 0.7]
  );

  /* -----------------------------------------
     SECONDARY INTERACTION
     Optional pointer perspective
  ----------------------------------------- */

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  const tiltX = useSpring(pointerX, {
    stiffness: 110,
    damping: 24,
    mass: 0.65,
  });

  const tiltY = useSpring(pointerY, {
    stiffness: 110,
    damping: 24,
    mass: 0.65,
  });

  const handlePointer = (event) => {
    if (
      reducedMotion ||
      event.pointerType === "touch"
    ) {
      return;
    }

    const bounds =
      stageRef.current?.getBoundingClientRect();

    if (!bounds?.width || !bounds.height) {
      return;
    }

    const x = Math.max(
      0,
      Math.min(
        1,
        (event.clientX - bounds.left) /
          bounds.width
      )
    );

    const y = Math.max(
      0,
      Math.min(
        1,
        (event.clientY - bounds.top) /
          bounds.height
      )
    );

    pointerX.set((0.5 - y) * 12);
    pointerY.set((x - 0.5) * 18);
  };

  const resetPointer = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  return (
    <section
      id="story-behind-the-name"
      className="hl-story__identity hl-story__section"
      aria-labelledby="story-identity-title"
    >
      <div className="site-container">

        <ChapterLabel
          number="02"
          title="Behind the name"
          note="The essence of Half Light"
        />

        <div className="hl-story__identity-grid">

          {/* Editorial story */}

          <Reveal className="hl-story__identity-copy">

            <span className="hl-story__kicker">
              Neither here nor there
            </span>

            <h2 id="story-identity-title">
              There is beauty
              <br />
              <em>in between.</em>
            </h2>

            <p>
              Half Light takes its name from the
              moments between opposites. Between
              daylight and dusk, discovery and
              retreat, movement and stillness.
            </p>

            <p>
              An invitation to experience life
              without choosing just one pace,
              one mood or one way of being.
            </p>

            <div className="hl-story__identity-location">
              <span className="hl-story__short-rule" />
              <span>
                Light. Balance. Belonging.
              </span>
            </div>

          </Reveal>

          {/* Signature sculpture */}

          <div className="hl-story__identity-art">

            <div
              ref={stageRef}
              className="hl-story__logo-stage hl-story__logo-stage--signature"
              onPointerMove={handlePointer}
              onPointerLeave={resetPointer}
              onPointerCancel={resetPointer}
            >

              {/* Existing architectural guide rings */}

              <motion.div
                className="hl-story__orbit-layer"
                aria-hidden="true"
                style={{
                  scale: reducedMotion
                    ? 1
                    : orbitScale,

                  opacity: reducedMotion
                    ? 0.7
                    : orbitOpacity,
                }}
              >
                <span className="hl-story__logo-orbit hl-story__logo-orbit--outer" />

                <span className="hl-story__logo-orbit hl-story__logo-orbit--inner" />
              </motion.div>

              <span
                className="hl-story__logo-coordinate hl-story__logo-coordinate--left"
                aria-hidden="true"
              >
                DAYLIGHT
              </span>

              <span
                className="hl-story__logo-coordinate hl-story__logo-coordinate--right"
                aria-hidden="true"
              >
                AFTERGLOW
              </span>

              {/* Primary scroll-driven motion */}

              <motion.div
                className="hl-story__sculpture-reveal hl-story__sculpture-reveal--signature"
                style={{
                  rotateY: reducedMotion
                    ? 0
                    : smoothRotation,

                  rotateZ: reducedMotion
                    ? 0
                    : smoothRotateZ,

                  scale: reducedMotion
                    ? 1
                    : smoothScale,

                  y: reducedMotion
                    ? 0
                    : smoothEntranceY,

                  x: reducedMotion
                    ? 0
                    : smoothEntranceX,

                  opacity: reducedMotion
                    ? 1
                    : entranceOpacity,

                  transformPerspective: 1100,
                }}
              >

                {/* Secondary pointer-responsive motion */}

                <motion.div
                  className="hl-story__signature-object"
                  style={{
                    rotateX: reducedMotion
                      ? 0
                      : tiltX,

                    rotateY: reducedMotion
                      ? 0
                      : tiltY,

                    transformPerspective: 950,
                  }}
                >

                  <img
                    src={sculptureImage}
                    className="hl-story__signature-image"
                    alt="The Half Light metallic HL monogram and its signature half moon"
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                  />

                  {/* Light effect follows the original
                      transparent logo silhouette */}

                  {!reducedMotion && (
                    <div
                      className="hl-story__signature-mask"
                      aria-hidden="true"
                      style={{
                        WebkitMaskImage:
                          `url("${sculptureImage}")`,

                        maskImage:
                          `url("${sculptureImage}")`,
                      }}
                    >
                      <motion.div
                        className="hl-story__signature-light"
                        style={{
                          x: lightPosition,
                          opacity: lightOpacity,
                        }}
                      />
                    </div>
                  )}

                </motion.div>

              </motion.div>

            </div>

            <div className="hl-story__sculpture-caption">
              <span>The Half Light signature</span>
              <span>Two moods. One identity.</span>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}

/* =========================================================
   CHAPTER I — THE ARRIVAL
   ========================================================= */

function StoryArrival() {
  const imageRef = useRef(null);
  const reducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: imageRef,
    offset: ["start end", "start 35%"],
  });

  const imageScale = useTransform(
    scrollYProgress,
    [0, 1],
    [1.075, 1]
  );

  const imageReveal = useTransform(
    scrollYProgress,
    [0, 1],
    [
      "inset(0% 5% 0% 5%)",
      "inset(0% 0% 0% 0%)",
    ]
  );

  const discoverStory = () => {
    document
      .getElementById("story-behind-the-name")
      ?.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start",
      });
  };

  return (
    <section
      className="hl-story__arrival"
      aria-labelledby="story-title"
    >
      <div className="site-container">

        <ChapterLabel
          number="01"
          title="The Half Light Story"
          note="Ahungalla · Sri Lanka"
        />

        <div className="hl-story__arrival-heading">

          <motion.div
            className="hl-story__arrival-title"
            initial={
              reducedMotion
                ? false
                : { opacity: 0, y: 18 }
            }
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: reducedMotion ? 0 : 0.85,
              ease: EASE,
            }}
          >
            <span className="hl-story__kicker">
              A different kind of arrival
            </span>

            <h1 id="story-title">
              Between the sun
              <br />
              <em>and the sea.</em>
            </h1>
          </motion.div>

          <div className="hl-story__arrival-copy">

            <p>
              Along Sri Lanka&apos;s southwest coast,
              architecture, island hospitality and
              the changing light of the ocean
              come together.
            </p>

            <button
              type="button"
              className="hl-story__scroll-button"
              onClick={discoverStory}
            >
              <span>Discover our story</span>

              <span className="hl-story__scroll-icon">
                <ArrowDown
                  size={18}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </span>
            </button>

          </div>

        </div>

        <figure
          ref={imageRef}
          className="hl-story__arrival-image"
        >
          <motion.div
            className="hl-story__arrival-reveal"
            style={{
              clipPath: reducedMotion
                ? "none"
                : imageReveal,
            }}
          >
            <motion.img
              src={arrivalImage}
              alt="Half Light's stone and timber arrival pavilion opening towards the Indian Ocean"
              fetchPriority="high"
              decoding="async"
              style={{
                scale: reducedMotion
                  ? 1
                  : imageScale,
              }}
            />
          </motion.div>
        </figure>

        <div className="hl-story__image-caption">
          <span>01 — A first impression</span>
          <span>Where the coast becomes home.</span>
        </div>

      </div>
    </section>
  );
}



/* =========================================================
   PHILOSOPHY — INDIVIDUAL SCROLL REVEAL
   ========================================================= */

function PhilosophyPrinciple({ principle, index }) {
  const ref = useRef(null);
  const reducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 98%", "start 63%"],
  });

  const start = index * 0.12;

  const lineProgress = useTransform(
    scrollYProgress,
    [start, 0.8],
    [0.08, 1]
  );

  const contentOpacity = useTransform(
    scrollYProgress,
    [start, 1],
    [0.55, 1]
  );

  const contentY = useTransform(
    scrollYProgress,
    [start, 1],
    [20, 0]
  );

  return (
    <article
      ref={ref}
      className="hl-story__principle"
      aria-labelledby={`principle-${principle.number}`}
    >

      <motion.span
        className="hl-story__principle-rule"
        aria-hidden="true"
        style={{
          scaleX: reducedMotion
            ? 1
            : lineProgress,
        }}
      />

      <motion.div
        className="hl-story__principle-body"
        style={{
          opacity: reducedMotion
            ? 1
            : contentOpacity,

          y: reducedMotion
            ? 0
            : contentY,
        }}
      >

        <span className="hl-story__principle-index-number">
          {principle.number}
        </span>

        <h3 id={`principle-${principle.number}`}>
          {principle.title}
        </h3>

        <p className="hl-story__principle-subtitle">
          {principle.subtitle}
        </p>

        <p className="hl-story__principle-description">
          {principle.description}
        </p>

      </motion.div>

    </article>
  );
}


/* =========================================================
   CHAPTER III — THE HALF LIGHT PHILOSOPHY
   ========================================================= */

function StoryPhilosophy() {
  return (
    <section
      className="hl-story__philosophy hl-story__section"
      aria-labelledby="story-philosophy-title"
    >
      <div className="site-container">

        <ChapterLabel
          number="03"
          title="The Half Light philosophy"
          note="Hospitality with intention"
        />

        <Reveal className="hl-story__section-heading">

          <h2 id="story-philosophy-title">
            The way we <em>welcome.</em>
          </h2>

          <p>
            Three simple principles.
            One meaningful experience.
          </p>

        </Reveal>

        <div className="hl-story__principles-editorial">

          {principles.map((principle, index) => (
            <PhilosophyPrinciple
              key={principle.number}
              principle={principle}
              index={index}
            />
          ))}

        </div>

        <div className="hl-story__philosophy-closing">
          <span>Thoughtfully considered</span>
          <span>Genuinely personal</span>
          <span>Naturally unhurried</span>
        </div>

      </div>
    </section>
  );
}

/* =========================================================
   CHAPTER IV — ARCHITECTURE & ATMOSPHERE
   ========================================================= */

function StoryArchitecture() {
  return (
    <section
      className="hl-story__architecture hl-story__section"
      aria-labelledby="story-architecture-title"
    >
      <div className="site-container">

        <ChapterLabel
          number="04"
          title="Architecture & atmosphere"
          note="Spaces with a sense of place"
        />

        <Reveal className="hl-story__section-heading">
          <h2 id="story-architecture-title">
            Shaped <em>by the coast.</em>
          </h2>

          <p>
            An architectural language of
            stone, timber, light and openness.
          </p>
        </Reveal>

        <div className="hl-story__architecture-main">

          <div className="hl-story__reception-figure">

            <figure className="hl-story__architecture-figure">

              <StoryPhotograph
                src={receptionImage}
                alt="Half Light reception with natural stone and a double-height coastal interior"
                direction="left"
              />

              <figcaption>
                <span>01 / The reception</span>
                <span>A thoughtful welcome</span>
              </figcaption>

            </figure>

          </div>

          <Reveal
            className="hl-story__architecture-text"
            direction="side"
            distance={24}
          >

            <span className="hl-story__kicker">
              An instinct for simplicity
            </span>

            <h3>
              Spaces that
              <br />
              <em>breathe.</em>
            </h3>

            <p>
              Expansive glazing brings the ocean
              into view, while warm timber and
              textured stone create a feeling
              of quiet familiarity.
            </p>

            <p>
              The architecture leaves room for
              light to change, shadows to move
              and the surroundings to become
              part of the experience.
            </p>

          </Reveal>

        </div>

        <div className="hl-story__architecture-secondary">

          <div className="hl-story__interior-figure">

            <figure className="hl-story__architecture-figure">

              <StoryPhotograph
                src={interiorImage}
                alt="Sculptural staircase and double-height coastal lounge"
                direction="left"
              />

              <figcaption>
                <span>02 / Space & proportion</span>
                <span>Room to feel at ease</span>
              </figcaption>

            </figure>

          </div>

          <div className="hl-story__detail-figure">

            <figure className="hl-story__architecture-figure">

              <StoryPhotograph
                src={detailImage}
                alt="Natural stone, timber screens and brushed metallic railings"
                direction="right"
              />

              <figcaption>
                <span>03 / Material & detail</span>
                <span>Beauty in the smaller things</span>
              </figcaption>

            </figure>

          </div>

        </div>

        <div className="hl-story__material-strip">

          {[
            ["01", "Natural stone"],
            ["02", "Warm timber"],
            ["03", "Brushed metal"],
            ["04", "Light & shadow"],
          ].map(([number, material]) => (
            <Reveal
              key={number}
              className="hl-story__material-item"
              delay={Number(number) * 0.06}
              distance={12}
            >
              <span>{number}</span>
              <p>{material}</p>
            </Reveal>
          ))}

        </div>

      </div>
    </section>
  );
}

/* =========================================================
   CHAPTER V — DAYLIGHT TO AFTERGLOW

   Accessible native range input.
   The photographs remain fixed in the same frame.
   Only the clipping boundary changes.
   ========================================================= */

function StoryLightComparison() {
  const [position, setPosition] = useState(50);

  return (
    <section
      className="hl-story__light hl-story__section"
      aria-labelledby="story-light-title"
    >
      <div className="site-container">

        <ChapterLabel
          number="05"
          title="Daylight to Afterglow"
          note="The changing rhythm of light"
        />

        <Reveal className="hl-story__section-heading">
          <h2 id="story-light-title">
            Two moods.
            <em> One destination.</em>
          </h2>

          <p>
            Same place. Different light.
            An entirely different feeling.
          </p>
        </Reveal>

        <Reveal className="hl-story__comparison-wrapper">

          <div
            className="hl-story__comparison"
            style={{
              "--comparison-position": `${position}%`,
            }}
          >
            {/* Full-size night photograph */}

            <img
              className="hl-story__comparison-image"
              src={afterglowImage}
              alt="Half Light oceanfront terrace at night under moonlight"
              loading="lazy"
              decoding="async"
            />

            {/* Day photograph clipped at slider position */}

            <img
              className="hl-story__comparison-image hl-story__comparison-day"
              src={daylightImage}
              alt="The same Half Light oceanfront terrace during daylight"
              loading="lazy"
              decoding="async"
            />

            <div
              className="hl-story__comparison-label hl-story__comparison-label--day"
              aria-hidden="true"
            >
              <Sun size={17} strokeWidth={1.5} />
              <span>Daylight</span>
            </div>

            <div
              className="hl-story__comparison-label hl-story__comparison-label--night"
              aria-hidden="true"
            >
              <Moon size={17} strokeWidth={1.5} />
              <span>Afterglow</span>
            </div>

            {/* Visual divider */}

            <div
              className="hl-story__comparison-divider"
              aria-hidden="true"
            >
              <span className="hl-story__comparison-handle">
                <ArrowLeft size={17} strokeWidth={1.5} />
                <ArrowRight size={17} strokeWidth={1.5} />
              </span>
            </div>

            {/* Actual keyboard and pointer control */}

            <input
              className="hl-story__comparison-input"
              type="range"
              min="0"
              max="100"
              step="1"
              value={position}
              aria-label="Compare Daylight and Afterglow"
              aria-valuetext={`${position}% daylight, ${
                100 - position
              }% afterglow`}
              onChange={(event) =>
                setPosition(Number(event.target.value))
              }
            />

          </div>

          <div className="hl-story__comparison-toolbar">
            <button
              type="button"
              onClick={() => setPosition(100)}
              aria-pressed={position === 100}
              className={
                position === 100 ? "is-active" : ""
              }
            >
              <Sun size={16} strokeWidth={1.5} />
              <span>Daylight</span>
            </button>

            <button
              type="button"
              className="hl-story__comparison-reset"
              onClick={() => setPosition(50)}
              aria-label="Reset image comparison"
            >
              <span>Drag to discover both worlds</span>
              <span className="hl-story__comparison-reset-mobile">
                Reset comparison
              </span>
            </button>

            <button
              type="button"
              onClick={() => setPosition(0)}
              aria-pressed={position === 0}
              className={
                position === 0 ? "is-active" : ""
              }
            >
              <Moon size={16} strokeWidth={1.5} />
              <span>Afterglow</span>
            </button>
          </div>

        </Reveal>

        <div className="hl-story__light-copy">

          <Reveal>
            <span className="hl-story__kicker">
              The beginning of a day
            </span>

            <h3>Daylight.</h3>

            <p>
              Open horizons, sunlit spaces
              and the gentle energy of the coast.
              A time to explore, reconnect
              and discover.
            </p>
          </Reveal>

          <Reveal delay={0.1}>
            <span className="hl-story__kicker">
              When the world grows quieter
            </span>

            <h3><em>Afterglow.</em></h3>

            <p>
              The ocean beneath moonlight,
              warm architectural illumination
              and evenings with a rhythm
              entirely their own.
            </p>
          </Reveal>

        </div>

      </div>
    </section>
  );
}

/* =========================================================
   CHAPTER VI — ROOTED IN AHUNGALLA
   ========================================================= */

function StoryDestination() {
  return (
    <section
      className="hl-story__destination hl-story__section"
      aria-labelledby="story-destination-title"
    >
      <div className="site-container">

        <ChapterLabel
          number="06"
          title="A sense of place"
          note="Sri Lanka's southwest coast"
        />

        <Reveal className="hl-story__destination-grid">

          <div className="hl-story__destination-title">
            <span className="hl-story__kicker">
              Rooted in the island
            </span>

            <h2 id="story-destination-title">
              Ahungalla.
              <br />
              <em>Our coastal home.</em>
            </h2>
          </div>

          <div className="hl-story__destination-copy">
            <p>
              Half Light is imagined along the
              shores of Ahungalla, where the
              Indian Ocean meets Sri Lanka&apos;s
              southern landscape.
            </p>

            <p>
              A setting for discovering the
              island, experiencing its warmth
              and returning to the familiar
              comfort of the coast.
            </p>

            <Link
              to="/location"
              className="hl-story__destination-link"
            >
              <MapPin size={18} strokeWidth={1.5} />

              <span>
                Discover our location
              </span>

              <ArrowUpRight
                size={19}
                strokeWidth={1.5}
              />
            </Link>
          </div>

        </Reveal>

        <div className="hl-story__destination-bottom">
          <span>Ahungalla · Galle District</span>
          <span>Southern Province · Sri Lanka</span>
        </div>

      </div>
    </section>
  );
}

/* =========================================================
   ABOUT PAGE
   Shared Navbar and Footer supplied by PublicLayout
   ========================================================= */

export default function About() {
  return (
    <div className="hl-story">
      <StoryArrival />
      <StoryIdentity />
      <StoryPhilosophy />
      <StoryArchitecture />
      <StoryLightComparison />
      <StoryDestination />
    </div>
  );
}
