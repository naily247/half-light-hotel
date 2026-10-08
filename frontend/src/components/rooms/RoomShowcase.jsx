
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
} from "lucide-react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "motion/react";

import standardImage from "../../assets/images/rooms/the-standard.png";
import cornerImage from "../../assets/images/rooms/the-corner.png";
import studioImage from "../../assets/images/rooms/the-studio.png";
import suiteImage from "../../assets/images/rooms/half-light-suite.png";

import "../../styles/roomShowcase.css";

const rooms = [
  {
    id: "the-standard",
    name: "The Standard",
    description:
      "An inviting retreat shaped by natural textures, soft daylight and thoughtful simplicity.",
    guests: "2 guests",
    size: "28 m²",
    bed: "King bed",
    image: standardImage,
  },
  {
    id: "the-corner",
    name: "The Corner",
    description:
      "A brighter perspective on the city, with generous corner windows and space to unwind.",
    guests: "2 guests",
    size: "35 m²",
    bed: "King bed",
    image: cornerImage,
  },
  {
    id: "the-studio",
    name: "The Studio",
    description:
      "Room to settle in, with a relaxed living area and an open, considered layout.",
    guests: "2–3 guests",
    size: "43 m²",
    bed: "King bed",
    image: studioImage,
  },
  {
    id: "half-light-suite",
    name: "The Half Light Suite",
    description:
      "Our most spacious stay, bringing together quiet privacy and understated indulgence.",
    guests: "2–4 guests",
    size: "65 m²",
    bed: "King bed",
    image: suiteImage,
  },
];

const SLIDE_INTERVAL = 5000;

function RoomShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [cycle, setCycle] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const [isInView, setIsInView] = useState(false);

  const prefersReducedMotion = useReducedMotion();

  const activeRoom = rooms[activeIndex];
  const roomNumber = String(activeIndex + 1).padStart(2, "0");

  // Only autoplay when the section is visible.
  useEffect(() => {
    const section = document.getElementById("rooms");

    if (!section) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { threshold: 0.35 }
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  // Pause autoplay when the browser tab is hidden.
  useEffect(() => {
    const updateVisibility = () => {
      setIsVisible(!document.hidden);
    };

    updateVisibility();

    document.addEventListener(
      "visibilitychange",
      updateVisibility
    );

    return () => {
      document.removeEventListener(
        "visibilitychange",
        updateVisibility
      );
    };
  }, []);

  // Automatic room transition every five seconds.
  useEffect(() => {
    if (
      !isVisible ||
      !isInView ||
      prefersReducedMotion
    ) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setActiveIndex((current) =>
        (current + 1) % rooms.length
      );
    }, SLIDE_INTERVAL);

    return () => window.clearTimeout(timer);
  }, [
    activeIndex,
    cycle,
    isVisible,
    isInView,
    prefersReducedMotion,
  ]);

  const selectRoom = (index) => {
    setActiveIndex(
      (index + rooms.length) % rooms.length
    );

    // Restart autoplay countdown.
    setCycle((current) => current + 1);
  };

  const changeRoom = (direction) => {
    selectRoom(activeIndex + direction);
  };

  const imageTransition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.5, ease: "easeInOut" };

  const textTransition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.3, ease: "easeOut" };

  return (
    <section
      className="room-showcase"
      id="rooms"
      aria-label="Rooms and suites"
    >
      <div className="site-container">
        <div className="room-showcase__top">
          <span className="room-showcase__eyebrow">
            03 / Accommodation
          </span>

          <span className="room-showcase__counter">
            The collection — {roomNumber} / 04
          </span>
        </div>

        <div className="room-showcase__heading">
          <h2>
            Spaces to <em>stay.</em>
          </h2>

          <p>
            Four ways to experience Half Light.
            Each with a character of its own.
          </p>
        </div>

        <div className="room-showcase__viewer">
          <div className="room-showcase__image-wrap">
            <AnimatePresence
              mode="wait"
              initial={false}
            >
              <motion.img
                key={activeRoom.id}
                src={activeRoom.image}
                alt={`${activeRoom.name} at Half Light`}
                className="room-showcase__image"
                initial={
                  prefersReducedMotion
                    ? false
                    : {
                        opacity: 0,
                        scale: 1.025,
                      }
                }
                animate={{
                  opacity: 1,
                  scale: 1,
                }}
                exit={{ opacity: 0 }}
                transition={imageTransition}
              />
            </AnimatePresence>

            <span className="room-showcase__image-label">
              Half Light / {roomNumber}
            </span>
          </div>

          <div className="room-showcase__details">
            <div className="room-showcase__information">
              <AnimatePresence
                mode="wait"
                initial={false}
              >
                <motion.div
                  key={activeRoom.id}
                  initial={
                    prefersReducedMotion
                      ? false
                      : {
                          opacity: 0,
                          y: 10,
                        }
                  }
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  exit={{
                    opacity: 0,
                    y: -7,
                  }}
                  transition={textTransition}
                >
                  <p className="room-showcase__number">
                    Room {roomNumber}
                  </p>

                  <h3>{activeRoom.name}</h3>

                  <p className="room-showcase__description">
                    {activeRoom.description}
                  </p>

                  <div className="room-showcase__specs">
                    <span>{activeRoom.guests}</span>
                    <span>{activeRoom.size}</span>
                    <span>{activeRoom.bed}</span>
                  </div>

                  <Link
                    to={`/rooms/${activeRoom.id}`}
                    className="room-showcase__link"
                  >
                    Explore room

                    <ArrowUpRight
                      size={17}
                      strokeWidth={1.5}
                    />
                  </Link>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="room-showcase__controls">
              <div
                className="room-showcase__progress"
                role="group"
                aria-label="Select a room"
              >
                {rooms.map((room, index) => (
                  <button
                    key={room.id}
                    type="button"
                    className={
                      index === activeIndex
                        ? "room-showcase__progress-item is-active"
                        : "room-showcase__progress-item"
                    }
                    aria-label={`View ${room.name}`}
                    aria-current={
                      index === activeIndex
                        ? "true"
                        : undefined
                    }
                    onClick={() => selectRoom(index)}
                  />
                ))}
              </div>

              <div className="room-showcase__arrows">
                <button
                  type="button"
                  onClick={() => changeRoom(-1)}
                  aria-label="Previous room"
                >
                  <ArrowLeft
                    size={20}
                    strokeWidth={1.4}
                  />
                </button>

                <button
                  type="button"
                  onClick={() => changeRoom(1)}
                  aria-label="Next room"
                >
                  <ArrowRight
                    size={20}
                    strokeWidth={1.4}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="room-showcase__footer">
          <span>
            Designed for different ways of staying.
          </span>

          <Link to="/rooms">
            View all rooms

            <ArrowUpRight
              size={16}
              strokeWidth={1.5}
            />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default RoomShowcase;
