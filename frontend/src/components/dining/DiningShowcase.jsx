
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "motion/react";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import sriLankan from "../../assets/images/dining/cuisine-sri-lankan.png";
import indian from "../../assets/images/dining/cuisine-indian.png";
import chinese from "../../assets/images/dining/cuisine-chinese.png";
import italian from "../../assets/images/dining/cuisine-italian.png";
import continental from "../../assets/images/dining/cuisine-continental.png";

import "../../styles/diningShowcase.css";

const cuisines = [
  {
    id: "sri-lankan",
    name: "Sri Lankan",
    label: "LOCAL FAVOURITES",
    image: sriLankan,
    description:
      "From comforting hoppers to freshly prepared kottu, discover the flavours that feel like home.",
    detail: "HOPPERS · KOTTU · POL ROTI",
    color: "#D5B49B",
    deep: "#AE7762",
    soft: "#E8D6C5",
  },
  {
    id: "indian",
    name: "Indian",
    label: "REGIONAL SPECIALITIES",
    image: indian,
    description:
      "A journey through India's regional kitchens, with fragrant spices, rich traditions and familiar favourites.",
    detail: "DOSA · BIRYANI · TANDOOR",
    color: "#D6B77D",
    deep: "#A77A45",
    soft: "#E9DAB7",
  },
  {
    id: "chinese",
    name: "Chinese",
    label: "BOLD & BALANCED",
    image: chinese,
    description:
      "From delicate dim sum to richly seasoned wok favourites, a celebration of texture and taste.",
    detail: "DIM SUM · NOODLES · WOK",
    color: "#A6B2A1",
    deep: "#647E6C",
    soft: "#D5DCCF",
  },
  {
    id: "italian",
    name: "Italian",
    label: "MADE FOR SHARING",
    image: italian,
    description:
      "Golden pizza, beautiful pasta, rustic small plates and something sweet to finish.",
    detail: "PIZZA · PASTA · TIRAMISU",
    color: "#C9A49B",
    deep: "#A2675C",
    soft: "#E7CDC5",
  },
  {
    id: "continental",
    name: "Continental",
    label: "CONTEMPORARY CLASSICS",
    image: continental,
    description:
      "Thoughtfully prepared classics, comforting favourites and a little indulgence for every occasion.",
    detail: "GRILL · CLASSICS · SEASONAL",
    color: "#B6B2A5",
    deep: "#777B70",
    soft: "#DCD9D0",
  },
];

const AUTOPLAY_DELAY = 6500;

const foodVariants = {
  enter: (direction) => ({
    x: direction > 0 ? "55%" : "-55%",
    y: direction > 0 ? "32%" : "-32%",
    rotate: direction > 0 ? 42 : -42,
    scale: 0.65,
    opacity: 0,
  }),
  center: {
    x: "0%",
    y: "0%",
    rotate: 0,
    scale: 1,
    opacity: 1,
  },
  exit: (direction) => ({
    x: direction > 0 ? "-65%" : "65%",
    y: direction > 0 ? "-45%" : "45%",
    rotate: direction > 0 ? -42 : 42,
    scale: 0.72,
    opacity: 0,
  }),
};

export default function DiningShowcase() {
  const [active, setActive] = useState(0);
  const [direction, setDirection] = useState(1);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);

  const sectionRef = useRef(null);
  const reducedMotion = useReducedMotion();

  const cuisine = cuisines[active];

  const selectCuisine = useCallback((index) => {
    setActive((current) => {
      if (current === index) return current;
      setDirection(index > current ? 1 : -1);
      return index;
    });
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.3 }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || paused || reducedMotion) return undefined;

    const timer = window.setTimeout(() => {
      setDirection(1);
      setActive((current) => (current + 1) % cuisines.length);
    }, AUTOPLAY_DELAY);

    return () => window.clearTimeout(timer);
  }, [active, visible, paused, reducedMotion]);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) setPaused(true);
    };

    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      document.removeEventListener(
        "visibilitychange",
        handleVisibility
      );
    };
  }, []);

  return (
    <section
      id="dining"
      ref={sectionRef}
      className="hl-dining"
      aria-label="Eat and drink at Half Light"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setPaused(false);
        }
      }}
      style={{
        "--dining-accent": cuisine.color,
        "--dining-deep": cuisine.deep,
        "--dining-soft": cuisine.soft,
      }}
    >
      <div className="site-container hl-dining__container">
  <div className="hl-dining__stage">
    <div className="hl-dining__topline">
      <span>04 / EAT &amp; DRINK</span>
    </div>
          <motion.div
            className="hl-dining__wash"
            initial={false}
            animate={{
              backgroundColor: cuisine.soft,
            }}
            transition={{ duration: reducedMotion ? 0 : 0.85 }}
            aria-hidden="true"
          />

          <motion.div
            className="hl-dining__blob"
            initial={false}
            animate={{
              backgroundColor: cuisine.color,
              borderRadius:
                active % 2 === 0
                  ? "42% 58% 65% 35% / 38% 45% 55% 62%"
                  : "58% 42% 35% 65% / 52% 37% 63% 48%",
              rotate: active * 13,
              scale: active % 2 === 0 ? 1 : 1.06,
            }}
            transition={{
              duration: reducedMotion ? 0 : 1.05,
              ease: [0.22, 1, 0.36, 1],
            }}
            aria-hidden="true"
          />

          <div className="hl-dining__copy">
            <p className="hl-dining__eyebrow">
              A DIFFERENT KIND OF DINING EXPERIENCE
            </p>

            <h2>
              EAT <span>&amp;</span>
              <br />
              DRINK<span className="hl-dining__period">.</span>
            </h2>

            <p className="hl-dining__intro">
              A table for every taste. Explore thoughtfully prepared
              favourites from near and far.
            </p>

            <div className="hl-dining__active-copy">
              <AnimatePresence mode="wait">
                <motion.div
                  key={cuisine.id}
                  initial={
                    reducedMotion
                      ? false
                      : { opacity: 0, y: 15 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  exit={
                    reducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: -12 }
                  }
                  transition={{
                    duration: reducedMotion ? 0 : 0.3,
                  }}
                >
                  <p className="hl-dining__label">
                    {cuisine.label}
                  </p>
                  <h3>{cuisine.name}</h3>
                  <p className="hl-dining__description">
                    {cuisine.description}
                  </p>
                  <p className="hl-dining__detail">
                    {cuisine.detail}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            <div
              className="hl-dining__choices"
              role="group"
              aria-label="Choose a cuisine"
            >
              {cuisines.map((item, index) => (
                <button
                  type="button"
                  key={item.id}
                  className={`hl-dining__choice ${
                    index === active
                      ? "hl-dining__choice--active"
                      : ""
                  }`}
                  onClick={() => selectCuisine(index)}
                  aria-label={`Show ${item.name} cuisine`}
                  aria-pressed={index === active}
                  title={item.name}
                >
                  <span className="hl-dining__choice-image">
                    <img src={item.image} alt="" />
                  </span>
                  <span className="hl-dining__choice-name">
                    {item.name}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="hl-dining__visual">
            <motion.div
              className="hl-dining__visual-ring"
              animate={{
                borderColor: cuisine.deep,
              }}
              transition={{ duration: 0.7 }}
              aria-hidden="true"
            />

            <AnimatePresence
              initial={false}
              custom={direction}
            >
              <motion.img
                key={cuisine.id}
                src={cuisine.image}
                alt={`${cuisine.name} food selection`}
                className="hl-dining__main-food"
                custom={direction}
                variants={foodVariants}
                initial={reducedMotion ? false : "enter"}
                animate="center"
                exit={reducedMotion ? { opacity: 0 } : "exit"}
                transition={{
                  x: {
                    duration: reducedMotion ? 0 : 0.95,
                    ease: [0.22, 1, 0.36, 1],
                  },
                  y: {
                    duration: reducedMotion ? 0 : 0.95,
                    ease: [0.22, 1, 0.36, 1],
                  },
                  rotate: {
                    duration: reducedMotion ? 0 : 0.95,
                    ease: [0.22, 1, 0.36, 1],
                  },
                  scale: {
                    duration: reducedMotion ? 0 : 0.95,
                  },
                  opacity: {
                    duration: reducedMotion ? 0 : 0.45,
                  },
                }}
                draggable={false}
              />
            </AnimatePresence>

            <motion.div
              className="hl-dining__orbit"
              animate={{
                rotate: active * 35,
              }}
              transition={{
                duration: reducedMotion ? 0 : 1,
              }}
              aria-hidden="true"
            >
              <span className="hl-dining__orbit-dot" />
              <span className="hl-dining__orbit-cross">✳</span>
            </motion.div>

            <div className="hl-dining__visual-caption">
              <span>THE HALF LIGHT TABLE</span>
              <span>
                {String(active + 1).padStart(2, "0")} /{" "}
                {String(cuisines.length).padStart(2, "0")}
              </span>
            </div>
          </div>

      </div>

      <div className="hl-dining__bottom">
        <p>
          Good food, considered drinks, and reasons to stay a little longer.
        </p>

        <div className="hl-dining__links">
          <Link to="/dining">
            Explore dining <ArrowUpRight size={17} />
          </Link>

          <Link to="/table-reservation">
            Reserve a table <ArrowRight size={17} />
          </Link>
        </div>
      </div>
      </div>
    </section>
  );
}
