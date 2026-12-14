import { useEffect, useState } from "react";
import {
  CalendarDays, Clock3, Users, MapPin,
  Search, CheckCircle2, AlertCircle, Info,
} from "lucide-react";

import { adminApi } from "../../api/adminApi.js";

import {
  AdminModal, AdminNotice, AdminStatusBadge,
} from "../../components/ui/AdminUI.jsx";

import {
  AdminField, AdminDetails, AdminSubmit,
} from "../../components/ui/AdminWorkspace.jsx";

import {
  formatNumber, getHotelDateKey,
} from "../../utils/adminFormatters.js";

import {
  addQuotationMonths, isQuotationDate,
} from "./quotationConstants.js";

import {
  EVENT_BOOKING_LIMITS,
  calculateEventSchedule,
  readBufferMinutes,
  isEventTime,
  formatEventScheduleDateTime,
  formatEventDuration,
} from "./eventBookingConstants.js";

// ---------------------------------------------------------
// INITIAL CONFIGURATION
// ---------------------------------------------------------

function getInitialForm() {
  return {
    eventDate: "",
    startTime: "",
    endTime: "",
    guests: "",
    setupMinutes: String(
      EVENT_BOOKING_LIMITS.defaultSetupMinutes
    ),
    teardownMinutes: String(
      EVENT_BOOKING_LIMITS.defaultTeardownMinutes
    ),
  };
}

function Section({ title, icon: Icon, children }) {
  return (
    <section className="ha-dialog-section">
      <div className="ha-dialog-section-heading">
        <Icon size={19} strokeWidth={1.7} />
        <h3>{title}</h3>
      </div>
      {children}
    </section>
  );
}

// ---------------------------------------------------------
// VENUE AVAILABILITY CHECKER
// ---------------------------------------------------------

export default function EventSpaceAvailabilityModal({
  space,
  onClose,
}) {
  const [form, setForm] = useState(getInitialForm);
  const [today, setToday] = useState(() => getHotelDateKey());
  const [now, setNow] = useState(() => Date.now());

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
      setToday(getHotelDateKey());
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  const maximumDate = addQuotationMonths(
    today,
    EVENT_BOOKING_LIMITS.advanceMonths
  );

  const schedule = calculateEventSchedule(form);

  const guestCount = Number(form.guests);

  const exceedsCapacity =
    Number.isSafeInteger(guestCount) &&
    guestCount > space.capacity;

  const validGuestCount =
    Number.isSafeInteger(guestCount) &&
    guestCount > 0 &&
    guestCount <= 100000;

  const inactive = !space.isActive;

  // -------------------------------------------------------
  // FORM MANAGEMENT
  // -------------------------------------------------------

  function update(key, value) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));

    setError("");
    setResult(null);
  }

  function field(key) {
    return {
      value: form[key],
      disabled: busy || inactive,
      onChange: (event) => update(key, event.target.value),
    };
  }

  function resetForm() {
    setForm(getInitialForm());
    setError("");
    setResult(null);
  }

  function requestClose() {
    if (!busy) onClose();
  }

  // -------------------------------------------------------
  // VALIDATION
  // -------------------------------------------------------

  function validate() {
    if (inactive) {
      return "This event space is inactive.";
    }

    if (
      !isQuotationDate(form.eventDate) ||
      form.eventDate < today ||
      form.eventDate > maximumDate
    ) {
      return "Select a valid event date within the next 24 months.";
    }

    if (
      !isEventTime(form.startTime) ||
      !isEventTime(form.endTime)
    ) {
      return "Enter valid event start and end times.";
    }

    if (form.endTime <= form.startTime) {
      return "The event must end after its start time on the same date.";
    }

    if (!validGuestCount) {
      return "Enter a valid positive whole-number guest count.";
    }

    if (exceedsCapacity) {
      return `This venue accommodates a maximum of ${space.capacity} guests.`;
    }

    if (
      readBufferMinutes(form.setupMinutes) === null ||
      readBufferMinutes(form.teardownMinutes) === null
    ) {
      return "Setup and teardown must each be between 0 and 720 minutes.";
    }

    if (!schedule) {
      return "The selected event schedule is invalid.";
    }

    if (
      new Date(schedule.reservedFrom).getTime() <= now
    ) {
      return "The venue setup period must begin in the future.";
    }

    return "";
  }

  // -------------------------------------------------------
  // AVAILABILITY REQUEST
  // -------------------------------------------------------

  async function checkAvailability(event) {
    event.preventDefault();

    if (busy) return;

    setError("");
    setResult(null);

    const validationError = validate();

    if (validationError) {
      setError(validationError);
      return;
    }

    setBusy(true);

    try {
      const response = await adminApi.get(
        "/events/bookings/availability",
        {
          eventSpace: space._id,
          guests: guestCount,
          eventDate: form.eventDate,
          startTime: form.startTime,
          endTime: form.endTime,
          setupMinutes: Number(form.setupMinutes),
          teardownMinutes: Number(form.teardownMinutes),
        }
      );

      setResult({
        ...response.data,
        checkedAt: new Date().toISOString(),
      });

    } catch (failure) {
      setError(
        failure.message ||
          "Unable to verify venue availability."
      );

    } finally {
      setBusy(false);
    }
  }

  // -------------------------------------------------------
  // INTERFACE
  // -------------------------------------------------------

  return (
    <AdminModal
      open
      size="wide"
      className="ha-event-space-availability-modal"
      title="Check venue availability"
      description={`Explore possible event arrangements at ${space.name}.`}
      busy={busy}
      onClose={requestClose}
    >
      <AdminNotice type="error" message={error} />

      {inactive && (
        <AdminNotice
          type="warning"
          message="This venue is inactive and cannot accept new event bookings."
        />
      )}

      <form
        className="ha-dialog-form"
        noValidate
        onSubmit={checkAvailability}
      >

        {/* VENUE CONTEXT */}

        <div className="ha-dialog-summary">
          <div className="ha-dialog-summary-item">
            <span>Event space</span>
            <strong>{space.name}</strong>
          </div>

          <div className="ha-dialog-summary-item">
            <span>Maximum capacity</span>
            <strong>
              {formatNumber(space.capacity)} guests
            </strong>
          </div>

          <div className="ha-dialog-summary-item">
            <span>Venue status</span>
            <AdminStatusBadge
              status={inactive ? "Inactive" : "Active"}
            />
          </div>
        </div>

        <div className="ha-dialog-columns">

          {/* SCHEDULE CONFIGURATION */}

          <Section title="Proposed event" icon={CalendarDays}>
            <div className="ha-form-grid">

              <AdminField label="Event date">
                <input
                  {...field("eventDate")}
                  type="date"
                  min={today}
                  max={maximumDate}
                  required
                />
              </AdminField>

              <AdminField label="Expected guests">
                <input
                  {...field("guests")}
                  type="number"
                  min={1}
                  max={Math.min(space.capacity, 100000)}
                  step={1}
                  placeholder="Guest count"
                  required
                />
              </AdminField>

              <AdminField label="Event start time">
                <input
                  {...field("startTime")}
                  type="time"
                  required
                />
              </AdminField>

              <AdminField label="Event end time">
                <input
                  {...field("endTime")}
                  type="time"
                  required
                />
              </AdminField>

              <AdminField label="Setup period (minutes)">
                <input
                  {...field("setupMinutes")}
                  type="number"
                  min={0}
                  max={720}
                  step={1}
                  required
                />
              </AdminField>

              <AdminField label="Teardown period (minutes)">
                <input
                  {...field("teardownMinutes")}
                  type="number"
                  min={0}
                  max={720}
                  step={1}
                  required
                />
              </AdminField>

            </div>

            {exceedsCapacity && (
              <AdminNotice
                type="warning"
                message={`The expected guest count exceeds this venue's capacity of ${space.capacity}.`}
              />
            )}

            {validGuestCount && !exceedsCapacity && (
              <div className="ha-event-space-capacity-preview">
                <div>
                  <Users size={17} />
                  <strong>Proposed capacity usage</strong>
                  <span>
                    {Math.round(
                      (guestCount / space.capacity) * 100
                    )}%
                  </span>
                </div>

                <progress
                  value={guestCount}
                  max={space.capacity}
                  aria-label="Proposed capacity usage"
                />

                <small>
                  {formatNumber(guestCount)} of{" "}
                  {formatNumber(space.capacity)} guest spaces
                </small>
              </div>
            )}

            <div className="ha-event-enquiry-note">
              <MapPin size={17} />
              <p>
                {space.location || "Half Light event venue"}.
                All schedule times use Sri Lankan hotel time.
              </p>
            </div>

          </Section>

          {/* VENUE RESERVATION PREVIEW */}

          <Section
            title="Proposed reservation window"
            icon={Clock3}
          >
            {schedule ? (
              <>
                <AdminDetails
                  items={[
                    {
                      label: "Venue setup begins",
                      value: formatEventScheduleDateTime(
                        schedule.reservedFrom
                      ),
                      full: true,
                    },
                    {
                      label: "Event begins",
                      value: formatEventScheduleDateTime(
                        schedule.startAt
                      ),
                      full: true,
                    },
                    {
                      label: "Event ends",
                      value: formatEventScheduleDateTime(
                        schedule.endAt
                      ),
                      full: true,
                    },
                    {
                      label: "Teardown ends",
                      value: formatEventScheduleDateTime(
                        schedule.reservedUntil
                      ),
                      full: true,
                    },
                  ]}
                />

                <div className="ha-dialog-summary">
                  <div className="ha-dialog-summary-item">
                    <span>Event duration</span>
                    <strong>
                      {formatEventDuration(
                        schedule.eventMinutes
                      )}
                    </strong>
                  </div>

                  <div className="ha-dialog-summary-item">
                    <span>Reserved duration</span>
                    <strong>
                      {formatEventDuration(
                        schedule.reservedMinutes
                      )}
                    </strong>
                  </div>
                </div>
              </>
            ) : (
              <div className="ha-quotation-empty">
                <Clock3 size={30} strokeWidth={1.4} />
                <strong>Schedule preview</strong>
                <p>
                  Enter the proposed event date and times
                  to calculate the complete venue period.
                </p>
              </div>
            )}

            {/* AVAILABILITY RESPONSE */}

            {result && (
              <div
                className={[
                  "ha-event-availability-result",
                  result.available
                    ? "ha-event-availability-result--available"
                    : "ha-event-availability-result--unavailable",
                ].join(" ")}
                role="status"
              >
                {result.available ? (
                  <CheckCircle2 size={22} />
                ) : (
                  <AlertCircle size={22} />
                )}

                <div>
                  <strong>
                    {result.available
                      ? "Venue currently available"
                      : "Venue unavailable"}
                  </strong>

                  <p>
                    {result.available
                      ? "The requested guest count and reservation window passed the availability check."
                      : "The venue cannot accommodate the proposed schedule or guest count."}
                  </p>

                  <p>
                    Checked at{" "}
                    {formatEventScheduleDateTime(
                      result.checkedAt
                    )}
                  </p>
                </div>
              </div>
            )}

            <div className="ha-event-enquiry-note">
              <Info size={17} />
              <p>
                This is an availability enquiry only.
                No booking, quotation or temporary venue
                reservation is created.
              </p>
            </div>

          </Section>

        </div>

        {/* FOOTER */}

        <div className="ha-event-dialog-actions">

          <button
            type="button"
            className="ha-button ha-button--secondary"
            disabled={busy}
            onClick={resetForm}
          >
            Reset schedule
          </button>

          <div className="ha-operation-actions">

            <button
              type="button"
              className="ha-button ha-button--secondary"
              disabled={busy}
              onClick={requestClose}
            >
              Close
            </button>

            <AdminSubmit
              busy={busy}
              disabled={
                inactive ||
                exceedsCapacity ||
                !validGuestCount ||
                !schedule
              }
            >
              <Search size={17} />
              Check availability
            </AdminSubmit>

          </div>
        </div>

      </form>
    </AdminModal>
  );
}