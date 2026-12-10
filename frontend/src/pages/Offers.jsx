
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
  motion,
  useReducedMotion,
} from "motion/react";

import {
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  Clock3,
  Users,
  MapPin,
  Check,
  Copy,
  X,
  SlidersHorizontal,
  ChevronRight,
  CalendarDays,
  MessageCircle,
} from "lucide-react";

import {
  offerFilters,
  getOfferById,
  getOffersByFilter,
} from "../data/offersData.js";

import { useTheme } from "../context/themeContext.js";

import "../styles/offers.css";


/* =========================================================
   HALF LIGHT — THE ESCAPE CATALOGUE V2
   ========================================================= */

const EASE = [0.22, 1, 0.36, 1];

const FILTER_LABELS = {
  all: "All offers",
  day: "Day passes",
  couples: "Couples",
  family: "Families",
  stay: "Stay packages",
  seasonal: "Seasonal",
  wellness: "Wellness",
};


/* =========================================================
   01 — HELPERS
   ========================================================= */

function getPalette(offer, isAfterglow) {
  const palette = isAfterglow
    ? offer.palette.dark
    : offer.palette.light;

  return {
    "--offer-surface": palette.surface,
    "--offer-text": palette.text,
    "--offer-muted": palette.muted,
    "--offer-accent": palette.accent,
  };
}


function formatPrice(offer) {
  if (offer.price == null) {
    return "Rates on confirmation";
  }

  return new Intl.NumberFormat("en-LK", {
    style: "currency",
    currency: "LKR",
    maximumFractionDigits: 0,
  }).format(offer.price);
}


function getToday() {
  const date = new Date();

  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, "0");

  const day = String(
    date.getDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}


/* =========================================================
   02 — COMPACT PAGE INTRODUCTION
   ========================================================= */

function OffersOpening() {
  const reducedMotion = useReducedMotion();

  return (
    <section
      className="escape-opening"
      aria-labelledby="escape-title"
    >

      <div className="escape-container">

        <div className="escape-breadcrumb">

          <Link to="/">
            Half Light
          </Link>

          <ChevronRight
            size={13}
            strokeWidth={1.5}
            aria-hidden="true"
          />

          <span aria-current="page">
            Offers & Escapes
          </span>

        </div>


        <motion.div
          className="escape-opening__composition"
          initial={
            reducedMotion
              ? false
              : { opacity: 0, y: 12 }
          }
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: reducedMotion ? 0 : 0.6,
            ease: EASE,
          }}
        >

          <div>

            <p className="escape-kicker">
              The Half Light Collection
            </p>

            <h1 id="escape-title">

              Find your kind of

              <em> escape.</em>

            </h1>

            <p className="escape-opening__description">
              A day away, a weekend together,
              or something a little more.
              Discover experiences shaped around
              the way you want to spend your time.
            </p>

          </div>


          <div className="escape-opening__location">

            <MapPin
              size={17}
              strokeWidth={1.4}
              aria-hidden="true"
            />

            <span>
              Ahungalla, Sri Lanka
            </span>

          </div>

        </motion.div>

      </div>

    </section>
  );
}


/* =========================================================
   03 — FILTER TOOLBAR
   ========================================================= */

function OfferFilters({
  activeFilter,
  onFilterChange,
  resultCount,
}) {
  return (
    <div className="escape-toolbar">

      <div className="escape-toolbar__heading">

        <SlidersHorizontal
          size={17}
          strokeWidth={1.5}
          aria-hidden="true"
        />

        <span>
          Explore by experience
        </span>

      </div>


      <div
        className="escape-filters"
        role="group"
        aria-label="Filter hotel packages"
      >

        {offerFilters.map((filter) => (

          <button
            key={filter.id}
            type="button"
            className={[
              "escape-filter",
              activeFilter === filter.id
                ? "is-active"
                : "",
            ].filter(Boolean).join(" ")}
            aria-pressed={
              activeFilter === filter.id
            }
            onClick={() =>
              onFilterChange(filter.id)
            }
          >

            {FILTER_LABELS[filter.id] ||
              filter.label}

          </button>

        ))}

      </div>


      <div
        className="escape-toolbar__results"
        role="status"
      >

        <strong>
          {resultCount}
        </strong>

        {" "}

        {resultCount === 1
          ? "experience"
          : "experiences"}

      </div>

    </div>
  );
}


/* =========================================================
   04 — COMPACT OFFER CARD
   ========================================================= */

function OfferCard({
  offer,
  isAfterglow,
  onOpen,
}) {
  const reducedMotion = useReducedMotion();

  return (
    <motion.article
      id={offer.id}
      className="escape-card"
      style={getPalette(offer, isAfterglow)}
      initial={
        reducedMotion
          ? false
          : { opacity: 0, y: 10 }
      }
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: reducedMotion ? 0 : 0.35,
        ease: EASE,
      }}
      aria-labelledby={`escape-card-${offer.id}`}
    >

      {/* Photograph is also an accessible package action */}

      <button
        type="button"
        className="escape-card__visual"
        onClick={() => onOpen(offer.id)}
        aria-label={`View ${offer.name} package`}
        aria-haspopup="dialog"
      >

        <img
          src={offer.image}
          alt={offer.alt}
          loading="lazy"
          decoding="async"
          draggable={false}
          style={{
            objectPosition:
              offer.position || "50% 50%",
          }}
        />

        <span
          className="escape-card__image-arrow"
          aria-hidden="true"
        >

          <ArrowUpRight
            size={22}
            strokeWidth={1.4}
          />

        </span>

      </button>


      <div className="escape-card__body">

        <div className="escape-card__category">

          <span className="escape-card__category-dot" />

          <span>
            {offer.category}
          </span>

        </div>


        <h2 id={`escape-card-${offer.id}`}>

          {offer.name}

        </h2>


        <p className="escape-card__tagline">

          {offer.tagline}

        </p>


        <p className="escape-card__description">

          {offer.description}

        </p>


        <div className="escape-card__facts">

          <span>

            <Clock3
              size={15}
              strokeWidth={1.5}
              aria-hidden="true"
            />

            {offer.duration}

          </span>

          <span>

            <Users
              size={15}
              strokeWidth={1.5}
              aria-hidden="true"
            />

            {offer.audience}

          </span>

        </div>


        <div className="escape-card__footer">

          <div className="escape-card__price">

            <span>
              Package rates
            </span>

            <strong>
              {formatPrice(offer)}
            </strong>

            {offer.price != null && (

              <small>
                {offer.priceUnit}
              </small>

            )}

          </div>


          <button
            type="button"
            className="escape-card__action"
            aria-haspopup="dialog"
            onClick={() => onOpen(offer.id)}
          >

            View package

            <ArrowUpRight
              size={17}
              strokeWidth={1.5}
              aria-hidden="true"
            />

          </button>

        </div>

      </div>

    </motion.article>
  );
}


/* =========================================================
   05 — PACKAGE OVERVIEW
   ========================================================= */

function PackageOverview({ offer }) {
  return (
    <div className="escape-overview">

      <p className="escape-overview__description">

        {offer.experience}

      </p>


      <div className="escape-overview__facts">

        <div>

          <Clock3
            size={19}
            strokeWidth={1.4}
            aria-hidden="true"
          />

          <span>
            Duration
          </span>

          <strong>
            {offer.duration}
          </strong>

        </div>


        <div>

          <Users
            size={19}
            strokeWidth={1.4}
            aria-hidden="true"
          />

          <span>
            Designed for
          </span>

          <strong>
            {offer.audience}
          </strong>

        </div>


        <div>

          <MapPin
            size={19}
            strokeWidth={1.4}
            aria-hidden="true"
          />

          <span>
            Setting
          </span>

          <strong>
            {offer.location}
          </strong>

        </div>

      </div>


      <section className="escape-overview__section">

        <h3>
          Discover the experience
        </h3>

        <ul className="escape-overview__highlights">

          {offer.highlights.map((highlight) => (

            <li key={highlight}>

              <span className="escape-overview__check">

                <Check
                  size={15}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />

              </span>

              {highlight}

            </li>

          ))}

        </ul>

      </section>


      <section className="escape-overview__section">

        <h3>
          Package information
        </h3>

        <dl className="escape-overview__conditions">

          <div>
            <dt>Package rates</dt>

            <dd>
              {formatPrice(offer)}

              {offer.price != null
                ? ` ${offer.priceUnit}`
                : ""}
            </dd>
          </div>

          <div>
            <dt>Validity</dt>

            <dd>
              {offer.validity ||
                "Dates to be confirmed"}
            </dd>
          </div>

          <div>
            <dt>Reservations</dt>

            <dd>
              Not currently available
            </dd>
          </div>

        </dl>

        <p className="escape-overview__notice">

          Experience highlights are illustrative.
          Final inclusions, rates, eligibility
          and availability must be confirmed
          before booking.

        </p>

      </section>


      <Link
        to={offer.destination.to}
        className="escape-overview__related"
      >

        {offer.destination.label}

        <ArrowUpRight
          size={17}
          strokeWidth={1.5}
          aria-hidden="true"
        />

      </Link>

    </div>
  );
}


/* =========================================================
   06 — CONTEXTUAL PACKAGE ENQUIRY

   Frontend enquiry preparation only.
   ========================================================= */

function PackageEnquiry({ offer }) {

  const [preferredDate, setPreferredDate] =
    useState("");

  const [guests, setGuests] =
    useState("");

  const [requirements, setRequirements] =
    useState("");

  const [draft, setDraft] =
    useState("");

  const [copyStatus, setCopyStatus] =
    useState("");


  function prepareEnquiry(event) {
    event.preventDefault();

    const text = [

      "HALF LIGHT — PACKAGE ENQUIRY",

      "",

      `Package: ${offer.name}`,

      `Category: ${offer.category}`,

      `Preferred date: ${preferredDate || "Flexible"}`,

      `Number of guests: ${guests}`,

      "",

      "Additional requirements:",

      requirements.trim() ||
        "None specified",

      "",

      "Please confirm package rates,",
      "inclusions, availability and booking terms.",

      "",

      "Enquiry draft only — not submitted.",

    ].join("\n");

    setDraft(text);

    setCopyStatus("");
  }


  async function copyEnquiry() {
    try {

      await navigator.clipboard.writeText(draft);

      setCopyStatus(
        "Enquiry copied successfully. It has not been submitted."
      );

    } catch {

      setCopyStatus(
        "Automatic copying is unavailable. Select and copy the enquiry text manually."
      );

    }
  }


  function resetDraft() {

    setDraft("");

    setCopyStatus("");

  }


  return (
    <div className="escape-package-enquiry">

      <div className="escape-package-enquiry__intro">

        <h3>
          Make this escape yours.
        </h3>

        <p>
          Prepare your preferred dates,
          guest information and any special
          requirements for this package.
        </p>

      </div>


      <form
        onSubmit={prepareEnquiry}
        onChange={resetDraft}
        className="escape-package-form"
      >

        <div className="escape-package-form__grid">

          <div className="escape-field">

            <label htmlFor="package-date">

              Preferred date

            </label>

            <input
              id="package-date"
              type="date"
              min={getToday()}
              value={preferredDate}
              onChange={(event) =>
                setPreferredDate(
                  event.target.value
                )
              }
            />

          </div>


          <div className="escape-field">

            <label htmlFor="package-guests">

              Number of guests *

            </label>

            <input
              id="package-guests"
              type="number"
              min="1"
              step="1"
              required
              placeholder="e.g. 2"
              value={guests}
              onChange={(event) =>
                setGuests(event.target.value)
              }
            />

          </div>


          <div className="escape-field escape-field--full">

            <label htmlFor="package-requirements">

              Special requirements

            </label>

            <textarea
              id="package-requirements"
              rows={4}
              maxLength={1000}
              placeholder="Tell us how you would like to experience Half Light..."
              value={requirements}
              onChange={(event) =>
                setRequirements(
                  event.target.value
                )
              }
            />

          </div>

        </div>


        <p className="escape-package-form__notice">

          This prepares an enquiry draft.
          It does not submit your details,
          check availability or confirm
          a reservation.

        </p>


        <button
          type="submit"
          className="escape-primary-button"
        >

          Prepare enquiry

          <ArrowRight
            size={18}
            strokeWidth={1.5}
            aria-hidden="true"
          />

        </button>

      </form>


      {draft && (

        <section
          className="escape-enquiry-draft"
          aria-labelledby="enquiry-draft-heading"
        >

          <h3 id="enquiry-draft-heading">

            Your enquiry is ready

          </h3>

          <textarea
            aria-label="Prepared package enquiry"
            value={draft}
            readOnly
            rows={10}
          />

          <button
            type="button"
            className="escape-primary-button"
            onClick={copyEnquiry}
          >

            Copy enquiry

            <Copy
              size={17}
              strokeWidth={1.5}
              aria-hidden="true"
            />

          </button>

          <p role="status">

            {copyStatus}

          </p>

        </section>

      )}

    </div>
  );
}


/* =========================================================
   07 — PACKAGE DETAIL DRAWER

   Native dialog provides:
   - modal focus management
   - keyboard accessibility
   - Escape-to-close behaviour
   ========================================================= */

function PackageDrawer({
  offer,
  isAfterglow,
  onClose,
}) {

  const dialogRef = useRef(null);

  const contentRef = useRef(null);

  const reducedMotion = useReducedMotion();

  const [activeTab, setActiveTab] =
    useState("overview");


  useEffect(() => {

    const dialog = dialogRef.current;

    const previousOverflow =
      document.body.style.overflow;

    if (dialog && !dialog.open) {

      dialog.showModal();

    }

    document.body.style.overflow =
      "hidden";

    return () => {

      if (dialog?.open) {

        dialog.close();

      }

      document.body.style.overflow =
        previousOverflow;

    };

  }, []);


  const changeTab = (tab) => {

    setActiveTab(tab);

    contentRef.current?.scrollTo({
      top: 0,
      behavior: "auto",
    });

  };


  return (
    <dialog
      ref={dialogRef}
      className={[
        "escape-drawer",
        isAfterglow
          ? "escape-drawer--afterglow"
          : "",
      ].filter(Boolean).join(" ")}
      style={getPalette(offer, isAfterglow)}
      aria-labelledby="escape-drawer-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {

        if (
          event.target === event.currentTarget
        ) {

          onClose();

        }

      }}
    >

      <motion.div
        className="escape-drawer__shell"
        initial={
          reducedMotion
            ? false
            : { x: "100%" }
        }
        animate={{ x: 0 }}
        transition={{
          duration: reducedMotion ? 0 : 0.45,
          ease: EASE,
        }}
      >

        {/* Drawer navigation */}

        <header className="escape-drawer__header">

          <button
            type="button"
            className="escape-drawer__back"
            onClick={onClose}
          >

            <ArrowLeft
              size={18}
              strokeWidth={1.5}
              aria-hidden="true"
            />

            All escapes

          </button>


          <button
            type="button"
            className="escape-drawer__close"
            aria-label="Close package details"
            onClick={onClose}
          >

            <X
              size={22}
              strokeWidth={1.5}
              aria-hidden="true"
            />

          </button>

        </header>


        {/* Fixed package photograph and identity */}

        <div className="escape-drawer__visual">

          <img
            src={offer.image}
            alt={offer.alt}
            decoding="async"
            style={{
              objectPosition:
                offer.position || "50% 50%",
            }}
          />

          <div
            className="escape-drawer__shade"
            aria-hidden="true"
          />

          <div className="escape-drawer__identity">

            <span>

              {offer.category}

            </span>

            <h2 id="escape-drawer-title">

              {offer.name}

            </h2>

          </div>

        </div>


        {/* Overview / Enquiry navigation */}

        <div
          className="escape-drawer__tabs"
          role="group"
          aria-label="Package information"
        >

          <button
            type="button"
            className={
              activeTab === "overview"
                ? "is-active"
                : ""
            }
            aria-pressed={
              activeTab === "overview"
            }
            onClick={() =>
              changeTab("overview")
            }
          >

            Overview

          </button>


          <button
            type="button"
            className={
              activeTab === "enquiry"
                ? "is-active"
                : ""
            }
            aria-pressed={
              activeTab === "enquiry"
            }
            onClick={() =>
              changeTab("enquiry")
            }
          >

            <MessageCircle
              size={16}
              strokeWidth={1.5}
              aria-hidden="true"
            />

            Package enquiry

          </button>

        </div>


        {/* Independently scrollable details */}

        <div
          ref={contentRef}
          className="escape-drawer__content"
        >

          <div hidden={activeTab !== "overview"}>

            <PackageOverview offer={offer} />

          </div>

          <div hidden={activeTab !== "enquiry"}>

            <PackageEnquiry offer={offer} />

          </div>

        </div>


        {/* Always-visible contextual action */}

        {activeTab === "overview" && (

          <footer className="escape-drawer__footer">

            <div>

              <span>
                Package rates
              </span>

              <strong>
                {formatPrice(offer)}
              </strong>

            </div>

            <button
              type="button"
              className="escape-primary-button"
              onClick={() =>
                changeTab("enquiry")
              }
            >

              Prepare enquiry

              <ArrowRight
                size={18}
                strokeWidth={1.5}
                aria-hidden="true"
              />

            </button>

          </footer>

        )}

      </motion.div>

    </dialog>
  );
}


/* =========================================================
   08 — COMPACT COLLECTION CLOSING
   ========================================================= */

function CollectionClosing() {
  return (
    <section className="escape-assistance">

      <div className="escape-container escape-assistance__inner">

        <div className="escape-assistance__icon">

          <CalendarDays
            size={27}
            strokeWidth={1.3}
            aria-hidden="true"
          />

        </div>


        <div className="escape-assistance__copy">

          <h2>

            Planning something different?

          </h2>

          <p>
            Explore our accommodation and discover
            more ways to make Half Light your own.
          </p>

        </div>


        <Link
          to="/rooms"
          className="escape-assistance__action"
        >

          Explore rooms & suites

          <ArrowUpRight
            size={18}
            strokeWidth={1.5}
            aria-hidden="true"
          />

        </Link>

      </div>

    </section>
  );
}


/* =========================================================
   09 — MAIN PAGE
   ========================================================= */

export default function Offers() {

  const { isAfterglow } = useTheme();

  const location = useLocation();

  const returnFocusRef = useRef(null);


  const [activeFilter, setActiveFilter] =
    useState("all");

  const [selectedOfferId, setSelectedOfferId] =
    useState(null);


  const selectedOffer =
    getOfferById(selectedOfferId);


  const visibleOffers =
    getOffersByFilter(activeFilter);


  useEffect(() => {

    const previousTitle =
      document.title;

    document.title =
      "Offers & Escapes | Half Light";

    return () => {

      document.title = previousTitle;

    };

  }, []);


  /* Preserve direct links from the global navigation. */

  useEffect(() => {

    const id =
      location.hash.replace(/^#/, "");

    const offer = getOfferById(id);

    if (!offer) {

      return undefined;

    }

    const frame = window.requestAnimationFrame(() => {

      setActiveFilter("all");

      setSelectedOfferId(offer.id);

    });

    return () => {

      window.cancelAnimationFrame(frame);

    };

  }, [location.hash, location.key]);


  function openPackage(id) {

    returnFocusRef.current =
      document.activeElement;

    setSelectedOfferId(id);

  }


  function closePackage() {

    setSelectedOfferId(null);

    window.requestAnimationFrame(() => {

      returnFocusRef.current?.focus?.({
        preventScroll: true,
      });

      returnFocusRef.current = null;

    });

  }


  return (
    <main
      className={[
        "escape-page",
        isAfterglow
          ? "escape-page--afterglow"
          : "escape-page--daylight",
      ].join(" ")}
    >

      <OffersOpening />


      <section
        id="escape-collection"
        className="escape-collection"
        aria-label="Explore Half Light offers"
      >

        <div className="escape-container">

          <OfferFilters
            activeFilter={activeFilter}
            onFilterChange={setActiveFilter}
            resultCount={visibleOffers.length}
          />


          <div className="escape-catalogue">

            {visibleOffers.map((offer) => (

              <OfferCard
                key={offer.id}
                offer={offer}
                isAfterglow={isAfterglow}
                onOpen={openPackage}
              />

            ))}

          </div>


          <p className="escape-collection__note">

            Package experiences are illustrative.
            Confirmed rates, inclusions and
            availability will be provided
            when reservations become available.

          </p>

        </div>

      </section>


      <CollectionClosing />


      {selectedOffer && (

        <PackageDrawer
          key={selectedOffer.id}
          offer={selectedOffer}
          isAfterglow={isAfterglow}
          onClose={closePackage}
        />

      )}

    </main>
  );
}
