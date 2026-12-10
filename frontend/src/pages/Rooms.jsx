
import {
  useEffect,
  useRef,
} from "react";

import { Link } from "react-router-dom";

import {
  ArrowDownRight,
  ArrowUpRight,
  UsersRound,
  Maximize,
  BedDouble,
  Waves,
  Check,
} from "lucide-react";

import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from "motion/react";

import { rooms } from "../data/roomsData.js";

import "../styles/rooms.css";


/* =========================================================
   SHARED ACCOMMODATION SPECIFICATIONS
   ========================================================= */

function RoomSpecifications({ room }) {
  const specifications = [
    {
      label: "Occupancy",
      value: room.guests,
      icon: UsersRound,
    },
    {
      label: "Room size",
      value: room.size,
      icon: Maximize,
    },
    {
      label: "Bedding",
      value: room.bed,
      icon: BedDouble,
    },
    {
      label: "View",
      value: room.view,
      icon: Waves,
    },
  ];

  return (
    <dl className="hl-rooms__specifications">

      {specifications.map((specification) => {
        const Icon = specification.icon;

        return (
          <div
            key={specification.label}
            className="hl-rooms__specification"
          >

            <Icon
              size={21}
              strokeWidth={1.4}
              aria-hidden="true"
            />

            <div>

              <dt>{specification.label}</dt>

              <dd>{specification.value}</dd>

            </div>

          </div>
        );
      })}

    </dl>
  );
}


/* =========================================================
   ACCOMMODATION PHOTOGRAPH

   Reversible and restrained scroll movement.
   No scroll locking or hidden content.
   ========================================================= */

function RoomPhotograph({
  room,
  priority = false,
}) {
  const ref = useRef(null);

  const reducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,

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
    <Link
      to={`/rooms/${room.id}`}
      className="hl-rooms__photograph-link"
      aria-label={`Explore ${room.name}`}
    >

      <figure
        ref={ref}
        className="hl-rooms__photograph"
      >

        <div className="hl-rooms__photo-frame">

          <motion.img
            src={room.image}
            alt={room.alt}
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

          <span
            className="hl-rooms__photo-arrow"
            aria-hidden="true"
          >

            <ArrowUpRight
              size={21}
              strokeWidth={1.4}
            />

          </span>

        </div>

        <figcaption>

          <span>
            {room.number} / The Stay Collection
          </span>

          <span>Half Light</span>

        </figcaption>

      </figure>

    </Link>
  );
}


/* =========================================================
   ACCOMMODATION ENTRY
   ========================================================= */

function RoomEntry({
  room,
  priority = false,
}) {
  return (
    <article
      id={room.id}
      className="hl-rooms__entry"
      aria-labelledby={`${room.id}-heading`}
    >

      <RoomPhotograph
        room={room}
        priority={priority}
      />

      <div className="hl-rooms__entry-content">

        <div className="hl-rooms__entry-meta">

          <span>
            {room.number} / {room.category}
          </span>

          <span>{room.size}</span>

        </div>

        <h2 id={`${room.id}-heading`}>
          {room.name}
        </h2>

        <p className="hl-rooms__room-headline">
          {room.headline}
        </p>

        <p className="hl-rooms__room-description">
          {room.description}
        </p>

        <RoomSpecifications room={room} />

        <div className="hl-rooms__amenities">

          <span className="hl-rooms__small-label">
            Distinctive features
          </span>

          <ul>

            {room.signatureFeatures.map((feature) => (
              <li key={feature}>

                <Check
                  size={15}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />

                {feature}

              </li>
            ))}

          </ul>

        </div>

        <div className="hl-rooms__entry-actions">

          <Link
            to={`/rooms/${room.id}`}
            className="hl-rooms__primary-link"
          >

            Explore room

            <ArrowUpRight
              size={18}
              strokeWidth={1.5}
              aria-hidden="true"
            />

          </Link>

          <Link
            to="/#reservation"
            className="hl-rooms__secondary-link"
          >

            Plan your stay

            <ArrowUpRight
              size={16}
              strokeWidth={1.4}
              aria-hidden="true"
            />

          </Link>

        </div>

      </div>

    </article>
  );
}


/* =========================================================
   PAGE INTRODUCTION
   ========================================================= */

function RoomsIntroduction() {
  return (
    <section
      className="hl-rooms__intro"
      aria-labelledby="rooms-page-title"
    >

      <div className="site-container">

        <div className="hl-rooms__masthead">

          <span>Rooms & suites</span>

          <span>Half Light · Ahungalla</span>

        </div>

        <div className="hl-rooms__intro-grid">

          <div>

            <span className="hl-rooms__eyebrow">
              The Stay Collection
            </span>

            <h1 id="rooms-page-title">
              A place to call
              <em> your own.</em>
            </h1>

          </div>

          <div className="hl-rooms__intro-copy">

            <p>
              From intimate coastal retreats to
              expansive private suites, discover
              four distinctive ways to stay
              beside the Indian Ocean.
            </p>

            <a
              href="#room-comparison"
              className="hl-rooms__text-link"
            >

              Compare our accommodation

              <ArrowDownRight
                size={17}
                strokeWidth={1.4}
                aria-hidden="true"
              />

            </a>

          </div>

        </div>

        <nav
          className="hl-rooms__directory"
          aria-label="Accommodation collection"
        >

          {rooms.map((room) => (
            <a
              key={room.id}
              href={`#${room.id}`}
            >

              <span className="hl-rooms__directory-number">
                {room.number}
              </span>

              <span className="hl-rooms__directory-content">

                <strong>
                  {room.shortName}
                </strong>

                <small>
                  {room.category}
                </small>

              </span>

              <ArrowDownRight
                size={18}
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
   COMPLETE ROOM COLLECTION
   ========================================================= */

function RoomsCollection() {
  return (
    <section
      className="hl-rooms__collection"
      aria-label="Explore all accommodation"
    >

      <div className="site-container">

        <div className="hl-rooms__collection-heading">

          <span>
            Discover your retreat
          </span>

          <span>
            04 distinctive stays
          </span>

        </div>

        <div className="hl-rooms__collection-grid">

          {rooms.map((room, index) => (
            <RoomEntry
              key={room.id}
              room={room}
              priority={index < 2}
            />
          ))}

        </div>

      </div>

    </section>
  );
}


/* =========================================================
   ACCOMMODATION COMPARISON
   ========================================================= */

function RoomsComparison() {
  const comparisonRows = [
    {
      label: "Room category",
      getValue: (room) => room.category,
    },
    {
      label: "Occupancy",
      getValue: (room) => room.guests,
    },
    {
      label: "Room size",
      getValue: (room) => room.size,
    },
    {
      label: "Bedding",
      getValue: (room) => room.bed,
    },
    {
      label: "View",
      getValue: (room) => room.view,
    },
    {
      label: "Air conditioning",
      getValue: () => "Included",
    },
    {
      label: "Distinctive feature",
      getValue: (room) =>
        room.signatureFeatures[0],
    },
  ];

  return (
    <section
      id="room-comparison"
      className="hl-rooms__comparison"
      aria-labelledby="room-comparison-title"
    >

      <div className="site-container">

        <div className="hl-rooms__section-heading">

          <div>

            <span className="hl-rooms__eyebrow">
              The details that matter
            </span>

            <h2 id="room-comparison-title">
              Find your kind
              <em> of stay.</em>
            </h2>

          </div>

          <p>
            Compare our four accommodation categories
            and choose the space that suits your stay.
          </p>

        </div>

        <div
          className="hl-rooms__comparison-scroll"
          role="region"
          aria-label="Scrollable accommodation comparison table"
          tabIndex={0}
        >

          <table className="hl-rooms__comparison-table">

            <caption className="hl-visually-hidden">
              Comparison of Half Light rooms and suites
            </caption>

            <thead>

              <tr>

                <th scope="col">
                  Accommodation
                </th>

                {rooms.map((room) => (
                  <th
                    key={room.id}
                    scope="col"
                  >

                    <span>
                      {room.number}
                    </span>

                    <Link to={`/rooms/${room.id}`}>
                      {room.name}
                    </Link>

                  </th>
                ))}

              </tr>

            </thead>

            <tbody>

              {comparisonRows.map((row) => (
                <tr key={row.label}>

                  <th scope="row">
                    {row.label}
                  </th>

                  {rooms.map((room) => (
                    <td key={room.id}>

                      {row.getValue(room)}

                    </td>
                  ))}

                </tr>
              ))}

            </tbody>

            <tfoot>

              <tr>

                <th scope="row">
                  Discover more
                </th>

                {rooms.map((room) => (
                  <td key={room.id}>

                    <Link
                      to={`/rooms/${room.id}`}
                      className="hl-rooms__text-link"
                    >

                      Room details

                      <ArrowUpRight
                        size={15}
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />

                    </Link>

                  </td>
                ))}

              </tr>

            </tfoot>

          </table>

        </div>

        <p className="hl-rooms__comparison-hint">
          Swipe horizontally to compare all rooms.
        </p>

      </div>

    </section>
  );
}


/* =========================================================
   COLLECTION CLOSING
   ========================================================= */

function RoomsClosing() {
  return (
    <section
      className="hl-rooms__closing"
      aria-labelledby="rooms-closing-title"
    >

      <div className="site-container">

        <div className="hl-rooms__closing-inner">

          <div>

            <span className="hl-rooms__eyebrow">
              Your time at Half Light
            </span>

            <h2 id="rooms-closing-title">
              Make yourself
              <em> at home.</em>
            </h2>

            <p>
              Find your own rhythm along the coast.
            </p>

          </div>

          <Link
            to="/#reservation"
            className="hl-rooms__primary-link"
          >

            Plan your stay

            <ArrowUpRight
              size={19}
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
   PAGE EXPORT
   ========================================================= */

export default function Rooms() {
  useEffect(() => {
    const previousTitle = document.title;

    document.title =
      "Rooms & Suites | Half Light";

    return () => {
      document.title = previousTitle;
    };
  }, []);

  return (
    <div className="hl-rooms">

      <RoomsIntroduction />

      <RoomsCollection />

      <RoomsComparison />

      <RoomsClosing />

    </div>
  );
}
