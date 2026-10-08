
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import heroImage from "../assets/images/half-light-exterior-hero.png";
import lobbyDetailImage from "../assets/images/half-light-lobby-detail.png";

import HeroReservation from "../components/booking/HeroReservation.jsx";
import RoomShowcase from "../components/rooms/RoomShowcase.jsx";
import DiningShowcase from "../components/dining/DiningShowcase.jsx";
import FacilitiesShowcase from "../components/facilities/FacilitiesShowcase.jsx";
import EventsShowcase from "../components/events/EventsShowcase.jsx";

import "../styles/home.css";

gsap.registerPlugin(ScrollTrigger);

function Home() {
  const homeRef = useRef(null);
  const heroRef = useRef(null);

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
          { scale: 1.045 },
          {
            scale: 1.01,
            duration: 1.8,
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

      // Hero parallax
      gsap.to(".home-hero__image-frame", {
        yPercent: 2,
        ease: "none",
        scrollTrigger: {
          trigger: heroRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      // Introduction photograph reveal
      gsap.fromTo(
        ".home-intro__image-reveal",
        {
          clipPath: "inset(100% 0% 0% 0%)",
        },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 1.25,
          ease: "power3.inOut",
          scrollTrigger: {
            trigger: ".home-intro__image-column",
            start: "top 82%",
            once: true,
          },
        }
      );

      gsap.fromTo(
        ".home-intro__image",
        { scale: 1.08 },
        {
          scale: 1,
          duration: 1.5,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".home-intro__image-column",
            start: "top 82%",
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

      <section className="home-hero" ref={heroRef}>
        <div className="home-hero__image-frame">
          <img
            className="home-hero__image"
            src={heroImage}
            alt="Half Light boutique hotel illuminated at dusk"
            fetchPriority="high"
            decoding="async"
          />
        </div>

        <div className="home-hero__overlay" />

        <div className="home-hero__content site-container">
          <div className="home-hero__copy">
            <p className="home-hero__eyebrow">
              Hotel · Dining · Gatherings
            </p>

            <h1 className="home-hero__title">
              <span className="home-hero__title-line">
                <span className="home-hero__title-main">
                  Between the rush
                </span>
              </span>

              <span className="home-hero__title-line home-hero__title-line--soft">
                <span className="home-hero__title-soft">
                  and the quiet.
                </span>
              </span>
            </h1>

            <div className="home-hero__intro">
              <p>
                Thoughtfully designed rooms, memorable dining,
                and spaces to come together. A quieter side of
                the city awaits.
              </p>

              <Link
                to="/about"
                className="home-hero__discover"
              >
                <span>Explore the hotel</span>
                <ArrowRight
                  size={17}
                  strokeWidth={1.5}
                />
              </Link>
            </div>
          </div>
        </div>

        <div className="home-hero__booking-wrap">
          <div className="site-container">
            <HeroReservation />
          </div>
        </div>
      </section>


      {/* =====================================================
          SECTION 02 — INTRODUCTION
          ===================================================== */}

      <section className="home-intro">
        <div className="home-intro__inner site-container">
          <div className="home-intro__composition">
            {/* Left — Editorial content */}

            <div className="home-intro__content">
              <div className="home-intro__heading">
                <p className="eyebrow home-intro__eyebrow">
                  02 / Welcome to Half Light
                </p>

                <h2 className="home-intro__title">
                  <span>A quieter</span>

                  <span className="home-intro__title-soft">
                    way to stay
                  </span>

                  <span>in the city.</span>
                </h2>
              </div>

              <div className="home-intro__statement">
                <span className="home-intro__number">
                  Our philosophy
                </span>

                <p>
                  Between the energy of the city and moments
                  of calm, Half Light offers thoughtfully
                  designed spaces for staying, dining and
                  gathering.
                </p>

                <Link
                  to="/about"
                  className="home-intro__link"
                >
                  <span>Our story</span>

                  <ArrowRight
                    size={17}
                    strokeWidth={1.5}
                  />
                </Link>
              </div>
            </div>

            {/* Right — Hotel photograph */}

            <div className="home-intro__image-column">
              <div className="home-intro__image-reveal">
                <img
                  src={lobbyDetailImage}
                  alt="Warmly illuminated entrance and lobby at Half Light"
                  className="home-intro__image"
                  loading="lazy"
                  decoding="async"
                />
              </div>

              <div className="home-intro__caption">
                <span>Half Light</span>
                <span>City · Evening</span>
              </div>
            </div>
          </div>

          <div className="home-intro__footer">
            <span>Stay · Dine · Gather</span>
            <span>Discover Half Light</span>
          </div>
        </div>
      </section>


      {/* =====================================================
          SECTION 03 — ROOMS & SUITES
          ===================================================== */}

        <RoomShowcase />

      {/* =====================================================
        SECTION 04 — EAT & DRINK
        ===================================================== */}

        <DiningShowcase />

        {/* SECTION 05 — FACILITIES & EXPERIENCES */}

        <FacilitiesShowcase />

      {/* SECTION 06 — GATHERINGS & EVENTS */}

      <EventsShowcase />
    </main>
  );
}

export default Home;
