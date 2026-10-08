
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import aboutImage from "../assets/images/facilities/hotel-lounge.png";

import "../styles/about.css";

gsap.registerPlugin(ScrollTrigger);

const principles = [
  {
    number: "01",
    title: "Considered.",
    description:
      "Every detail has a purpose, from the spaces we create to the moments you experience.",
  },
  {
    number: "02",
    title: "Personal.",
    description:
      "Genuine, attentive hospitality that feels natural, thoughtful, and distinctly human.",
  },
  {
    number: "03",
    title: "Unhurried.",
    description:
      "The freedom to slow down, settle in, and experience the city at your own pace.",
  },
];

export default function About() {
  const pageRef = useRef(null);

  useEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduceMotion) return;

    const context = gsap.context(() => {
      gsap.fromTo(
        ".about__intro-content > *",
        {
          opacity: 0,
          y: 18,
        },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.08,
          ease: "power2.out",
        }
      );

      gsap.fromTo(
        ".about__intro-image",
        {
          opacity: 0,
          y: 20,
        },
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          delay: 0.15,
          ease: "power2.out",
        }
      );

      gsap.fromTo(
        ".about__philosophy",
        {
          opacity: 0,
          y: 20,
        },
        {
          opacity: 1,
          y: 0,
          duration: 0.75,
          ease: "power2.out",
          scrollTrigger: {
            trigger: ".about__philosophy",
            start: "top 90%",
            once: true,
          },
        }
      );
    }, pageRef);

    return () => context.revert();
  }, []);

  return (
    <main className="about" ref={pageRef}>
      {/* SECTION 01 — OUR STORY */}
      <section
        className="about__intro"
        aria-labelledby="about-heading"
      >
        <div className="site-container">
          <div className="about__intro-topline">
            <span>01 / ABOUT HALF LIGHT</span>
            <span>OUR STORY — THE HOTEL</span>
          </div>

          <div className="about__intro-layout">
            <div className="about__intro-content">
              <span className="about__eyebrow">
                A DIFFERENT RHYTHM
              </span>

              <h1 id="about-heading">
                A different
                <br />
                kind of <em>arrival.</em>
              </h1>

              <p className="about__lead">
                A quieter way to experience the city.
              </p>

              <p className="about__description">
                Half Light is a contemporary retreat
                inspired by the moments between movement
                and stillness. Thoughtful design, genuine
                hospitality, and a sense of calm come
                together to create a place that feels
                both connected and comfortably removed
                from the rush outside.
              </p>

              <p className="about__description">
                Whether you're here to stay, dine, or
                gather, we believe the most memorable
                experiences are the ones that feel
                effortless.
              </p>

              <div className="about__signature">
                <span>STAY</span>
                <span className="about__signature-dot" />
                <span>DINE</span>
                <span className="about__signature-dot" />
                <span>GATHER</span>
              </div>
            </div>

            <figure className="about__intro-image">
              <img
                src={aboutImage}
                alt="Contemporary lounge with garden views and softly lit interiors"
                loading="eager"
              />

              <figcaption>
                <span>HALF LIGHT</span>
                <span>THE EXPERIENCE / 01</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* SECTION 02 — OUR PHILOSOPHY */}
      <section
        className="about__philosophy"
        aria-labelledby="about-philosophy-heading"
      >
        <div className="site-container">
          <div className="about__philosophy-heading">
            <div>
              <span className="about__eyebrow">
                02 / OUR PHILOSOPHY
              </span>

              <h2 id="about-philosophy-heading">
                The beauty of <em>less.</em>
              </h2>
            </div>

            <p>
              Three simple ideas shape the
              Half Light experience.
            </p>
          </div>

          <div className="about__principles">
            {principles.map((principle) => (
              <article
                className="about__principle"
                key={principle.number}
              >
                <span className="about__principle-number">
                  {principle.number} / 03
                </span>

                <h3>{principle.title}</h3>

                <p>{principle.description}</p>
              </article>
            ))}
          </div>

          <div className="about__philosophy-bottom">
            <span>THE HALF LIGHT WAY</span>
            <span>THOUGHTFULLY, ALWAYS.</span>
          </div>
        </div>
      </section>
    </main>
  );
}
