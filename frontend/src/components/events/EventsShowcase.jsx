import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, ArrowRight } from "lucide-react";

import privateGatheringImage from "../../assets/images/events/event-private-gathering.png";
import meetingSpaceImage from "../../assets/images/events/event-meeting-space.png";

import "../../styles/eventsShowcase.css";

const experiences = [
  {
    number: "01",
    category: "PRIVATE OCCASIONS",
    title: "Gather",
    italic: "beautifully.",
    label: "Private Gatherings",
    description:
      "Intimate celebrations, considered details, and memorable evenings shared with your favourite people.",
    image: privateGatheringImage,
    alt: "Intimate private gathering space at Half Light",
  },
  {
    number: "02",
    category: "BUSINESS & BEYOND",
    title: "Meet",
    italic: "differently.",
    label: "Meetings & Events",
    description:
      "A thoughtful setting for conversations, collaborations, and ideas worth bringing together.",
    image: meetingSpaceImage,
    alt: "Contemporary meeting and event space at Half Light",
  },
];

export default function EventsShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <section
      className="events-showcase"
      aria-labelledby="events-showcase-title"
    >
      <div className="events-showcase__inner site-container">
        <header className="events-showcase__header">
          <div>
            <span className="events-showcase__eyebrow">
              06 / GATHERINGS & EVENTS
            </span>

            <h2 id="events-showcase-title">
              A place <em>to gather.</em>
            </h2>
          </div>

          <p className="events-showcase__intro">
            Some moments deserve
            <br />
            a setting of their own.
          </p>
        </header>

        <div className="events-showcase__panels">
          {experiences.map((experience, index) => {
            const isActive = activeIndex === index;

            return (
              <article
                key={experience.number}
                className={`events-showcase__panel ${
                  isActive ? "is-active" : ""
                }`}
                onMouseEnter={() => setActiveIndex(index)}
                onFocusCapture={() => setActiveIndex(index)}
              >
                <button
                  type="button"
                  className="events-showcase__panel-select"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Feature ${experience.label}`}
                  aria-pressed={isActive}
                />

                <img
                  src={experience.image}
                  alt={experience.alt}
                  className="events-showcase__image"
                  loading="lazy"
                  decoding="async"
                />

                <div className="events-showcase__shade" />

                <div className="events-showcase__panel-top">
                  <span>{experience.number} / 02</span>
                  <span>{experience.category}</span>
                </div>

                <div className="events-showcase__panel-content">
                  <span className="events-showcase__panel-label">
                    {experience.label}
                  </span>

                  <h3>
                    {experience.title}
                    <br />
                    <em>{experience.italic}</em>
                  </h3>

                  <div className="events-showcase__panel-detail">
                    <p>{experience.description}</p>

                    <Link
                      to="/events"
                      className="events-showcase__panel-link"
                    >
                      DISCOVER THE SPACE
                      <ArrowUpRight
                        size={17}
                        strokeWidth={1.5}
                      />
                    </Link>
                  </div>
                </div>

                <span className="events-showcase__panel-corner">
                  <ArrowUpRight
                    size={21}
                    strokeWidth={1.3}
                  />
                </span>
              </article>
            );
          })}
        </div>

        <footer className="events-showcase__footer">
          <div className="events-showcase__footer-copy">
            <span>MADE FOR COMING TOGETHER</span>
            <p>
              From the personal to the professional.
            </p>
          </div>

          <Link
            to="/events"
            className="events-showcase__explore"
          >
            EXPLORE GATHERINGS
            <ArrowRight size={17} strokeWidth={1.5} />
          </Link>
        </footer>
      </div>
    </section>
  );
}