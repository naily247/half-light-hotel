import { useState } from "react";
import { Link } from "react-router-dom";

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  UsersRound,
  Maximize,
  BedDouble,
} from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "motion/react";

import { rooms } from "../../data/roomsData.js";

import "../../styles/roomShowcase.css";


/* =========================================================
   SIGNATURE STAY EXPLORER
   ========================================================= */

function RoomShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);

  const prefersReducedMotion = useReducedMotion();

  const activeRoom = rooms[activeIndex];

  const roomCount = String(rooms.length).padStart(2, "0");

  const previousIndex =
    (activeIndex - 1 + rooms.length) % rooms.length;

  const nextIndex =
    (activeIndex + 1) % rooms.length;

  const previousRoom = rooms[previousIndex];
  const nextRoom = rooms[nextIndex];

  const selectRoom = (index) => {
    setActiveIndex(
      (index + rooms.length) % rooms.length
    );
  };

  const imageTransition = prefersReducedMotion
    ? { duration: 0 }
    : {
        duration: 0.45,
        ease: [0.22, 1, 0.36, 1],
      };

  const contentTransition = prefersReducedMotion
    ? { duration: 0 }
    : {
        duration: 0.3,
        ease: "easeOut",
      };

  return (
    <section
      id="rooms"
      className="room-showcase"
      aria-labelledby="room-showcase-title"
    >
      <div className="site-container">

        {/* =============================================
            SECTION MASTHEAD
            ============================================= */}

        <div className="room-showcase__top">

          <span className="room-showcase__eyebrow">
            03 / The Stay Collection
          </span>

          <span className="room-showcase__counter">
            Four distinctive stays
          </span>

        </div>

        {/* =============================================
            EDITORIAL HEADING
            ============================================= */}

        <div className="room-showcase__heading">

          <h2 id="room-showcase-title">
            Make yourself <em>at home.</em>
          </h2>

        </div>

        {/* =============================================
            MAIN ACCOMMODATION EXPLORER
            ============================================= */}

        <div className="room-showcase__explorer">

          {/* ===========================================
              LEFT — PHOTOGRAPHIC EXPERIENCE
              =========================================== */}

          <div className="room-showcase__visual">

            <div className="room-showcase__image-wrap">

              {rooms.map((room, index) => (
                <motion.img
                  key={room.id}
                  src={room.image}
                  alt={
                    activeIndex === index
                      ? room.alt
                      : ""
                  }
                  aria-hidden={
                    activeIndex !== index
                  }
                  className="room-showcase__image"
                  initial={false}
                  animate={{
                    opacity:
                      activeIndex === index
                        ? 1
                        : 0,
                  }}
                  transition={imageTransition}
                  style={{
                    zIndex:
                      activeIndex === index
                        ? 1
                        : 0,
                  }}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                />
              ))}

            </div>

            {/* =========================================
                PHOTOGRAPHIC ROOM SELECTORS
                ========================================= */}

            <div
              className="room-showcase__thumbnails"
              role="group"
              aria-label="Select accommodation category"
            >

              {rooms.map((room, index) => {
                const isActive =
                  activeIndex === index;

                return (
                  <button
                    key={room.id}
                    type="button"
                    className={[
                      "room-showcase__thumbnail",
                      isActive ? "is-active" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    aria-label={`View ${room.name}`}
                    aria-pressed={isActive}
                    aria-controls="room-showcase-details"
                    onClick={() => selectRoom(index)}
                  >

                    <span className="room-showcase__thumbnail-image">

                      <img
                        src={room.image}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                      />

                    </span>

                    <span className="room-showcase__thumbnail-name">
                      {room.shortName}
                    </span>

                    <span
                      className="room-showcase__thumbnail-indicator"
                      aria-hidden="true"
                    />

                  </button>
                );
              })}

            </div>

          </div>

          {/* ===========================================
              RIGHT — CURATED ROOM INTRODUCTION
              =========================================== */}

          <div
            id="room-showcase-details"
            className="room-showcase__details"
          >

            <div className="room-showcase__information">

              {rooms.map((room, index) => {
                const isActive =
                  index === activeIndex;

                return (
                  <motion.div
                    key={room.id}
                    className="room-showcase__room-content"
                    aria-hidden={!isActive}
                    initial={false}
                    animate={{
                      opacity: isActive ? 1 : 0,

                      y: prefersReducedMotion
                        ? 0
                        : isActive
                          ? 0
                          : 5,
                    }}
                    transition={contentTransition}
                    style={{
                      visibility: isActive
                        ? "visible"
                        : "hidden",

                      pointerEvents: isActive
                        ? "auto"
                        : "none",
                    }}
                  >

                    <span className="room-showcase__number">
                      {room.number} / {room.category}
                    </span>

                    <h3>
                      {room.name}
                    </h3>

                    <p className="room-showcase__description">
                      {room.description}
                    </p>

                    {/* Essential specifications only */}

                    <ul
                      className="room-showcase__specs"
                      aria-label="Room specifications"
                    >

                      <li className="room-showcase__spec">

                        <UsersRound
                          size={21}
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />

                        <span>
                          {room.guests}
                        </span>

                      </li>

                      <li className="room-showcase__spec">

                        <Maximize
                          size={20}
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />

                        <span>
                          {room.size}
                        </span>

                      </li>

                      <li className="room-showcase__spec">

                        <BedDouble
                          size={22}
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />

                        <span>
                          {room.bed}
                        </span>

                      </li>

                    </ul>

                  </motion.div>
                );
              })}

            </div>

            {/* =========================================
                ROOM ACTIONS
                ========================================= */}

            <div className="room-showcase__actions">

              <Link
                to={`/rooms/${activeRoom.id}`}
                className="room-showcase__link"
              >

                <span>
                  Explore room
                </span>

                <ArrowUpRight
                  size={20}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />

              </Link>

              {/* Previous / next navigation */}

              <div
                className="room-showcase__controls"
                role="group"
                aria-label="Browse accommodation collection"
              >

                <button
                  type="button"
                  className="room-showcase__browse-button room-showcase__browse-button--previous"
                  onClick={() =>
                    selectRoom(previousIndex)
                  }
                  aria-label={`Previous room: ${previousRoom.name}`}
                >

                  <span className="room-showcase__browse-icon">

                    <ArrowLeft
                      size={22}
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />

                  </span>

                  <span className="room-showcase__browse-label">
                    Previous
                  </span>

                </button>

                <div className="room-showcase__progress">

                  <span className="room-showcase__progress-count">

                    {activeRoom.number}

                    <span>/</span>

                    {roomCount}

                  </span>

                  <div
                    className="room-showcase__progress-track"
                    aria-hidden="true"
                  >

                    {rooms.map((room, index) => (
                      <span
                        key={room.id}
                        className={
                          index === activeIndex
                            ? "is-active"
                            : ""
                        }
                      />
                    ))}

                  </div>

                </div>

                <button
                  type="button"
                  className="room-showcase__browse-button room-showcase__browse-button--next"
                  onClick={() =>
                    selectRoom(nextIndex)
                  }
                  aria-label={`Next room: ${nextRoom.name}`}
                >

                  <span className="room-showcase__browse-label">
                    Next
                  </span>

                  <span className="room-showcase__browse-icon">

                    <ArrowRight
                      size={22}
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />

                  </span>

                </button>

              </div>

            </div>

          </div>

        </div>

        {/* Accessible room selection announcement */}

        <span
          className="room-showcase__sr-only"
          aria-live="polite"
          aria-atomic="true"
        >
          {activeRoom.name}, {activeRoom.category},
          room {activeRoom.number} of {roomCount}.
        </span>

        {/* =============================================
            SECTION CLOSURE
            ============================================= */}

        <div className="room-showcase__footer">

          <Link to="/rooms">

            View all accommodation

            <ArrowUpRight
              size={18}
              strokeWidth={1.5}
              aria-hidden="true"
            />

          </Link>

        </div>

      </div>
    </section>
  );
}

export default RoomShowcase;