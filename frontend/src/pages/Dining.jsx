
import { useEffect, useRef } from "react";

import {
  ArrowDownRight,
  ArrowUpRight,
  MapPin,
  Utensils,
} from "lucide-react";

import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from "motion/react";

import {
  diningExperiences,
  diningChapters,
  getDiningExperience,
} from "../data/diningData.js";

import "../styles/dining.css";


/* =========================================================
   PAGE INTRODUCTION
   ========================================================= */

function DiningIntroduction() {
  return (
    <section
      className="hl-table__intro"
      aria-labelledby="dining-page-title"
    >
      <div className="site-container">

        <div className="hl-table__masthead">
          <span>Dining & culinary experiences</span>
          <span>Half Light · Ahungalla</span>
        </div>

        <div className="hl-table__intro-grid">

          <div>
            <span className="hl-table__eyebrow">
              The Half Light Table
            </span>

            <h1 id="dining-page-title">
              Good food.
              <em> Better moments.</em>
            </h1>
          </div>

          <p>
            From the first coffee to the last
            conversation, discover six distinctive
            dining experiences shaped by the coast.
          </p>

        </div>

        <nav
          className="hl-table__directory"
          aria-label="Dining experiences"
        >
          {diningExperiences.map((venue) => (
            <a
              key={venue.id}
              href={`#${venue.id}`}
            >
              <span className="hl-table__directory-number">
                {venue.number}
              </span>

              <span className="hl-table__directory-name">
                {venue.name}
              </span>

              <ArrowDownRight
                size={17}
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
   CHAPTER HEADING
   ========================================================= */

function ChapterHeading({ chapter }) {
  return (
    <header className="hl-table__chapter-heading">

      <div className="hl-table__chapter-line">

        <span>
          {chapter.number} / {chapter.title}
        </span>

        <span>The Half Light Table</span>

      </div>

      <div className="hl-table__chapter-title">

        <h2 id={`${chapter.id}-title`}>
          {chapter.title}.
          <em> {chapter.accent}</em>
        </h2>

        <p>{chapter.description}</p>

      </div>

    </header>
  );
}


/* =========================================================
   VENUE PHOTOGRAPHY

   Stable frame geometry with subtle reversible
   scroll-driven movement.
   ========================================================= */

function VenuePhotograph({
  venue,
  priority = false,
}) {
  const frameRef = useRef(null);

  const reducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: frameRef,
    offset: [
      "start end",
      "start 35%",
    ],
  });

  const scale = useTransform(
    scrollYProgress,
    [0, 1],
    [1.045, 1]
  );

  return (
    <figure
      ref={frameRef}
      className="hl-table__venue-photograph"
    >

      <div className="hl-table__venue-frame">

        <motion.img
          src={venue.venue}
          alt={venue.venueAlt}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          style={{
            scale:
              priority || reducedMotion
                ? 1
                : scale,
          }}
        />

      </div>

      <figcaption>

        <span>
          {venue.number} / {venue.name}
        </span>

        <span>The setting</span>

      </figcaption>

    </figure>
  );
}


/* =========================================================
   CULINARY PHOTOGRAPHY

   Existing transparent culinary assets.
   No decorative background or photo overlay.
   ========================================================= */

function CulinaryPhotograph({ venue }) {
  const frameRef = useRef(null);

  const reducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: frameRef,
    offset: [
      "start end",
      "start 65%",
    ],
  });

  const y = useTransform(
    scrollYProgress,
    [0, 1],
    [18, 0]
  );

  return (
    <figure
      ref={frameRef}
      className="hl-table__culinary-photograph"
    >

      <div className="hl-table__culinary-frame">

        <motion.img
          src={venue.culinary}
          alt={venue.culinaryAlt}
          loading="lazy"
          decoding="async"
          style={{
            y: reducedMotion ? 0 : y,
          }}
        />

      </div>

      <figcaption>
        The flavours / {venue.shortName}
      </figcaption>

    </figure>
  );
}


/* =========================================================
   VENUE INFORMATION
   ========================================================= */

function VenueInformation({
  venue,
  extended = false,
}) {
  return (
    <div className="hl-table__venue-information">

      <span className="hl-table__eyebrow">
        {venue.category}
      </span>

      <h3 id={`${venue.id}-title`}>
        {venue.name}
      </h3>

      <p className="hl-table__venue-headline">
        {venue.headline}
      </p>

      <p className="hl-table__description">
        {extended
          ? venue.longDescription
          : venue.description}
      </p>

      <dl className="hl-table__venue-specs">

        <div>

          <MapPin
            size={19}
            strokeWidth={1.4}
            aria-hidden="true"
          />

          <div>

            <dt>The setting</dt>

            <dd>{venue.setting}</dd>

          </div>

        </div>

        <div>

          <Utensils
            size={19}
            strokeWidth={1.4}
            aria-hidden="true"
          />

          <div>

            <dt>The experience</dt>

            <dd>{venue.experience}</dd>

          </div>

        </div>

      </dl>

      <div className="hl-table__highlights">

        <span className="hl-table__small-label">
          {venue.id === "ember-dining"
            ? "Our culinary traditions"
            : "Discover the flavours"}
        </span>

        <ul>

          {venue.highlights.map((highlight) => (
            <li key={highlight}>

              <span aria-hidden="true" />

              {highlight}

            </li>
          ))}

        </ul>

      </div>

    </div>
  );
}


/* =========================================================
   CHAPTER 01 — EMBER DINING
   ========================================================= */

function SignatureDining({ chapter }) {
  const venue = getDiningExperience(
    chapter.venues[0]
  );

  return (
    <section
      id={chapter.id}
      className="hl-table__chapter hl-table__signature"
      aria-labelledby={`${chapter.id}-title`}
    >

      <div className="site-container">

        <ChapterHeading chapter={chapter} />

        <article
          id={venue.id}
          className="hl-table__signature-article"
          aria-labelledby={`${venue.id}-title`}
        >

          <VenuePhotograph
            venue={venue}
            priority
          />

          <div className="hl-table__signature-content">

            <VenueInformation
              venue={venue}
              extended
            />

            <CulinaryPhotograph venue={venue} />

          </div>

        </article>

      </div>

    </section>
  );
}


/* =========================================================
   CHAPTER 02 — COASTAL DINING

   Two equal architectural compositions with independent
   culinary photographs and aligned content.
   ========================================================= */

function CoastalDining({ chapter }) {
  return (
    <section
      id={chapter.id}
      className="hl-table__chapter hl-table__coastal"
      aria-labelledby={`${chapter.id}-title`}
    >

      <div className="site-container">

        <ChapterHeading chapter={chapter} />

        <div className="hl-table__coastal-grid">

          {chapter.venues.map((id) => {
            const venue = getDiningExperience(id);

            return (
              <article
                key={venue.id}
                id={venue.id}
                className="hl-table__coastal-article"
                aria-labelledby={`${venue.id}-title`}
              >

                <VenuePhotograph venue={venue} />

                <VenueInformation venue={venue} />

                <CulinaryPhotograph venue={venue} />

              </article>
            );
          })}

        </div>

      </div>

    </section>
  );
}


/* =========================================================
   CHAPTER 03 — DRIFT & AFTERGLOW

   Alternating compositions.
   ========================================================= */

function CasualDining({ chapter }) {
  return (
    <section
      id={chapter.id}
      className="hl-table__chapter hl-table__casual"
      aria-labelledby={`${chapter.id}-title`}
    >

      <div className="site-container">

        <ChapterHeading chapter={chapter} />

        {chapter.venues.map((id, index) => {
          const venue = getDiningExperience(id);

          return (
            <article
              key={venue.id}
              id={venue.id}
              className={[
                "hl-table__casual-article",
                index % 2 === 1
                  ? "hl-table__casual-article--reverse"
                  : "",
              ].filter(Boolean).join(" ")}
              aria-labelledby={`${venue.id}-title`}
            >

              <div className="hl-table__casual-setting">

                <VenuePhotograph venue={venue} />

                <CulinaryPhotograph venue={venue} />

              </div>

              <VenueInformation
                venue={venue}
                extended
              />

            </article>
          );
        })}

      </div>

    </section>
  );
}


/* =========================================================
   CHAPTER 04 — PRIVATE DINING
   ========================================================= */

function PrivateDining({ chapter }) {
  const venue = getDiningExperience(
    chapter.venues[0]
  );

  return (
    <section
      id={chapter.id}
      className="hl-table__chapter hl-table__private"
      aria-labelledby={`${chapter.id}-title`}
    >

      <div className="site-container">

        <ChapterHeading chapter={chapter} />

        <article
          id={venue.id}
          className="hl-table__private-article"
          aria-labelledby={`${venue.id}-title`}
        >

          <VenuePhotograph venue={venue} />

          <div className="hl-table__private-content">

            <CulinaryPhotograph venue={venue} />

            <VenueInformation
              venue={venue}
              extended
            />

          </div>

        </article>

      </div>

    </section>
  );
}


/* =========================================================
   CULINARY TRADITIONS

   Dedicated cuisine photographs and pages will follow.
   ========================================================= */

function CulinaryTraditions() {
  const ember = getDiningExperience(
    "ember-dining"
  );

  return (
    <section
      id="culinary-traditions"
      className="hl-table__traditions"
      aria-labelledby="culinary-traditions-title"
    >

      <div className="site-container">

        <div className="hl-table__traditions-heading">

          <div>

            <span className="hl-table__eyebrow">
              A world of flavours
            </span>

            <h2 id="culinary-traditions-title">
              Five traditions.
              <em> One table.</em>
            </h2>

          </div>

          <p>
            Discover the culinary influences at
            the heart of our signature restaurant.
          </p>

        </div>

        <div className="hl-table__tradition-list">

          {ember.highlights.map((cuisine, index) => (
            <div key={cuisine}>

              <span>
                {String(index + 1).padStart(2, "0")}
              </span>

              <h3>
                {cuisine.replace(" cuisine", "")}
              </h3>

            </div>
          ))}

        </div>

        <a
          href="#ember-dining"
          className="hl-table__text-link"
        >

          Discover Ember Dining

          <ArrowUpRight
            size={17}
            strokeWidth={1.4}
            aria-hidden="true"
          />

        </a>

      </div>

    </section>
  );
}


/* =========================================================
   RESERVATION INFORMATION

   No false availability or simulated booking confirmation.
   ========================================================= */

function DiningReservations() {
  return (
    <section
      id="dining-reservations"
      className="hl-table__reservations"
      aria-labelledby="dining-reservation-title"
    >

      <div className="site-container">

        <div className="hl-table__reservation-inner">

          <div>

            <span className="hl-table__eyebrow">
              A place at our table
            </span>

            <h2 id="dining-reservation-title">
              Make time
              <em> to gather.</em>
            </h2>

            <p>
              Online table reservations are not yet
              available. Explore our dining collection
              to discover the setting that suits your occasion.
            </p>

          </div>

          <a
            href="#signature-dining"
            className="hl-table__primary-link"
          >

            Explore dining experiences

            <ArrowUpRight
              size={18}
              strokeWidth={1.5}
              aria-hidden="true"
            />

          </a>

        </div>

      </div>

    </section>
  );
}


/* =========================================================
   PAGE EXPORT
   ========================================================= */

export default function Dining() {
  useEffect(() => {
    const previousTitle = document.title;

    document.title =
      "Dining & Culinary Experiences | Half Light";

    return () => {
      document.title = previousTitle;
    };
  }, []);

  return (
    <div className="hl-table">

      <DiningIntroduction />

      <SignatureDining
        chapter={diningChapters[0]}
      />

      <CoastalDining
        chapter={diningChapters[1]}
      />

      <CasualDining
        chapter={diningChapters[2]}
      />

      <PrivateDining
        chapter={diningChapters[3]}
      />

      <CulinaryTraditions />

      <DiningReservations />

    </div>
  );
}
