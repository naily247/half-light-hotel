import { useId, useState } from "react";

import {
  UserRound,
  Utensils,
} from "lucide-react";

import { adminApi } from "../../api/adminApi.js";

import {
  AdminModal,
  AdminNotice,
} from "../../components/ui/AdminUI.jsx";

import {
  AdminField,
  AdminSubmit,
} from "../../components/ui/AdminWorkspace.jsx";

import {
  getHotelDateKey,
} from "../../utils/adminFormatters.js";

// ---------------------------------------------------------
// DINING RESERVATION CREATION
// ---------------------------------------------------------

export default function DiningCreateModal({
  venues = [],
  onClose,
  onCreated,
}) {
  const formId = useId();

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    guestName: "",
    email: "",
    phone: "",
    specialRequests: "",
    venue: "",
    reservationDate: getHotelDateKey(),
    reservationTime: "",
    guests: 2,
  });

  const eligibleVenues = venues.filter(
    (venue) =>
      venue.isActive &&
      venue.acceptsReservations
  );

  const selectedVenue = eligibleVenues.find(
    (venue) => venue._id === form.venue
  );

  function update(key, value) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function field(key) {
    return {
      value: form[key],
      disabled: busy,

      onChange: (event) =>
        update(key, event.target.value),
    };
  }

  async function submit(event) {
    event.preventDefault();

    if (busy) return;

    setError("");

    if (!selectedVenue) {
      setError("Select an eligible dining venue.");
      return;
    }

    const guests = Number(form.guests);

    if (
      !Number.isInteger(guests) ||
      guests < 1 ||
      guests > 12
    ) {
      setError("Enter a party size between 1 and 12.");
      return;
    }

    if (
      form.reservationDate < getHotelDateKey()
    ) {
      setError("The reservation date cannot be in the past.");
      return;
    }

    if (
      !form.reservationTime ||
      form.reservationTime < selectedVenue.openingTime ||
      form.reservationTime >= selectedVenue.closingTime
    ) {
      setError("Select a time within the venue's operating hours.");
      return;
    }

    const weekday = new Date(
      `${form.reservationDate}T00:00:00Z`
    ).getUTCDay();

    if (
      !selectedVenue.operatingDays?.includes(weekday)
    ) {
      setError("The selected venue does not operate on this day.");
      return;
    }

    setBusy(true);

    try {
      const response = await adminApi.post(
        "/dining/reservations",
        {
          guestName: form.guestName.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          venue: form.venue,
          reservationDate: form.reservationDate,
          reservationTime: form.reservationTime,
          guests,
          specialRequests: form.specialRequests.trim(),
        }
      );

      onCreated(response.data);
    } catch (failure) {
      setError(
        failure.message ||
          "Unable to create the dining reservation."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <AdminModal
      open
      size="wide"
      className="ha-dining-create-modal"
      title="New dining reservation"
      description="Arrange a dining experience for a guest."
      busy={busy}
      onClose={onClose}
      footer={
        <>
          <span className="ha-modal-footer-note">
            Table availability is verified by the server.
          </span>

          <button
            type="button"
            className="ha-button ha-button--secondary"
            disabled={busy}
            onClick={onClose}
          >
            Cancel
          </button>

          <AdminSubmit
            form={formId}
            busy={busy}
            disabled={!eligibleVenues.length}
          >
            Create reservation
          </AdminSubmit>
        </>
      }
    >
      <form
        id={formId}
        className="ha-dialog-form"
        onSubmit={submit}
      >
        <AdminNotice
          type="error"
          message={error}
        />

        <div className="ha-dialog-columns">

          {/* GUEST INFORMATION */}

          <section className="ha-dialog-section">
            <div className="ha-dialog-section-heading">
              <UserRound size={19} />
              <h3>Guest information</h3>
            </div>

            <div className="ha-form-grid">
              <AdminField label="Full name" full>
                <input
                  {...field("guestName")}
                  required
                  maxLength={100}
                  autoComplete="name"
                />
              </AdminField>

              <AdminField label="Email address" full>
                <input
                  {...field("email")}
                  type="email"
                  required
                  maxLength={254}
                  autoComplete="email"
                />
              </AdminField>

              <AdminField label="Phone number" full>
                <input
                  {...field("phone")}
                  type="tel"
                  required
                  maxLength={30}
                  placeholder="+94"
                  autoComplete="tel"
                />
              </AdminField>

              <AdminField
                label="Special requests (optional)"
                full
              >
                <textarea
                  {...field("specialRequests")}
                  rows={3}
                  maxLength={500}
                  placeholder="Dietary requirements or special arrangements"
                />
              </AdminField>
            </div>
          </section>

          {/* DINING INFORMATION */}

          <section className="ha-dialog-section">
            <div className="ha-dialog-section-heading">
              <Utensils size={19} />
              <h3>Dining information</h3>
            </div>

            <div className="ha-form-grid">
              <AdminField label="Dining venue" full>
                <select
                  value={form.venue}
                  required
                  disabled={busy}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      venue: event.target.value,
                      reservationTime: "",
                    }))
                  }
                >
                  <option value="">
                    Select dining venue
                  </option>

                  {eligibleVenues.map((venue) => (
                    <option
                      key={venue._id}
                      value={venue._id}
                    >
                      {venue.name}
                    </option>
                  ))}
                </select>
              </AdminField>

              <AdminField label="Reservation date">
                <input
                  {...field("reservationDate")}
                  type="date"
                  min={getHotelDateKey()}
                  required
                />
              </AdminField>

              <AdminField label="Arrival time">
                <input
                  {...field("reservationTime")}
                  type="time"
                  min={selectedVenue?.openingTime}
                  max={selectedVenue?.closingTime}
                  required
                />
              </AdminField>

              <AdminField label="Number of guests" full>
                <input
                  {...field("guests")}
                  type="number"
                  min={1}
                  max={12}
                  step={1}
                  required
                />
              </AdminField>
            </div>

            {selectedVenue && (
              <div className="ha-dining-schedule-preview">
                <span>Operating hours</span>

                <strong>
                  {selectedVenue.openingTime}
                  {" — "}
                  {selectedVenue.closingTime}
                </strong>

                <small>
                  Standard reservation duration:{" "}
                  {selectedVenue.reservationDuration} minutes
                </small>
              </div>
            )}
          </section>
        </div>

        {/* RESERVATION SUMMARY */}

        <div className="ha-dialog-summary">
          <div className="ha-dialog-summary-item">
            <span>Party size</span>
            <strong>
              {form.guests || "—"} guests
            </strong>
          </div>

          <div className="ha-dialog-summary-item">
            <span>Dining duration</span>
            <strong>
              {selectedVenue
                ? `${selectedVenue.reservationDuration} min`
                : "—"}
            </strong>
          </div>

          <div className="ha-dialog-summary-item">
            <span>Initial status</span>
            <strong>Pending</strong>
          </div>
        </div>
      </form>
    </AdminModal>
  );
}