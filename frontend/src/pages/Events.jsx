
import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Link,
  useLocation,
} from "react-router-dom";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "motion/react";

import {
  ArrowDown,
  ArrowDownRight,
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Check,
  CalendarDays,
  Users,
  MapPin,
  Copy,
} from "lucide-react";

import {
  eventExperiences,
  eventCollection,
  eventOccasions,
  eventSettings,
} from "../data/eventsData.js";

/* Theme-dependent hero photography */

import eventsDaylightHero from "../assets/images/events/events-hero-daylight.png";
import eventsAfterglowHero from "../assets/images/events/events-hero-afterglow.png";

/* Existing Half Light theme system */

import { useTheme } from "../context/themeContext.js";

import "../styles/events.css";


/* =========================================================
   HALF LIGHT — THE ART OF GATHERING
   ========================================================= */

const TOTAL = eventExperiences.length;

const TOTAL_LABEL = String(TOTAL).padStart(2, "0");

const EASE = [0.22, 1, 0.36, 1];


/* =========================================================
   01 — SHARED UTILITIES
   ========================================================= */

function getEventPalette(experience) {
  const { light, dark } = experience.palette;

  return {
    "--event-light-bg": light.background,
    "--event-light-surface": light.surface,
    "--event-light-text": light.text,
    "--event-light-muted": light.muted,
    "--event-light-accent": light.accent,

    "--event-dark-bg": dark.background,
    "--event-dark-surface": dark.surface,
    "--event-dark-text": dark.text,
    "--event-dark-muted": dark.muted,
    "--event-dark-accent": dark.accent,
  };
}


function getToday() {
  const now = new Date();

  const year = now.getFullYear();

  const month = String(
    now.getMonth() + 1
  ).padStart(2, "0");

  const day = String(
    now.getDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}


function formatEventDate(value) {
  if (!value) return "Not decided";

  const date = new Date(
    `${value}T12:00:00`
  );

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}


/* =========================================================
   02 — DUAL-THEME CINEMATIC OPENING
   ========================================================= */

function EventsOpening() {
  const reducedMotion = useReducedMotion();

  const { isAfterglow } = useTheme();

  return (
    <section
      className={[
        "event-opening",
        isAfterglow
          ? "event-opening--afterglow"
          : "event-opening--daylight",
      ].join(" ")}
      aria-labelledby="event-opening-title"
    >

      {/* =================================================
          THEME-DEPENDENT HERO PHOTOGRAPHY

          Both images remain mounted to allow smooth
          theme transitions without remounting the hero.
          ================================================= */}

      <div
        className="event-opening__visual"
        aria-hidden="true"
      >

        <img
          src={eventsDaylightHero}
          alt=""
          className="
            event-opening__image
            event-opening__image--daylight
          "
          loading="eager"
          fetchPriority={
            isAfterglow ? "low" : "high"
          }
          decoding="async"
          draggable={false}
        />

        <img
          src={eventsAfterglowHero}
          alt=""
          className="
            event-opening__image
            event-opening__image--afterglow
          "
          loading="eager"
          fetchPriority={
            isAfterglow ? "high" : "low"
          }
          decoding="async"
          draggable={false}
        />

      </div>


      {/* Independently calibrated photographic overlays */}

      <div
        className="event-opening__overlay"
        aria-hidden="true"
      >

        <div
          className="
            event-opening__shade
            event-opening__shade--daylight
          "
        />

        <div
          className="
            event-opening__shade
            event-opening__shade--afterglow
          "
        />

      </div>


      {/* =================================================
          STATIONARY EDITORIAL CONTENT
          ================================================= */}

      <div className="event-container event-opening__inner">

        <div className="event-opening__masthead">

          <span>
            Half Light / Celebrate
          </span>

          <span>
            The Art of Gathering
          </span>

        </div>


        <motion.div
          className="event-opening__content"
          initial={
            reducedMotion
              ? false
              : {
                  opacity: 0,
                  y: 22,
                }
          }
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: reducedMotion ? 0 : 0.8,
            ease: EASE,
          }}
        >

          <p className="event-kicker">
            Occasions with a sense of place
          </p>

          <h1 id="event-opening-title">

            <span>
              Moments worth
            </span>

            <em>
              keeping.
            </em>

          </h1>

          <p className="event-opening__description">
            {eventCollection.description}
          </p>


          <div className="event-opening__actions">

            <a
              href="#event-venues"
              className="
                event-button
                event-button--gold
              "
            >

              Explore our settings

              <ArrowDownRight
                size={19}
                strokeWidth={1.5}
                aria-hidden="true"
              />

            </a>


            <a
              href="#event-enquiries"
              className="event-opening__secondary"
            >

              Plan an occasion

              <ArrowUpRight
                size={17}
                strokeWidth={1.5}
                aria-hidden="true"
              />

            </a>

          </div>

        </motion.div>


        {/* =================================================
            HERO FOOTER
            ================================================= */}

        <div className="event-opening__footer">

          <div className="event-opening__collection-note">

            <span>
              Five distinctive settings
            </span>

            <small>
              One extraordinary coastline
            </small>

          </div>


          <a
            href="#event-venues"
            className="event-opening__scroll"
            aria-label="Explore event venues"
          >

            <ArrowDown
              size={22}
              strokeWidth={1.4}
              aria-hidden="true"
            />

          </a>


          {/* Theme-dependent photographic signature */}

          <div
            className="event-opening__signature"
            aria-hidden="true"
          >

            <span className="event-opening__signature-rule" />

            <div className="event-opening__signature-copy">

              <span className="event-opening__signature-index">

                {isAfterglow
                  ? "02 / AFTERGLOW"
                  : "01 / DAYLIGHT"}

              </span>

              <small>

                {isAfterglow
                  ? "The coast comes alive"
                  : "A celebration in the sun"}

              </small>

            </div>

          </div>

        </div>

      </div>

    </section>
  );
}

/* =========================================================
   03 — INTEGRATED EVENT PORTFOLIO
   ========================================================= */

function VenueCollection({
  selectedIndex,
  onSelect,
  onPlanEvent,
  collectionRef,
}) {
  const reducedMotion = useReducedMotion();

  const buttonRefs = useRef([]);

  const experience =
    eventExperiences[selectedIndex];

  const [direction, setDirection] =
    useState(1);


  const selectVenue = (index, movement) => {
    if (index === selectedIndex) return;

    setDirection(
      movement ??
      (index > selectedIndex ? 1 : -1)
    );

    onSelect(index);
  };


  const selectRelative = (movement) => {
    const next =
      (selectedIndex + movement + TOTAL) %
      TOTAL;

    selectVenue(next, movement);
  };


  const handleKeyboard = (event, index) => {
    let next;

    switch (event.key) {
      case "ArrowDown":
      case "ArrowRight":
        next = (index + 1) % TOTAL;
        break;

      case "ArrowUp":
      case "ArrowLeft":
        next = (index - 1 + TOTAL) % TOTAL;
        break;

      case "Home":
        next = 0;
        break;

      case "End":
        next = TOTAL - 1;
        break;

      default:
        return;
    }

    event.preventDefault();

    selectVenue(next);

    buttonRefs.current[next]?.focus();
  };


  return (
    <section
      ref={collectionRef}
      id="event-venues"
      className="event-collection event-collection--portfolio"
      aria-labelledby="event-collection-title"
    >

      <div className="event-container">

        {/* Compact section introduction */}

        <header className="event-collection__heading">

          <div>

            <p className="event-kicker">
              01 / The venue collection
            </p>

            <h2 id="event-collection-title">

              Find your kind

              <em>
                {" "}of occasion.
              </em>

            </h2>

          </div>

          <p>
            Five distinctive settings, each with
            its own character. Find the setting
            that feels right for your occasion.
          </p>

        </header>


        {/* Integrated photographic portfolio */}

        <div
          className="event-portfolio"
          style={getEventPalette(experience)}
        >

          <div className="event-portfolio__composition">

            {/* LEFT + CENTRE
                One unified selected venue */}

            <div
              id="event-venue-details"
              className="event-portfolio__feature"
            >

              <AnimatePresence
                mode="wait"
                initial={false}
                custom={direction}
              >

                <motion.article
                  key={experience.id}
                  className="event-portfolio__spread"
                  initial={
                    reducedMotion
                      ? false
                      : { opacity: 0 }
                  }
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration:
                      reducedMotion ? 0 : 0.18,
                    ease: EASE,
                  }}
                >

                  {/* Selected architectural photograph */}

                  <figure className="event-portfolio__photograph">

                    <motion.img
                      src={experience.image}
                      alt={experience.alt}
                      decoding="async"
                      draggable={false}
                      initial={
                        reducedMotion
                          ? false
                          : {
                              scale: 1.045,
                            }
                      }
                      animate={{
                        scale: 1,
                      }}
                      transition={{
                        duration:
                          reducedMotion ? 0 : 0.65,
                        ease: EASE,
                      }}
                      style={{
                        objectPosition:
                          experience.position ||
                          "50% 50%",
                      }}
                    />

                    <div
                      className="event-portfolio__photo-shade"
                      aria-hidden="true"
                    />

                    <span className="event-portfolio__photo-number">

                      {experience.number}

                      <small>
                        / {TOTAL_LABEL}
                      </small>

                    </span>

                    <figcaption className="event-portfolio__photo-caption">

                      <span>
                        The Half Light collection
                      </span>

                      <span>
                        {experience.atmosphere}
                      </span>

                    </figcaption>

                  </figure>


                  {/* Corresponding information */}

                  <motion.div
                    className="event-portfolio__information"
                    initial={
                      reducedMotion
                        ? false
                        : {
                            opacity: 0,
                            x: direction * 12,
                          }
                    }
                    animate={{
                      opacity: 1,
                      x: 0,
                    }}
                    transition={{
                      duration:
                        reducedMotion ? 0 : 0.4,
                      ease: EASE,
                    }}
                  >

                    <div className="event-portfolio__identity">

                      <p className="event-kicker">
                        {experience.category}
                      </p>

                      <h3>
                        {experience.name}
                      </h3>

                      <p className="event-portfolio__tagline">
                        {experience.tagline}
                      </p>

                    </div>


                    <p className="event-portfolio__description">
                      {experience.longDescription}
                    </p>


                    <div className="event-portfolio__setting">

                      <MapPin
                        size={16}
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />

                      <span>
                        {experience.setting}
                      </span>

                    </div>


                    {/* Supporting information */}

                    <div className="event-portfolio__facts">

                      <div className="event-portfolio__fact">

                        <p className="event-kicker">
                          Made for
                        </p>

                        <ul>

                          {experience.occasions.map((item) => (
                            <li key={item}>
                              {item}
                            </li>
                          ))}

                        </ul>

                      </div>

                      <div className="event-portfolio__fact">

                        <p className="event-kicker">
                          Arrangements
                        </p>

                        <ul>

                          {experience.arrangements.map((item) => (
                            <li key={item}>
                              {item}
                            </li>
                          ))}

                        </ul>

                      </div>

                    </div>


                    <div className="event-portfolio__information-footer">

                      <a
                        href="#event-enquiries"
                        className="event-portfolio__action"
                        onClick={() =>
                          onPlanEvent(experience.id)
                        }
                      >

                        Plan an event here

                        <ArrowUpRight
                          size={18}
                          strokeWidth={1.5}
                        />

                      </a>

                    </div>

                  </motion.div>

                </motion.article>

              </AnimatePresence>

            </div>


            {/* RIGHT
                Compact photographic venue selector */}

            <aside
              className="event-portfolio__selector"
              aria-label="Explore other event settings"
            >

              <div className="event-portfolio__selector-heading">

                <span>
                  The collection
                </span>

                <span>
                  {TOTAL_LABEL}
                </span>

              </div>

              <div
                className="event-portfolio__thumbnails"
                role="group"
                aria-label="Select an event venue"
              >

                {eventExperiences.map((item, index) => {
                  const isActive =
                    index === selectedIndex;

                  return (
                    <button
                      key={item.id}
                      id={item.id}
                      ref={(element) => {
                        buttonRefs.current[index] =
                          element;
                      }}
                      type="button"
                      className={[
                        "event-portfolio__thumbnail",
                        isActive ? "is-active" : "",
                      ].filter(Boolean).join(" ")}
                      aria-pressed={isActive}
                      aria-controls="event-venue-details"
                      aria-label={`Explore ${item.name}`}
                      onClick={() =>
                        selectVenue(index)
                      }
                      onKeyDown={(event) =>
                        handleKeyboard(event, index)
                      }
                    >

                      <img
                        src={item.image}
                        alt=""
                        decoding="async"
                        draggable={false}
                        style={{
                          objectPosition:
                            item.position ||
                            "50% 50%",
                        }}
                      />

                      <span
                        className="event-portfolio__thumbnail-shade"
                        aria-hidden="true"
                      />

                      <span className="event-portfolio__thumbnail-number">
                        {item.number}
                      </span>

                      <span className="event-portfolio__thumbnail-name">
                        {item.shortName}
                      </span>

                      {isActive && (

                        <span
                          className="event-portfolio__thumbnail-selected"
                          aria-hidden="true"
                        >
                          <Check
                            size={13}
                            strokeWidth={1.6}
                          />
                        </span>

                      )}

                    </button>
                  );
                })}

              </div>

            </aside>

          </div>


          {/* Bottom navigation */}

          <div className="event-portfolio__navigation">

            <div className="event-portfolio__counter">

              <strong>
                {experience.number}
              </strong>

              <span>
                / {TOTAL_LABEL}
              </span>

            </div>

            <div
              className="event-portfolio__index"
              aria-label="Venue collection index"
            >

              {eventExperiences.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  className={
                    index === selectedIndex
                      ? "is-active"
                      : ""
                  }
                  aria-pressed={
                    index === selectedIndex
                  }
                  onClick={() =>
                    selectVenue(index)
                  }
                >

                  <span>
                    {item.number}
                  </span>

                  {item.shortName}

                </button>
              ))}

            </div>

            <div className="event-portfolio__controls">

              <button
                type="button"
                onClick={() =>
                  selectRelative(-1)
                }
                aria-label="Previous event venue"
              >

                <ArrowLeft
                  size={19}
                  strokeWidth={1.5}
                />

              </button>

              <button
                type="button"
                onClick={() =>
                  selectRelative(1)
                }
                aria-label="Next event venue"
              >

                <ArrowRight
                  size={19}
                  strokeWidth={1.5}
                />

              </button>

            </div>

          </div>


          <div
            className="event-portfolio__progress"
            aria-hidden="true"
          >

            <div
              style={{
                transform: `scaleX(${
                  (selectedIndex + 1) / TOTAL
                })`,
              }}
            />

          </div>

          <span
            className="event-portfolio__announcement"
            role="status"
          >
            {experience.name},
            venue {selectedIndex + 1} of {TOTAL}
          </span>

        </div>

      </div>

    </section>
  );
}


/* =========================================================
   07 — EVENT ENQUIRY PLANNER

   Frontend planning experience.

   No backend submission until the event API
   is implemented and verified.
   ========================================================= */

function EventPlanner({
  preferredVenue,
  setPreferredVenue,
  preferredOccasion,
  setPreferredOccasion,
}) {
  const [summary, setSummary] =
    useState(null);

  const [copyStatus, setCopyStatus] =
    useState("");

  const summaryRef = useRef(null);


  const handleFormChange = () => {
    setSummary(null);
    setCopyStatus("");
  };


  const handleSubmit = (event) => {
    event.preventDefault();

    const data =
      new FormData(event.currentTarget);

    const nextSummary = {
      occasion: String(
        data.get("occasion") || ""
      ),

      venue: String(
        data.get("venue") || ""
      ),

      date: String(
        data.get("date") || ""
      ),

      guests: String(
        data.get("guests") || ""
      ),

      setting: String(
        data.get("setting") || ""
      ),

      requirements: String(
        data.get("requirements") || ""
      ).trim(),
    };

    setCopyStatus("");
    setSummary(nextSummary);
  };


  useEffect(() => {
    if (summary) {
      summaryRef.current?.focus({
        preventScroll: true,
      });

      summaryRef.current?.scrollIntoView({
        block: "nearest",
        behavior: "auto",
      });
    }
  }, [summary]);



  const copySummary = async () => {
    if (!summary) return;

    const content = [
      "HALF LIGHT — EVENT PLAN",
      "",
      `Occasion: ${summary.occasion}`,
      `Preferred venue: ${summary.venue}`,
      `Preferred date: ${formatEventDate(summary.date)}`,
      `Estimated guests: ${summary.guests}`,
      `Preferred setting: ${summary.setting}`,
      "",
      `Additional requirements: ${
        summary.requirements || "None specified"
      }`,
      "",
      "Planning draft only. No reservation confirmed.",
    ].join("\n");

    try {
      await navigator.clipboard.writeText(content);

      setCopyStatus("Event plan copied.");
    } catch {
      setCopyStatus(
        "Unable to copy automatically. Please select and copy the details manually."
      );
    }
  };


  return (
    <section
      id="event-enquiries"
      className="event-planner"
      aria-labelledby="event-planner-title"
    >

      <div className="event-container event-planner__layout">

        <div className="event-planner__intro">

          <p className="event-kicker">
            02 / The beginning of something
          </p>

          <h2 id="event-planner-title">

            Imagine your

            <em>
              occasion.
            </em>

          </h2>

          <p>
            Every gathering begins with an idea.
            Bring yours together by choosing a setting,
            an occasion and the details that matter
            most to you.
          </p>

          <div className="event-planner__steps">

            <div>

              <CalendarDays
                size={19}
                strokeWidth={1.4}
              />

              <span>

                <strong>
                  When
                </strong>

                <small>
                  Choose your preferred date.
                </small>

              </span>

            </div>

            <div>

              <Users
                size={19}
                strokeWidth={1.4}
              />

              <span>

                <strong>
                  Together
                </strong>

                <small>
                  Tell us about your gathering.
                </small>

              </span>

            </div>

            <div>

              <MapPin
                size={19}
                strokeWidth={1.4}
              />

              <span>

                <strong>
                  Where
                </strong>

                <small>
                  Find your preferred setting.
                </small>

              </span>

            </div>

          </div>

          <p className="event-planner__notice">
            This planner prepares an event brief.
            It does not check venue availability,
            confirm prices or make a reservation.
          </p>

        </div>

        <div className="event-planner__workspace">

          <form
            className="event-form"
            onSubmit={handleSubmit}
            onChange={handleFormChange}
          >

            <div className="event-form__header">

              <span className="event-kicker">
                Your occasion
              </span>

              <span className="event-form__required">
                * Required fields
              </span>

            </div>

            <div className="event-form__grid">

              <div className="event-form__field">

                <label htmlFor="event-occasion">
                  Occasion *
                </label>

                <select
                  id="event-occasion"
                  name="occasion"
                  required
                  value={preferredOccasion}
                  onChange={(event) =>
                    setPreferredOccasion(
                      event.target.value
                    )
                  }
                >

                  <option value="">
                    Select an occasion
                  </option>

                  {eventOccasions.map((occasion) => (
                    <option
                      key={occasion}
                      value={occasion}
                    >
                      {occasion}
                    </option>
                  ))}

                </select>

              </div>

              <div className="event-form__field">

                <label htmlFor="event-venue">
                  Preferred venue *
                </label>

                <select
                  id="event-venue"
                  name="venue"
                  required
                  value={preferredVenue}
                  onChange={(event) =>
                    setPreferredVenue(
                      event.target.value
                    )
                  }
                >

                  <option value="">
                    Select a venue
                  </option>

                  {eventExperiences.map((experience) => (
                    <option
                      key={experience.id}
                      value={experience.name}
                    >
                      {experience.name}
                    </option>
                  ))}

                  <option value="Open to suggestions">
                    Open to suggestions
                  </option>

                </select>

              </div>

              <div className="event-form__field">

                <label htmlFor="event-date">
                  Preferred event date
                </label>

                <input
                  id="event-date"
                  name="date"
                  type="date"
                  min={getToday()}
                />

              </div>

              <div className="event-form__field">

                <label htmlFor="event-guests">
                  Estimated guests *
                </label>

                <input
                  id="event-guests"
                  name="guests"
                  type="number"
                  min="1"
                  step="1"
                  placeholder="Number of guests"
                  required
                />

              </div>

              <fieldset className="event-form__settings event-form__field--full">

                <legend>
                  Preferred setting
                </legend>

                <div className="event-form__setting-options">

                  {eventSettings.map((setting) => (
                    <label key={setting}>

                      <input
                        type="radio"
                        name="setting"
                        value={setting}
                        defaultChecked={
                          setting ===
                          "Open to suggestions"
                        }
                      />

                      <span>
                        {setting}
                      </span>

                    </label>
                  ))}

                </div>

              </fieldset>

              <div className="event-form__field event-form__field--full">

                <label htmlFor="event-requirements">
                  Tell us a little more
                </label>

                <textarea
                  id="event-requirements"
                  name="requirements"
                  rows={4}
                  maxLength={1500}
                  placeholder="Your ideas, preferred arrangements or special requirements..."
                />

              </div>

            </div>

            <button
              type="submit"
              className="event-button event-form__submit"
            >
              Prepare my event plan

              <ArrowUpRight
                size={19}
                strokeWidth={1.5}
              />
            </button>

          </form>

          {summary && (
            summary.venue === preferredVenue &&
            summary.occasion === preferredOccasion && (

            <div
              ref={summaryRef}
              className="event-plan-summary"
              tabIndex={-1}
              aria-labelledby="event-summary-title"
            >

              <div className="event-plan-summary__heading">

                <Check
                  size={21}
                  strokeWidth={1.6}
                  aria-hidden="true"
                />

                <h3 id="event-summary-title">
                  Your event brief
                </h3>

              </div>

              <dl>

                <div>
                  <dt>Occasion</dt>
                  <dd>{summary.occasion}</dd>
                </div>

                <div>
                  <dt>Venue</dt>
                  <dd>{summary.venue}</dd>
                </div>

                <div>
                  <dt>Date</dt>
                  <dd>
                    {formatEventDate(summary.date)}
                  </dd>
                </div>

                <div>
                  <dt>Guests</dt>
                  <dd>{summary.guests}</dd>
                </div>

                <div>
                  <dt>Setting</dt>
                  <dd>{summary.setting}</dd>
                </div>

              </dl>

              {summary.requirements && (

                <p className="event-plan-summary__requirements">
                  {summary.requirements}
                </p>

              )}

              <button
                type="button"
                className="event-plan-summary__copy"
                onClick={copySummary}
              >

                <Copy
                  size={16}
                  strokeWidth={1.5}
                />

                Copy event brief

              </button>

              <p
                className="event-plan-summary__status"
                role="status"
              >
                {copyStatus ||
                  "Your brief is ready. No enquiry has been sent."}
              </p>

            </div>

          ))}

        </div>

      </div>

    </section>
  );
}


/* =========================================================
   08 — CLOSING INVITATION
   ========================================================= */

function EventsClosing() {
  return (
    <section className="event-closing">

      <div className="event-container event-closing__inner">

        <div>

          <p className="event-kicker">
            Make the most of your occasion
          </p>

          <h2>

            Stay a little

            <em>
              {" "}longer.
            </em>

          </h2>

        </div>

        <div className="event-closing__links">

          <Link to="/rooms">

            Discover our rooms & suites

            <ArrowUpRight
              size={18}
              strokeWidth={1.5}
            />

          </Link>

          <Link to="/dining">

            Explore our dining experiences

            <ArrowUpRight
              size={18}
              strokeWidth={1.5}
            />

          </Link>

        </div>

      </div>

    </section>
  );
}


/* =========================================================
   09 — MAIN PAGE
   ========================================================= */

export default function Events() {
  const location = useLocation();

  const collectionRef = useRef(null);

  const [selectedIndex, setSelectedIndex] =
    useState(0);

  const [preferredVenue, setPreferredVenue] =
    useState("");

  const [preferredOccasion, setPreferredOccasion] =
    useState("");


  useEffect(() => {
    const previousTitle = document.title;

    document.title =
      "The Art of Gathering | Half Light";

    return () => {
      document.title = previousTitle;
    };
  }, []);


  /*
    Support direct navigation from the Celebrate menu.

    Each venue keeps its original collection ID.
  */

  useEffect(() => {
    const id =
      location.hash.replace(/^#/, "");

    if (!id) return undefined;

    const index =
      eventExperiences.findIndex(
        (experience) => experience.id === id
      );

    if (index < 0) return undefined;

const frame =
  window.requestAnimationFrame(() => {

    setSelectedIndex(index);

    collectionRef.current?.scrollIntoView({
      block: "start",
      behavior: "auto",
    });

  });

    return () => {
      window.cancelAnimationFrame(frame);
    };

  }, [location.hash]);


  const handlePlanEvent = (
    venueId,
    occasion
  ) => {
    const experience =
      eventExperiences.find(
        (item) => item.id === venueId
      );

    if (experience) {
      setPreferredVenue(experience.name);
    }

    if (occasion) {
      setPreferredOccasion(occasion);
    }
  };


  return (
    <div className="event-page">

      <EventsOpening />

      <VenueCollection
        selectedIndex={selectedIndex}
        onSelect={setSelectedIndex}
        onPlanEvent={handlePlanEvent}
        collectionRef={collectionRef}
      />

      <EventPlanner
        preferredVenue={preferredVenue}
        setPreferredVenue={setPreferredVenue}
        preferredOccasion={preferredOccasion}
        setPreferredOccasion={setPreferredOccasion}
      />

      <EventsClosing />

    </div>
  );
}
