
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import daylightHero from "../assets/images/hero/hero-daylight.png";
import afterglowHero from "../assets/images/hero/hero-afterglow.png";

import { useTheme } from "../context/themeContext.js";
import brandLockup from "../assets/images/branding/half-light-brand-lockup.png";

import HeroReservation from "../components/booking/HeroReservation.jsx";
import RoomShowcase from "../components/rooms/RoomShowcase.jsx";
import DiningShowcase from "../components/dining/DiningShowcase.jsx";
import FacilitiesShowcase from "../components/facilities/FacilitiesShowcase.jsx";
import EventsShowcase from "../components/events/EventsShowcase.jsx";
import OffersShowcase from "../components/home/OffersShowcase";
import "../styles/home.css";
import "../styles/homeIntro.css";

gsap.registerPlugin(ScrollTrigger);

function Home() {
  const homeRef = useRef(null);
  const heroRef = useRef(null);

  const { isAfterglow } = useTheme();

  useEffect(() => {
    const context = gsap.context(() => {
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (reducedMotion) return;

      const timeline = gsap.timeline({
        defaults: {
          ease: "power3.out",
        },
      });

      timeline
        .fromTo(
          ".home-hero__image",
          { scale: 1.025 },
          {
            scale: 1,
            duration: 1.6,
            ease: "power2.out",
          },
          0
        )
        .fromTo(
          ".home-hero__overlay",
          { opacity: 0.3 },
          {
            opacity: 1,
            duration: 1.4,
          },
          0
        )
        .fromTo(
          ".home-hero__eyebrow",
          { opacity: 0, y: 10 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
          },
          0.25
        )
        .fromTo(
          ".home-hero__title-main",
          { yPercent: 105 },
          {
            yPercent: 0,
            duration: 1,
          },
          0.35
        )
        .fromTo(
          ".home-hero__title-soft",
          { yPercent: 105 },
          {
            yPercent: 0,
            duration: 1,
          },
          0.48
        )
        .fromTo(
          ".home-hero__intro",
          { opacity: 0, y: 14 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
          },
          0.72
        )
        .fromTo(
          ".home-hero__booking-wrap",
          { opacity: 0, y: 22 },
          {
            opacity: 1,
            y: 0,
            duration: 0.85,
          },
          0.85
        );


// Introduction — signature brand reveal

gsap.fromTo(
  ".home-intro__brand-lockup",
  {
    opacity: 0,
    y: 24,
    scale: 0.98,
  },
  {
    opacity: 1,
    y: 0,
    scale: 1,
    duration: 1.3,
    ease: "power3.out",
    clearProps: "opacity,transform",
    scrollTrigger: {
      trigger: ".home-intro__brand",
      start: "top 88%",
      once: true,
    },
  }
);

gsap.fromTo(
  ".home-intro__brand-caption",
  {
    opacity: 0,
    y: 12,
  },
  {
    opacity: 1,
    y: 0,
    duration: 0.9,
    delay: 0.2,
    ease: "power3.out",
    clearProps: "opacity,transform",
    scrollTrigger: {
      trigger: ".home-intro__brand",
      start: "top 85%",
      once: true,
    },
  }
);

      // Introduction typography
      gsap.fromTo(
        [
          ".home-intro__eyebrow",
          ".home-intro__title",
          ".home-intro__statement",
        ],
        {
          opacity: 0,
          y: 28,
        },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".home-intro",
            start: "top 72%",
            once: true,
          },
        }
      );
    }, homeRef);

    return () => context.revert();
  }, []);

  return (
    <main className="home-page" ref={homeRef}>
      {/* =====================================================
          SECTION 01 — HERO
          ===================================================== */}

<section
  ref={heroRef}
  className={[
    "home-hero",
    isAfterglow
      ? "home-hero--afterglow"
      : "home-hero--daylight",
  ].join(" ")}
>
  {/* Theme-dependent photography */}

  <div
    className="home-hero__image-frame"
    aria-hidden="true"
  >
    <img
      src={daylightHero}
      alt=""
      className="
        home-hero__image
        home-hero__image--daylight
      "
      fetchPriority={isAfterglow ? "low" : "high"}
      decoding="async"
    />

    <img
      src={afterglowHero}
      alt=""
      className="
        home-hero__image
        home-hero__image--afterglow
      "
      fetchPriority={isAfterglow ? "high" : "low"}
      decoding="async"
    />
  </div>

  {/* Photographic contrast */}

  <div
    className="home-hero__overlay"
    aria-hidden="true"
  >
    <div className="home-hero__shade home-hero__shade--daylight" />
    <div className="home-hero__shade home-hero__shade--afterglow" />
  </div>

  {/* Editorial hero content */}

  <div className="home-hero__content site-container">
    <div className="home-hero__copy">

      <p className="home-hero__eyebrow">
        Stay · Discover · Celebrate
      </p>

      <h1 className="home-hero__title">
        <span className="home-hero__title-line">
          <span className="home-hero__title-main">
            From first light
          </span>
        </span>

        <span
          className="
            home-hero__title-line
            home-hero__title-line--soft
          "
        >
          <span className="home-hero__title-soft">
            to afterglow.
          </span>
        </span>
      </h1>

      <div className="home-hero__intro">
        <p>
          Slow mornings by the sea, days filled with
          discovery, and evenings worth staying for.
          Find your own rhythm at Half Light.
        </p>

        <Link
          to="/about"
          className="home-hero__discover"
        >
          <span>Discover Half Light</span>

          <ArrowRight
            size={18}
            strokeWidth={1.5}
            aria-hidden="true"
          />
        </Link>
      </div>

    </div>
  </div>

  {/* Editorial photograph identifier */}

  <div
    className="home-hero__signature site-container"
    aria-hidden="true"
  >
    <div className="home-hero__signature-inner">
      <span className="home-hero__signature-rule" />

      <div className="home-hero__signature-text">
        <span>
          {isAfterglow
            ? "02 / AFTERGLOW"
            : "01 / DAYLIGHT"}
        </span>

        <span>
          {isAfterglow
            ? "The Lunar Pavilion"
            : "Life along the coast"}
        </span>
      </div>
    </div>
  </div>

  {/* Room reservation interface */}

  <div
    id="reservation"
    className="home-hero__booking-wrap"
  >
    <div className="site-container">
      <HeroReservation />
    </div>
  </div>
</section>


      {/* =====================================================
          SECTION 02 — INTRODUCTION
          ===================================================== */}

<section
  id="welcome"
  className="home-intro"
  aria-labelledby="half-light-intro-title"
>
  <div className="home-intro__inner site-container">

    {/* Editorial masthead */}

    <div className="home-intro__masthead">
      <span className="home-intro__eyebrow">
        02 / The Half Light Way
      </span>

      <span className="home-intro__location">
        Sri Lanka · By the sea
      </span>
    </div>

    {/* Main composition */}

    <div className="home-intro__composition">

      {/* Left — Brand philosophy */}

      <div className="home-intro__content">

        <div className="home-intro__statement">

          <span className="home-intro__number">
            A different kind of escape
          </span>

          <p>
            Somewhere between the rhythm of the ocean
            and the warmth of island hospitality,
            there's a place to feel entirely at ease.
          </p>

          <p>
            At Half Light, thoughtful stays, distinctive
            dining and moments of discovery come together
            naturally. Whether you come to unwind,
            reconnect or celebrate, the coast is yours
            to experience.
          </p>

          <Link
            to="/about"
            className="home-intro__link"
          >
            <span>The Half Light story</span>

            <ArrowRight
              size={19}
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </Link>

        </div>
      </div>

      {/* Right — Complete brand composition */}

      <div className="home-intro__brand-column">

        <div className="home-intro__brand">

          {/* Horizontal editorial headline */}

          <div className="home-intro__heading">
            <h2
              id="half-light-intro-title"
              className="home-intro__title"
            >
              Life feels{" "}
              <em className="home-intro__title-soft">
                different
              </em>{" "}
              by the sea.
            </h2>
          </div>

          {/* Approved horizontal brand lockup */}

          <div className="home-intro__brand-lockup">

            <img
              src={brandLockup}
              alt="Half Light — signature lunar monogram and wordmark"
              className="home-intro__brand-image"
              loading="lazy"
              decoding="async"
            />

          </div>

          {/* Signature tagline */}

          <div className="home-intro__brand-caption">

            <span
              className="home-intro__brand-rule"
              aria-hidden="true"
            />

            <p>
              A place to find
              <em> your own rhythm.</em>
            </p>

          </div>
        </div>

      </div>
    </div>

    {/* Editorial section closure */}

    <div className="home-intro__footer">
      <span>Coastal living</span>

      <span>Island hospitality</span>
    </div>

  </div>
</section>


      {/* =====================================================
          SECTION 03 — ROOMS & SUITES
          ===================================================== */}
        <div id="accommodation">
          <RoomShowcase />
        </div>  

      {/* =====================================================
        SECTION 04 — EAT & DRINK
        ===================================================== */}
      <div id="dining">
        <DiningShowcase />
      </div>
        {/* SECTION 05 — FACILITIES & EXPERIENCES */}
      <div id="experiences">
        <FacilitiesShowcase />
      </div>  
      {/* SECTION 06 — OFFERS & PACKAGES */}
      <div id="offers">
        <OffersShowcase />
      </div>
      {/* SECTION 07 — GATHERINGS & EVENTS */}
      <div id="gatherings">
        <EventsShowcase />
      </div>
    </main>
  );
}

export default Home;
