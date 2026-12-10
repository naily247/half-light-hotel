
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  UsersRound,
} from "lucide-react";

import "../../styles/heroReservation.css";

const MAX_GUESTS = 4;

function toDateString(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function fromDateString(value) {
  if (!value) return null;

  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function addDays(date, amount) {
  const result = new Date(date);
  result.setDate(result.getDate() + amount);
  return result;
}

function formatDate(value) {
  if (!value) return "Select date";

  return fromDateString(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatMonth(date) {
  return date.toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
  });
}

function Calendar({
  selected,
  minimum,
  onSelect,
}) {
  const initialDate = fromDateString(selected) ||
    fromDateString(minimum) ||
    new Date();

  const [visibleMonth, setVisibleMonth] = useState(
    new Date(
      initialDate.getFullYear(),
      initialDate.getMonth(),
      1
    )
  );

  const firstDay = new Date(
    visibleMonth.getFullYear(),
    visibleMonth.getMonth(),
    1
  );

  const offset = (firstDay.getDay() + 6) % 7;

  const daysInMonth = new Date(
    visibleMonth.getFullYear(),
    visibleMonth.getMonth() + 1,
    0
  ).getDate();

  const minimumMonth = fromDateString(minimum);

  const canGoPrevious = minimumMonth
    ? visibleMonth.getFullYear() >
        minimumMonth.getFullYear() ||
      (
        visibleMonth.getFullYear() ===
          minimumMonth.getFullYear() &&
        visibleMonth.getMonth() >
          minimumMonth.getMonth()
      )
    : true;

  const changeMonth = (amount) => {
    setVisibleMonth((current) => {
      return new Date(
        current.getFullYear(),
        current.getMonth() + amount,
        1
      );
    });
  };

  const cells = [
    ...Array(offset).fill(null),
    ...Array.from(
      { length: daysInMonth },
      (_, index) => index + 1
    ),
  ];

  return (
    <div className="reservation-calendar">
      <div className="reservation-calendar__header">
        <span>{formatMonth(visibleMonth)}</span>

        <div className="reservation-calendar__navigation">
          <button
            type="button"
            aria-label="Previous month"
            onClick={() => changeMonth(-1)}
            disabled={!canGoPrevious}
          >
            <ChevronLeft size={17} />
          </button>

          <button
            type="button"
            aria-label="Next month"
            onClick={() => changeMonth(1)}
          >
            <ChevronRight size={17} />
          </button>
        </div>
      </div>

      <div className="reservation-calendar__grid">
        {["M", "T", "W", "T", "F", "S", "S"].map(
          (day, index) => (
            <span
              key={`weekday-${index}`}
              className="reservation-calendar__weekday"
            >
              {day}
            </span>
          )
        )}

        {cells.map((day, index) => {
          if (!day) {
            return (
              <span key={`empty-${index}`} />
            );
          }

          const date = new Date(
            visibleMonth.getFullYear(),
            visibleMonth.getMonth(),
            day
          );

          const value = toDateString(date);
          const disabled = value < minimum;
          const active = value === selected;

          return (
            <button
              key={value}
              type="button"
              className={
                active
                  ? "reservation-calendar__day is-selected"
                  : "reservation-calendar__day"
              }
              disabled={disabled}
              aria-label={date.toLocaleDateString(
                "en-GB",
                { dateStyle: "full" }
              )}
              aria-pressed={active}
              onClick={() => onSelect(value)}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function GuestCounter({
  label,
  description,
  value,
  onDecrease,
  onIncrease,
  canDecrease,
  canIncrease,
}) {
  return (
    <div className="reservation-guests__row">
      <div>
        <strong>{label}</strong>
        <span>{description}</span>
      </div>

      <div className="reservation-guests__counter">
        <button
          type="button"
          onClick={onDecrease}
          disabled={!canDecrease}
          aria-label={`Remove ${label === "Children" ? "child" : "adult"}`}
        >
          <Minus size={15} />
        </button>

        <span aria-live="polite">{value}</span>

        <button
          type="button"
          onClick={onIncrease}
          disabled={!canIncrease}
          aria-label={`Add ${label === "Children" ? "child" : "adult"}`}
        >
          <Plus size={15} />
        </button>
      </div>
    </div>
  );
}

function HeroReservation() {
  const navigate = useNavigate();
  const panelRef = useRef(null);

  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [openPanel, setOpenPanel] = useState(null);
  const [error, setError] = useState("");

  const today = toDateString(new Date());
  const minimumCheckout = checkIn
    ? toDateString(addDays(fromDateString(checkIn), 1))
    : toDateString(addDays(new Date(), 1));

  const totalGuests = adults + children;

  useEffect(() => {
    if (!openPanel) return undefined;

    const handleOutside = (event) => {
      if (
        panelRef.current &&
        !panelRef.current.contains(event.target)
      ) {
        setOpenPanel(null);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setOpenPanel(null);
      }
    };

    document.addEventListener("pointerdown", handleOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener(
        "pointerdown",
        handleOutside
      );

      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, [openPanel]);

  const selectArrival = (value) => {
    setCheckIn(value);

    if (checkOut && checkOut <= value) {
      setCheckOut("");
    }

    setError("");
    setOpenPanel("departure");
  };

  const selectDeparture = (value) => {
    setCheckOut(value);
    setError("");
    setOpenPanel(null);
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const currentToday = toDateString(new Date());

    if (!checkIn || !checkOut) {
      setError("Please select your arrival and departure dates.");
      setOpenPanel(!checkIn ? "arrival" : "departure");
      return;
    }

    if (checkIn < currentToday || checkOut <= checkIn) {
      setError("Please select a valid future stay.");
      return;
    }

    setError("");

    const params = new URLSearchParams({
      checkIn,
      checkOut,
      adults: String(adults),
      children: String(children),
      guests: String(totalGuests),
    });

    navigate(`/?${params.toString()}#accommodation`);
  };

  const togglePanel = (name) => {
    setOpenPanel((current) =>
      current === name ? null : name
    );
  };

  return (
    <div
      className="hero-reservation"
      ref={panelRef}
    >
<div className="hero-reservation__heading">
  <div className="hero-reservation__heading-copy">
    <span className="hero-reservation__eyebrow">
      Your time at Half Light
    </span>

    <h2>
      A stay, <em>your way.</em>
    </h2>
  </div>

  <div className="hero-reservation__aside">
    <span className="hero-reservation__aside-rule" />

    <span>
      Make the coast your own.
    </span>
  </div>
</div>

      <form
        className="hero-reservation__form"
        onSubmit={handleSubmit}
        noValidate
      >
        {/* Arrival */}

        <div className="hero-reservation__field">
          <button
            type="button"
            className="hero-reservation__trigger"
            onClick={() => togglePanel("arrival")}
            aria-expanded={openPanel === "arrival"}
            aria-label={`Arrival: ${formatDate(checkIn)}`}
          >
            <span className="hero-reservation__label">
              Check-in
            </span>

            <span className="hero-reservation__value">
              {formatDate(checkIn)}
              <CalendarDays
                size={19}
                strokeWidth={1.5}
              />
            </span>
          </button>

          {openPanel === "arrival" && (
            <div className="hero-reservation__popover">
              <Calendar
                key={`arrival-${checkIn}`}
                selected={checkIn}
                minimum={today}
                onSelect={selectArrival}
              />
            </div>
          )}
        </div>

        {/* Departure */}

        <div className="hero-reservation__field">
          <button
            type="button"
            className="hero-reservation__trigger"
            onClick={() => togglePanel("departure")}
            aria-expanded={openPanel === "departure"}
            aria-label={`Departure: ${formatDate(checkOut)}`}
          >
            <span className="hero-reservation__label">
              Check-out
            </span>

            <span className="hero-reservation__value">
              {formatDate(checkOut)}
              <CalendarDays
                size={19}
                strokeWidth={1.5}
              />
            </span>
          </button>

          {openPanel === "departure" && (
            <div className="hero-reservation__popover">
              <Calendar
                key={`departure-${minimumCheckout}`}
                selected={checkOut}
                minimum={minimumCheckout}
                onSelect={selectDeparture}
              />
            </div>
          )}
        </div>

        {/* Guests */}

        <div className="hero-reservation__field hero-reservation__field--guests">
          <button
            type="button"
            className="hero-reservation__trigger"
            onClick={() => togglePanel("guests")}
            aria-expanded={openPanel === "guests"}
            aria-label={`${adults} adults and ${children} children`}
          >
            <span className="hero-reservation__label">
              Guests
            </span>

            <span className="hero-reservation__value">
              {totalGuests}{" "}
              {totalGuests === 1 ? "guest" : "guests"}

              <UsersRound
                size={19}
                strokeWidth={1.5}
              />
            </span>
          </button>

          {openPanel === "guests" && (
            <div className="hero-reservation__popover hero-reservation__popover--guests">
              <div className="reservation-guests">
                <p className="reservation-guests__title">
                  Who's staying?
                </p>

                <GuestCounter
                  label="Adults"
                  description="Ages 13+"
                  value={adults}
                  canDecrease={adults > 1}
                  canIncrease={totalGuests < MAX_GUESTS}
                  onDecrease={() =>
                    setAdults((value) => value - 1)
                  }
                  onIncrease={() =>
                    setAdults((value) => value + 1)
                  }
                />

                <GuestCounter
                  label="Children"
                  description="Ages 0–12"
                  value={children}
                  canDecrease={children > 0}
                  canIncrease={totalGuests < MAX_GUESTS}
                  onDecrease={() =>
                    setChildren((value) => value - 1)
                  }
                  onIncrease={() =>
                    setChildren((value) => value + 1)
                  }
                />

                <p className="reservation-guests__note">
                  Up to {MAX_GUESTS} guests per room.
                  Room capacity varies by category.
                </p>

                <button
                  type="button"
                  className="reservation-guests__done"
                  onClick={() => setOpenPanel(null)}
                >
                  Done <Check size={15} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Submit */}

        <button
          type="submit"
          className="hero-reservation__submit"
        >
          <span>Explore stays</span>
          <ArrowUpRight
            size={19}
            strokeWidth={1.5}
          />
        </button>
      </form>

      {error && (
        <p
          className="hero-reservation__error"
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
}

export default HeroReservation;
