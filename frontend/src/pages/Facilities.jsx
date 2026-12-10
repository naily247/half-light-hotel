
import { useEffect, useRef } from "react";

import { Link } from "react-router-dom";

import {
  ArrowDownRight,
  ArrowUpRight,
  Waves,
  Flower2,
  Umbrella,
  Dumbbell,
  Compass,
  Gamepad2,
  Sparkles,
} from "lucide-react";

import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from "motion/react";

import poolImage from "../assets/images/facilities/infinity-pool.png";
import wellnessImage from "../assets/images/facilities/wellness-sanctuary.png";
import beachImage from "../assets/images/facilities/beach-retreat.png";
import fitnessImage from "../assets/images/facilities/fitness-studio.png";
import adventureImage from "../assets/images/facilities/coastal-adventures.png";
import playhouseImage from "../assets/images/facilities/playhouse.png";
import littleTidesImage from "../assets/images/facilities/little-tides.png";

import "../styles/facilities.css";


/* =========================================================
   HALF LIGHT — FACILITIES & EXPERIENCES

   UNWIND / MOVE / PLAY
   ========================================================= */

const facilities = {
  pool: {
    id: "infinity-pool",
    number: "01",
    name: "Infinity Pool",
    category: "Swim & unwind",
    statement: "Where water meets the horizon.",
    description:
      "Take an unhurried swim, settle beside the water or simply enjoy the ocean stretching into the distance. Our infinity pool brings the quiet rhythm of the coast a little closer.",

    highlights: [
      "Infinity-edge swimming",
      "Poolside relaxation",
      "Coastal views",
    ],

    image: poolImage,
    alt: "Half Light infinity pool overlooking the ocean",
    icon: Waves,
  },

  wellness: {
    id: "wellness-sanctuary",
    number: "02",
    name: "Wellness Sanctuary",
    category: "Rest & restore",
    statement: "Make a little time for yourself.",
    description:
      "A quieter setting for rest and renewal, where considered interiors and a calming atmosphere invite you to slow down.",

    highlights: [
      "Wellness experiences",
      "Relaxation",
      "Mindful moments",
    ],

    image: wellnessImage,
    alt: "Warm and tranquil wellness sanctuary at Half Light",
    icon: Flower2,
  },

  beach: {
    id: "beach-retreat",
    number: "03",
    name: "Beach Retreat",
    category: "Sea & stillness",
    statement: "An afternoon without an agenda.",
    description:
      "Spend time beside the Indian Ocean, enjoy the sea breeze and discover the simple pleasure of an unhurried coastal escape.",

    highlights: [
      "Beachside relaxation",
      "Coastal walks",
      "Ocean atmosphere",
    ],

    image: beachImage,
    alt: "Half Light beach retreat beside the Indian Ocean",
    icon: Umbrella,
  },

  fitness: {
    id: "fitness-studio",
    number: "04",
    name: "Fitness Studio",
    category: "Movement & energy",
    statement: "Find your own pace.",
    description:
      "Keep moving in a thoughtfully designed fitness environment. Whether you prefer a familiar routine or a little time to recharge, make movement part of your stay.",

    highlights: [
      "Cardiovascular exercise",
      "Strength training",
      "Personal fitness routines",
    ],

    image: fitnessImage,
    alt: "Contemporary fitness studio at Half Light",
    icon: Dumbbell,
  },

  adventure: {
    id: "coastal-adventures",
    number: "05",
    name: "Coastal Adventures",
    category: "Explore & discover",
    statement: "A different perspective of the coast.",
    description:
      "Discover the landscapes, waterways and coastal experiences that make this part of Sri Lanka special. Find opportunities to explore beyond the familiar.",

    highlights: [
      "Coastal exploration",
      "Outdoor experiences",
      "Local discoveries",
    ],

    image: adventureImage,
    alt: "Coastal outdoor experiences near Half Light",
    icon: Compass,

    note:
      "Outdoor activities are subject to weather, sea conditions and availability.",
  },

  playhouse: {
    id: "playhouse",
    number: "06",
    name: "Playhouse",
    category: "Recreation & connection",
    statement: "A little friendly competition.",
    description:
      "Step away from the everyday and spend time together. Our recreation space offers a more playful way to relax, connect and enjoy the company of friends and family.",

    highlights: [
      "Indoor recreation",
      "Gaming experiences",
      "Social leisure",
    ],

    image: playhouseImage,
    alt: "Indoor gaming and recreation space at Half Light",
    icon: Gamepad2,
  },

  littleTides: {
    id: "little-tides",
    number: "07",
    name: "Little Tides",
    category: "Family & younger guests",
    statement: "Small moments. Big imaginations.",
    description:
      "A welcoming space designed with younger guests in mind. Little Tides brings imagination, discovery and playful moments into the family stay.",

    highlights: [
      "Children's play",
      "Creative activities",
      "Family experiences",
    ],

    image: littleTidesImage,
    alt: "Bright children's recreation space at Half Light",
    icon: Sparkles,

    note:
      "Please confirm age requirements and supervision arrangements before use.",
  },
};


const chapters = [
  {
    id: "unwind",
    number: "01",
    title: "Unwind",
    description: "Rest & restoration",
  },
  {
    id: "move",
    number: "02",
    title: "Move",
    description: "Energy & discovery",
  },
  {
    id: "play",
    number: "03",
    title: "Play",
    description: "Recreation & family",
  },
];


/* =========================================================
   SHARED SCROLL REVEAL

   Subtle, reversible image movement.
   No hidden information or forced scrolling.
   ========================================================= */

function FacilityPhotograph({
  facility,
  className = "",
  priority = false,
  direction = "left",
}) {
  const frameRef = useRef(null);

  const reducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: frameRef,

    offset: [
      "start end",
      "start 55%",
    ],
  });

  const scale = useTransform(
    scrollYProgress,
    [0, 1],
    [1.055, 1]
  );

  const clipPath = useTransform(
    scrollYProgress,
    [0, 1],
    direction === "right"
      ? [
          "inset(0% 0% 0% 5%)",
          "inset(0% 0% 0% 0%)",
        ]
      : [
          "inset(0% 5% 0% 0%)",
          "inset(0% 0% 0% 0%)",
        ]
  );

  return (
    <figure
      ref={frameRef}
      className={`hl-facilities__photograph ${className}`}
    >

      <motion.div
        className="hl-facilities__photo-frame"
        style={{
          clipPath:
            reducedMotion || priority
              ? undefined
              : clipPath,
        }}
      >

        <motion.img
          src={facility.image}
          alt={facility.alt}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          style={{
            scale:
              reducedMotion || priority
                ? 1
                : scale,
          }}
        />

      </motion.div>

      <figcaption>

        <span>
          {facility.number} / {facility.name}
        </span>

        <span>Half Light</span>

      </figcaption>

    </figure>
  );
}


/* =========================================================
   SHARED TEXT REVEAL
   ========================================================= */

function TextReveal({
  children,
  className = "",
}) {
  const ref = useRef(null);

  const reducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start 72%"],
  });

  const y = useTransform(
    scrollYProgress,
    [0, 1],
    [15, 0]
  );

  const opacity = useTransform(
    scrollYProgress,
    [0, 1],
    [0.82, 1]
  );

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{
        y: reducedMotion ? 0 : y,

        opacity: reducedMotion
          ? 1
          : opacity,
      }}
    >
      {children}
    </motion.div>
  );
}


/* =========================================================
   CHAPTER HEADING
   ========================================================= */

function ChapterHeading({
  number,
  title,
  accent,
  description,
}) {
  return (
    <header className="hl-facilities__chapter-heading">

      <div className="hl-facilities__chapter-line">

        <span>
          {number} / {title}
        </span>

        <span>
          Facilities & experiences
        </span>

      </div>

      <div className="hl-facilities__chapter-title">

        <TextReveal>

          <h2 id={`${title.toLowerCase()}-title`}>
            {title}. <em>{accent}</em>
          </h2>

        </TextReveal>

        <p>{description}</p>

      </div>

    </header>
  );
}


/* =========================================================
   FACILITY INFORMATION
   ========================================================= */

function FacilityInformation({
  facility,
  featured = false,
}) {
  const Icon = facility.icon;

  return (
    <TextReveal
      className={`hl-facilities__information ${
        featured
          ? "hl-facilities__information--featured"
          : ""
      }`}
    >

      <div className="hl-facilities__facility-meta">

        <span>
          {facility.category}
        </span>

        <Icon
          size={23}
          strokeWidth={1.3}
          aria-hidden="true"
        />

      </div>

      <h3 id={`${facility.id}-title`}>
        {facility.name}
      </h3>

      <p className="hl-facilities__statement">
        {facility.statement}
      </p>

      <p className="hl-facilities__description">
        {facility.description}
      </p>

      <ul
        className="hl-facilities__highlights"
        aria-label={`${facility.name} highlights`}
      >

        {facility.highlights.map((highlight) => (
          <li key={highlight}>

            <span
              className="hl-facilities__highlight-dot"
              aria-hidden="true"
            />

            {highlight}

          </li>
        ))}

      </ul>

      {facility.note && (
        <p className="hl-facilities__note">
          {facility.note}
        </p>
      )}

    </TextReveal>
  );
}


/* =========================================================
   PAGE INTRODUCTION
   ========================================================= */

function FacilitiesIntroduction() {
  const reducedMotion = useReducedMotion();

  return (
    <section
      className="hl-facilities__intro"
      aria-labelledby="facilities-title"
    >

      <div className="site-container">

        <div className="hl-facilities__masthead">

          <span>
            Facilities & experiences
          </span>

          <span>
            Half Light · Ahungalla
          </span>

        </div>

        <motion.div
          className="hl-facilities__intro-grid"
          initial={
            reducedMotion
              ? false
              : { opacity: 0, y: 10 }
          }
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: reducedMotion ? 0 : 0.65,
            ease: [0.22, 1, 0.36, 1],
          }}
        >

          <div>

            <span className="hl-facilities__eyebrow">
              Beyond your stay
            </span>

            <h1 id="facilities-title">
              Your time.
              <em> Your rhythm.</em>
            </h1>

          </div>

          <p>
            From quiet moments beside the ocean
            to energetic days and time spent together,
            discover seven different ways to make
            Half Light your own.
          </p>

        </motion.div>

        <nav
          className="hl-facilities__chapter-navigation"
          aria-label="Explore facility categories"
        >

          {chapters.map((chapter) => (
            <a
              key={chapter.id}
              href={`#${chapter.id}`}
            >

              <span className="hl-facilities__nav-number">
                {chapter.number}
              </span>

              <div>

                <span className="hl-facilities__nav-title">
                  {chapter.title}
                </span>

                <span className="hl-facilities__nav-description">
                  {chapter.description}
                </span>

              </div>

              <ArrowDownRight
                size={20}
                strokeWidth={1.4}
                aria-hidden="true"
              />

            </a>
          ))}

        </nav>

      </div>

    </section>
  );
}


/* =========================================================
   CHAPTER 01 — UNWIND

   Featured photograph and supporting editorial spread.
   ========================================================= */

function UnwindChapter() {
  return (
    <section
      id="unwind"
      className="hl-facilities__chapter hl-facilities__unwind"
      aria-labelledby="unwind-title"
    >

      <div className="site-container">

        <ChapterHeading
          number="01"
          title="Unwind"
          accent="Take it slowly."
          description="Three spaces for quiet moments, restoration and life beside the sea."
        />

        <article
          id={facilities.pool.id}
          className="hl-facilities__pool-feature"
          aria-labelledby="infinity-pool-title"
        >

          <FacilityPhotograph
            facility={facilities.pool}
            priority
          />

          <FacilityInformation
            facility={facilities.pool}
            featured
          />

        </article>

        <div className="hl-facilities__unwind-pair">

          <article
            id={facilities.wellness.id}
            className="hl-facilities__paired-facility"
            aria-labelledby="wellness-sanctuary-title"
          >

            <FacilityPhotograph
              facility={facilities.wellness}
            />

            <FacilityInformation
              facility={facilities.wellness}
            />

          </article>

          <article
            id={facilities.beach.id}
            className="hl-facilities__paired-facility"
            aria-labelledby="beach-retreat-title"
          >

            <FacilityPhotograph
              facility={facilities.beach}
              direction="right"
            />

            <FacilityInformation
              facility={facilities.beach}
            />

          </article>

        </div>

      </div>

    </section>
  );
}


/* =========================================================
   CHAPTER 02 — MOVE

   Asymmetric editorial composition.
   ========================================================= */

function MoveChapter() {
  return (
    <section
      id="move"
      className="hl-facilities__chapter hl-facilities__move"
      aria-labelledby="move-title"
    >

      <div className="site-container">

        <ChapterHeading
          number="02"
          title="Move"
          accent="Find your energy."
          description="Stay active, step outside and discover a different rhythm of coastal living."
        />

        <div className="hl-facilities__move-grid">

          <article
            id={facilities.fitness.id}
            className="hl-facilities__move-fitness"
            aria-labelledby="fitness-studio-title"
          >

            <FacilityPhotograph
              facility={facilities.fitness}
            />

            <FacilityInformation
              facility={facilities.fitness}
            />

          </article>

          <article
            id={facilities.adventure.id}
            className="hl-facilities__move-adventure"
            aria-labelledby="coastal-adventures-title"
          >

            <FacilityPhotograph
              facility={facilities.adventure}
              direction="right"
            />

            <FacilityInformation
              facility={facilities.adventure}
            />

          </article>

        </div>

        <div className="hl-facilities__local-link">

          <span>
            Discover more of the southwest coast.
          </span>

          <Link to="/location">

            Explore our destination

            <ArrowUpRight
              size={17}
              strokeWidth={1.4}
              aria-hidden="true"
            />

          </Link>

        </div>

      </div>

    </section>
  );
}


/* =========================================================
   CHAPTER 03 — PLAY

   Alternating photograph and information arrangements.
   ========================================================= */

function PlayChapter() {
  return (
    <section
      id="play"
      className="hl-facilities__chapter hl-facilities__play"
      aria-labelledby="play-title"
    >

      <div className="site-container">

        <ChapterHeading
          number="03"
          title="Play"
          accent="Make memories."
          description="Thoughtful spaces for shared experiences, a little fun and younger guests."
        />

        <article
          id={facilities.playhouse.id}
          className="hl-facilities__play-row"
          aria-labelledby="playhouse-title"
        >

          <FacilityPhotograph
            facility={facilities.playhouse}
          />

          <FacilityInformation
            facility={facilities.playhouse}
          />

        </article>

        <article
          id={facilities.littleTides.id}
          className="hl-facilities__play-row hl-facilities__play-row--reverse"
          aria-labelledby="little-tides-title"
        >

          <FacilityPhotograph
            facility={facilities.littleTides}
            direction="right"
          />

          <FacilityInformation
            facility={facilities.littleTides}
          />

        </article>

      </div>

    </section>
  );
}


/* =========================================================
   CLOSING
   ========================================================= */

function FacilitiesClosing() {
  return (
    <section
      className="hl-facilities__closing"
      aria-labelledby="facilities-closing-title"
    >

      <div className="site-container">

        <div className="hl-facilities__closing-inner">

          <TextReveal>

            <span className="hl-facilities__eyebrow">
              Your time at Half Light
            </span>

            <h2 id="facilities-closing-title">
              Make the coast
              <em> your own.</em>
            </h2>

            <p>
              Stay a little longer, discover something
              new and enjoy the moments in between.
            </p>

          </TextReveal>

          <Link
            to="/#reservation"
            className="hl-facilities__primary-link"
          >

            Explore your stay

            <ArrowUpRight
              size={19}
              strokeWidth={1.4}
              aria-hidden="true"
            />

          </Link>

        </div>

        <div className="hl-facilities__end-note">

          <span>Unwind · Move · Play</span>

          <span>Half Light · Sri Lanka</span>

        </div>

      </div>

    </section>
  );
}


/* =========================================================
   PAGE EXPORT
   ========================================================= */

export default function Facilities() {
  useEffect(() => {
    const previousTitle = document.title;

    document.title =
      "Facilities & Experiences | Half Light";

    return () => {
      document.title = previousTitle;
    };
  }, []);

  return (
    <div className="hl-facilities">

      <FacilitiesIntroduction />

      <UnwindChapter />

      <MoveChapter />

      <PlayChapter />

      <FacilitiesClosing />

    </div>
  );
}
