
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
} from "lucide-react";

import poolImage from "../assets/images/facilities/the-pool.png";
import poolDetail from "../assets/images/facilities/pool-detail.png";

import spaImage from "../assets/images/facilities/wellness-spa.png";
import spaDetail from "../assets/images/facilities/wellness-detail.png";

import fitnessImage from "../assets/images/facilities/facility-fitness.png";
import fitnessDetail from "../assets/images/facilities/fitness-detail.png";

import loungeImage from "../assets/images/facilities/hotel-lounge.png";
import loungeDetail from "../assets/images/facilities/lounge-detail.png";

import "../styles/facilities.css";

const facilities = [
  {
    id: "pool",
    number: "01",
    name: "The Pool",
    shortName: "Pool",
    category: "SWIM / UNWIND",
    statement: "A moment to drift away.",
    description:
      "Leave the rhythm of the city behind. Our thoughtfully designed pool offers a refreshing place to swim, unwind, and enjoy a little stillness.",
    images: [
      {
        src: poolImage,
        alt: "Architectural swimming pool at Half Light",
        label: "ATMOSPHERE",
      },
      {
        src: poolDetail,
        alt: "Another perspective of the swimming pool",
        label: "PERSPECTIVE",
      },
    ],
  },
  {
    id: "spa",
    number: "02",
    name: "Wellness & Spa",
    shortName: "Wellness",
    category: "REST / RESTORE",
    statement: "Return to yourself.",
    description:
      "Slow down in a space created for relaxation and renewal. Natural textures, considered details, and a peaceful atmosphere invite you to take time for yourself.",
    images: [
      {
        src: spaImage,
        alt: "Contemporary wellness and spa interior",
        label: "ATMOSPHERE",
      },
      {
        src: spaDetail,
        alt: "Another perspective of the spa treatment area",
        label: "PERSPECTIVE",
      },
    ],
  },
  {
    id: "fitness",
    number: "03",
    name: "Fitness Centre",
    shortName: "Fitness",
    category: "MOVE / RECHARGE",
    statement: "Find your rhythm.",
    description:
      "Stay connected to your routine in a modern fitness environment. A considered balance of equipment, space, and atmosphere makes every session feel effortless.",
    images: [
      {
        src: fitnessImage,
        alt: "Fitness centre with modern exercise equipment",
        label: "ATMOSPHERE",
      },
      {
        src: fitnessDetail,
        alt: "Fitness centre illuminated with cool white lighting",
        label: "PERSPECTIVE",
      },
    ],
  },
  {
    id: "lounge",
    number: "04",
    name: "The Lounge",
    shortName: "Lounge",
    category: "PAUSE / CONNECT",
    statement: "Stay for a while.",
    description:
      "A welcoming place to read, work quietly, or enjoy an unhurried conversation. Settle into comfortable surroundings and make the moment your own.",
    images: [
      {
        src: loungeImage,
        alt: "Contemporary hotel lounge",
        label: "ATMOSPHERE",
      },
      {
        src: loungeDetail,
        alt: "Spacious hotel lounge illuminated at night",
        label: "PERSPECTIVE",
      },
    ],
  },
];

export default function Facilities() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [photoIndex, setPhotoIndex] = useState(0);

  const selectorRefs = useRef([]);

  const activeFacility = facilities[activeIndex];

  useEffect(() => {
    document.title = "Facilities & Experiences | Half Light";
  }, []);

  const selectFacility = (index) => {
    setActiveIndex(index);
    setPhotoIndex(0);
  };

  const previousFacility = () => {
    selectFacility(
      (activeIndex - 1 + facilities.length) % facilities.length
    );
  };

  const nextFacility = () => {
    selectFacility((activeIndex + 1) % facilities.length);
  };

  const handleSelectorKeyDown = (event, index) => {
    let nextIndex;

    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % facilities.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex =
        (index - 1 + facilities.length) % facilities.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = facilities.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    selectFacility(nextIndex);
    selectorRefs.current[nextIndex]?.focus();
  };

  return (
    <main className="facilities-page">
      {/* INTRODUCTION */}

      <section className="facilities-page__intro">
        <div className="site-container">
          <div className="facilities-page__topline">
            <span>01 / FACILITIES & EXPERIENCES</span>
            <span>THE HALF LIGHT COLLECTION</span>
          </div>

          <div className="facilities-page__heading">
            <div>
              <span className="facilities-page__eyebrow">
                BEYOND YOUR STAY
              </span>

              <h1>
                Space to <em>unwind.</em>
              </h1>
            </div>

            <p>
              Four thoughtfully designed spaces.
              Different ways to slow down, recharge,
              and make a little time for yourself.
            </p>
          </div>
        </div>
      </section>

      {/* INTERACTIVE SHOWCASE */}

      <section
        className="facilities-page__showcase"
        aria-label="Explore hotel facilities"
      >
        <div className="site-container">
          <div className="facilities-page__showcase-top">
            <span>EXPLORE THE SPACES</span>
            <span>{activeFacility.number} / 04</span>
          </div>

          <div className="facilities-page__viewer">
            {/* MOVING EDITORIAL FRAMES */}

            <div
              className="facilities-page__visual"
              aria-label={`${activeFacility.name} photography`}
            >
              <div
                className="facilities-page__editorial-stage"
                key={activeFacility.id}
              >
                <span className="facilities-page__stage-index">
                  HALF LIGHT / VISUAL STUDY
                </span>

                {activeFacility.images.map((image, index) => {
                  const isMain = photoIndex === index;

                  return (
                    <button
                      key={`${activeFacility.id}-${index}`}
                      type="button"
                      className={`facilities-page__editorial-frame ${
                        isMain
                          ? "facilities-page__editorial-frame--main"
                          : "facilities-page__editorial-frame--secondary"
                      }`}
                      onClick={() => setPhotoIndex(index)}
                      aria-label={
                        isMain
                          ? `${image.label.toLowerCase()} view selected`
                          : `Bring ${image.label.toLowerCase()} view forward`
                      }
                      aria-pressed={isMain}
                    >
                      <img src={image.src} alt={image.alt} />

                      <span className="facilities-page__frame-overlay">
                        <span>
                          FRAME {index === 0 ? "I" : "II"}
                        </span>

                        <span>
                          {image.label}
                          {!isMain && (
                            <ArrowUpRight
                              size={15}
                              strokeWidth={1.4}
                              aria-hidden="true"
                            />
                          )}
                        </span>
                      </span>
                    </button>
                  );
                })}

                <span className="facilities-page__stage-note">
                  SELECT A FRAME TO EXPLORE
                </span>
              </div>
            </div>

            {/* EDITORIAL CONTENT */}

            <div
              className="facilities-page__content"
              key={activeFacility.id}
            >
              <div className="facilities-page__content-top">
                <span>{activeFacility.category}</span>

                <ArrowUpRight
                  size={19}
                  strokeWidth={1.3}
                  aria-hidden="true"
                />
              </div>

              <div className="facilities-page__content-main">
                <span className="facilities-page__content-number">
                  {activeFacility.number} / THE COLLECTION
                </span>

                <h2>{activeFacility.name}</h2>

                <h3>
                  <em>{activeFacility.statement}</em>
                </h3>

                <p>{activeFacility.description}</p>
              </div>

              <div className="facilities-page__content-bottom">
                <span>DISCOVER HALF LIGHT</span>

                <div className="facilities-page__arrows">
                  <button
                    type="button"
                    onClick={previousFacility}
                    aria-label="Previous facility"
                  >
                    <ArrowLeft
                      size={19}
                      strokeWidth={1.4}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={nextFacility}
                    aria-label="Next facility"
                  >
                    <ArrowRight
                      size={19}
                      strokeWidth={1.4}
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* FACILITY SELECTOR */}

          <div
            className="facilities-page__selector"
            role="group"
            aria-label="Select a facility"
          >
            {facilities.map((facility, index) => {
              const isActive = index === activeIndex;

              return (
                <button
                  key={facility.id}
                  type="button"
                  ref={(element) => {
                    selectorRefs.current[index] = element;
                  }}
                  className={`facilities-page__selector-item ${
                    isActive
                      ? "facilities-page__selector-item--active"
                      : ""
                  }`}
                  onClick={() => selectFacility(index)}
                  onKeyDown={(event) =>
                    handleSelectorKeyDown(event, index)
                  }
                  aria-pressed={isActive}
                >
                  <span className="facilities-page__selector-number">
                    {facility.number}
                  </span>

                  <span className="facilities-page__selector-name">
                    {facility.shortName}
                  </span>

                  <ArrowUpRight
                    size={15}
                    strokeWidth={1.4}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          <div className="facilities-page__showcase-bottom">
            <span>THE HALF LIGHT EXPERIENCE</span>
            <span>STAY · REST · RECONNECT</span>
          </div>
        </div>
      </section>
    </main>
  );
}
