
import { useRef } from "react";
import { Link } from "react-router-dom";

import {
  ArrowUpRight,
  MapPin,
  CarFront,
  TrainFront,
  Plane,
  Navigation,
} from "lucide-react";

import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from "motion/react";

import LocationMap from "../components/location/LocationMap";

import {
  locationPlaces,
  journeyOptions,
  getDirectionsUrl,
} from "../data/locationData";

import "../styles/location.css";

/* =========================================================
   HALF LIGHT
   LOCATION & DIRECTIONS — V1.1
   ========================================================= */

const EASE = [0.22, 1, 0.36, 1];

const transportIcons = {
  road: CarFront,
  rail: TrainFront,
  air: Plane,
};

/* =========================================================
   SHARED EDITORIAL ELEMENTS
   ========================================================= */

function ChapterLabel({
  number,
  title,
  note,
}) {
  return (
    <div className="hl-location__chapter-label">
      <span>
        <b>{number}</b>

        <span className="hl-location__slash">
          /
        </span>

        {title}
      </span>

      {note && (
        <span className="hl-location__chapter-note">
          {note}
        </span>
      )}
    </div>
  );
}

/* =========================================================
   SCROLL-DRIVEN CONTENT

   Essential content remains readable.
   Motion enhances rather than hides information.
   ========================================================= */

function ScrollReveal({
  children,
  className = "",
  distance = 16,
  delay = 0,
}) {
  const ref = useRef(null);

  const reducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start 75%"],
  });

  const start = Math.min(
    Math.max(delay, 0),
    0.35
  );

  const y = useTransform(
    scrollYProgress,
    [start, 1],
    [distance, 0]
  );

  const opacity = useTransform(
    scrollYProgress,
    [start, 1],
    [0.8, 1]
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
   CHAPTER I
   DESTINATION & INTERACTIVE MAP

   Unified introduction.
   The map is immediately accessible.
   ========================================================= */

function LocationIntroduction() {
  const reducedMotion = useReducedMotion();

  return (
    <section
      className="hl-location__intro hl-location__intro--unified"
      aria-labelledby="location-title"
    >
      <div className="site-container">

        <ChapterLabel
          number="01"
          title="Location & directions"
          note="Ahungalla · Galle · Sri Lanka"
        />

        <motion.div
          className="hl-location__intro-grid"
          initial={
            reducedMotion
              ? false
              : { opacity: 0, y: 12 }
          }
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: reducedMotion
              ? 0
              : 0.65,

            ease: EASE,
          }}
        >

          <div className="hl-location__intro-heading">

            <span className="hl-location__kicker">
              Find your way to the coast
            </span>

            <h1 id="location-title">
              Somewhere
              <br />
              <em>by the sea.</em>
            </h1>

          </div>

          <div className="hl-location__intro-copy">

            <div className="hl-location__coordinates">

              <MapPin
                size={17}
                strokeWidth={1.5}
                aria-hidden="true"
              />

              <span>
                6.31° N · 80.04° E
              </span>

            </div>

            <h2>
              Ahungalla, Galle.
            </h2>

            <p>
              Along Sri Lanka&apos;s southwest
              coastline, discover our coastal
              setting and find your way to
              Half Light.
            </p>

          </div>

        </motion.div>

        {/* Map directly follows the introduction */}

        <div
          id="half-light-location-map"
          className="hl-location__integrated-map"
        >

          <div className="hl-location__map-heading">

            <div>
              <span className="hl-location__kicker">
                Explore the area
              </span>

              <h2>
                Find your way.
              </h2>
            </div>

            <p>
              Explore the destination, nearby
              attractions and transport connections.
            </p>

          </div>

          <LocationMap />

        </div>

      </div>
    </section>
  );
}

/* =========================================================
   CHAPTER II
   GETTING HERE
   ========================================================= */

function TransportOption({
  option,
  index,
}) {
  const Icon = transportIcons[option.id];

  const href =
    option.link || getDirectionsUrl();

  const linkLabel =
    option.linkLabel || "Road directions";

  return (
    <ScrollReveal
      className="hl-location__transport-item"
      delay={index * 0.08}
      distance={14}
    >

      <article>

        <div className="hl-location__transport-top">

          <div className="hl-location__transport-title">

            <Icon
              size={26}
              strokeWidth={1.3}
              aria-hidden="true"
            />

            <h3>{option.title}</h3>

          </div>

          <span className="hl-location__transport-number">
            {option.number}
          </span>

        </div>

        <div className="hl-location__transport-content">

          <span className="hl-location__transport-subtitle">
            {option.subtitle}
          </span>

          <p>{option.description}</p>

          <p className="hl-location__transport-note">
            {option.note}
          </p>

        </div>

        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="hl-location__text-link"
        >
          {linkLabel}

          <ArrowUpRight
            size={15}
            strokeWidth={1.5}
            aria-hidden="true"
          />
        </a>

      </article>

    </ScrollReveal>
  );
}

function GettingHere() {
  return (
    <section
      className="hl-location__section hl-location__transport"
      aria-labelledby="location-transport-title"
    >
      <div className="site-container">

        <ChapterLabel
          number="02"
          title="Getting here"
          note="Plan your journey"
        />

        <div className="hl-location__section-heading">

          <ScrollReveal>

            <h2 id="location-transport-title">
              Many ways.
              <em> One destination.</em>
            </h2>

          </ScrollReveal>

          <p>
            Travel by road, follow the coastal
            railway or arrive from overseas.
          </p>

        </div>

        <div className="hl-location__transport-grid">

          {journeyOptions.map((option, index) => (
            <TransportOption
              key={option.id}
              option={option}
              index={index}
            />
          ))}

        </div>

      </div>
    </section>
  );
}

/* =========================================================
   CHAPTER III
   BEYOND HALF LIGHT
   ========================================================= */

function CoastalDiscoveries() {
  const destinations = locationPlaces.filter(
    (place) => place.category === "explore"
  );

  return (
    <section
      className="hl-location__section hl-location__discoveries"
      aria-labelledby="location-discoveries-title"
    >
      <div className="site-container">

        <ChapterLabel
          number="03"
          title="Beyond Half Light"
          note="Explore the southern coast"
        />

        <div className="hl-location__section-heading">

          <ScrollReveal>

            <h2 id="location-discoveries-title">
              The coast
              <em> is yours.</em>
            </h2>

          </ScrollReveal>

          <p>
            Coastal towns, tranquil waterways
            and a rich cultural heritage.
          </p>

        </div>

        <div className="hl-location__discovery-grid hl-location__discovery-grid--editorial">

          {destinations.map((place, index) => (
            <ScrollReveal
              key={place.id}
              className="hl-location__destination-item"
              delay={index * 0.08}
              distance={15}
            >

              <article>

                <div className="hl-location__destination-meta">

                  <span>
                    {place.marker} / {place.shortLabel}
                  </span>

                  <MapPin
                    size={17}
                    strokeWidth={1.4}
                    aria-hidden="true"
                  />

                </div>

                <h3>
                  {place.name}
                </h3>

                <span className="hl-location__destination-region">
                  {place.region}
                </span>

                <p>
                  {place.description}
                </p>

                <a
                  href={getDirectionsUrl(
                    place.mapsQuery
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hl-location__text-link"
                  aria-label={
                    `Get directions to ${place.name}`
                  }
                >
                  Get directions

                  <ArrowUpRight
                    size={15}
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </a>

              </article>

            </ScrollReveal>
          ))}

        </div>

      </div>
    </section>
  );
}

/* =========================================================
   CHAPTER IV
   JOURNEY CLOSING
   ========================================================= */

function JourneyClosing() {
  return (
    <section
      className="hl-location__section hl-location__closing"
      aria-labelledby="location-closing-title"
    >
      <div className="site-container">

        <ChapterLabel
          number="04"
          title="Your journey"
          note="Before you arrive"
        />

        <div className="hl-location__closing-grid">

          <ScrollReveal>

            <h2 id="location-closing-title">
              See you
              <em> by the sea.</em>
            </h2>

            <p className="hl-location__closing-intro">
              Explore directions to Ahungalla
              or get in touch about your journey.
            </p>

          </ScrollReveal>

          <div className="hl-location__closing-actions">

            <a
              href={getDirectionsUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="hl-location__primary-action"
            >

              <Navigation
                size={17}
                strokeWidth={1.5}
                aria-hidden="true"
              />

              <span>Get directions</span>

              <ArrowUpRight
                size={17}
                strokeWidth={1.5}
                aria-hidden="true"
              />

            </a>

            <Link
              to="/contact"
              className="hl-location__text-link"
            >
              Contact the hotel

              <ArrowUpRight
                size={16}
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </Link>

          </div>

        </div>

        <div className="hl-location__closing-note">

          <span>
            Ahungalla · Galle District
          </span>

          <span>
            Southern Province · Sri Lanka
          </span>

        </div>

      </div>
    </section>
  );
}

/* =========================================================
   PAGE EXPORT
   ========================================================= */

export default function Location() {
  return (
    <div className="hl-location hl-location--refined">

      <LocationIntroduction />

      <GettingHere />

      <CoastalDiscoveries />

      <JourneyClosing />

    </div>
  );
}
