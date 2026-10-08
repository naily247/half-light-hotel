
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

import poolImage from "../../assets/images/facilities/the-pool.png";
import spaImage from "../../assets/images/facilities/wellness-spa.png";
import gymImage from "../../assets/images/facilities/facility-fitness.png";
import loungeImage from "../../assets/images/facilities/hotel-lounge.png";

import "../../styles/facilitiesShowcase.css";

const facilities = [
  {
    number: "01",
    title: "The Pool",
    category: "SWIM & UNWIND",
    description:
      "Slow mornings, quiet afternoons, and a moment away from the city's rhythm.",
    image: poolImage,
    alt: "Architectural swimming pool at Half Light",
  },
  {
    number: "02",
    title: "Wellness & Spa",
    category: "REST & RESTORE",
    description:
      "Thoughtfully designed spaces to slow down, reconnect, and restore your balance.",
    image: spaImage,
    alt: "Calm wellness and spa interior at Half Light",
  },
  {
    number: "03",
    title: "Fitness Centre",
    category: "MOVE & RECHARGE",
    description:
      "Everything you need to maintain your routine in a considered, contemporary space.",
    image: gymImage,
    alt: "Contemporary fitness centre at Half Light",
  },
  {
    number: "04",
    title: "The Lounge",
    category: "PAUSE & CONNECT",
    description:
      "A comfortable place for conversation, considered drinks, or a quiet afternoon.",
    image: loungeImage,
    alt: "Hotel lounge overlooking a rainy garden",
  },
];

export default function FacilitiesShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [viewerIndex, setViewerIndex] = useState(null);

  const active = facilities[activeIndex];

  return (
    <section
      className="facilities-showcase"
      aria-labelledby="facilities-title"
    >
      <div className="facilities-showcase__inner site-container">
        <header className="facilities-showcase__heading">
          <span className="facilities-showcase__eyebrow">
            05 / FACILITIES & EXPERIENCES
          </span>

          <div className="facilities-showcase__heading-row">
            <h2 id="facilities-title">
              Beyond <em>the room.</em>
            </h2>

            <p>
              Four ways to unwind.
              <br />
              More reasons to stay.
            </p>
          </div>
        </header>

        <div
          className="facilities-showcase__panels"
          aria-label="Explore our four facilities"
          onMouseLeave={() => setActiveIndex(0)}
        >
          {facilities.map((facility, index) => {
            const isActive = activeIndex === index;

            return (
              <button
                key={facility.number}
                type="button"
                className={`facilities-showcase__panel ${
                  isActive ? "is-active" : ""
                }`}
                onMouseEnter={() => setActiveIndex(index)}
                onFocus={() => setActiveIndex(index)}
                onClick={() => {
                  setActiveIndex(index);
                  setViewerIndex(index);
                }}
                aria-label={`View ${facility.title}`}
                aria-haspopup="dialog"
              >
                <img
                  src={facility.image}
                  alt=""
                  loading="lazy"
                  decoding="async"
                />

                <span className="facilities-showcase__shade" />

                <span className="facilities-showcase__panel-number">
                  {facility.number} / 04
                </span>

                <span className="facilities-showcase__panel-bottom">
                  <span className="facilities-showcase__panel-copy">
                    <span className="facilities-showcase__panel-category">
                      {facility.category}
                    </span>

                    <span className="facilities-showcase__panel-title">
                      {facility.title}
                    </span>
                  </span>

                  <span className="facilities-showcase__panel-icon">
                    <ArrowUpRight size={18} strokeWidth={1.5} />
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="facilities-showcase__bottom">
          <div className="facilities-showcase__bottom-copy">
            <span className="facilities-showcase__active-number">
              {active.number} / 04
            </span>

            <p aria-live="polite">{active.description}</p>
          </div>

          <Link
            to="/facilities"
            className="facilities-showcase__discover"
          >
            EXPLORE FACILITIES
            <ArrowUpRight size={17} strokeWidth={1.5} />
          </Link>
        </div>
      </div>

      {viewerIndex !== null && (
        <div
          className="facilities-showcase__viewer"
          role="presentation"
          onClick={() => setViewerIndex(null)}
        >
          <div
            className="facilities-showcase__viewer-content"
            role="dialog"
            aria-modal="true"
            aria-label={facilities[viewerIndex].title}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="facilities-showcase__viewer-close"
              onClick={() => setViewerIndex(null)}
              aria-label="Close image viewer"
              autoFocus
            >
              CLOSE ×
            </button>

            <img
              src={facilities[viewerIndex].image}
              alt={facilities[viewerIndex].alt}
            />

            <div className="facilities-showcase__viewer-caption">
              <span>{facilities[viewerIndex].category}</span>
              <h3>{facilities[viewerIndex].title}</h3>
              <p>{facilities[viewerIndex].description}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
