import { useEffect, useState } from "react";

import {
  CalendarDays,
  Clock3,
  Users,
  MapPin,
  Settings2,
  CalendarCheck,
  CheckCircle2,
  AlertCircle,
  FileText,
  Search,
  Info,
} from "lucide-react";

import { adminApi } from "../../api/adminApi.js";
import { useAdminQuery } from "../../hooks/useAdminQuery.js";

import {
  AdminModal,
  AdminNotice,
  AdminLoading,
  AdminError,
  AdminStatusBadge,
} from "../../components/ui/AdminUI.jsx";

import {
  AdminField,
  AdminDetails,
  AdminSubmit,
} from "../../components/ui/AdminWorkspace.jsx";

import {
  formatMoney,
  formatDate,
  formatNumber,
  getHotelDateKey,
} from "../../utils/adminFormatters.js";

import {
  CLOSED_INQUIRY_STATUSES,
} from "./eventConstants.js";

import {
  addQuotationMonths,
  isQuotationDate,
  getQuotationValidityDate,
} from "./quotationConstants.js";

import {
  EVENT_BOOKING_LIMITS,
  getEventRecordId,
  getEventCalendarDate,
  isEventTime,
  readBufferMinutes,
  calculateEventSchedule,
  formatEventDuration,
  formatEventScheduleDateTime,
} from "./eventBookingConstants.js";

// ---------------------------------------------------------
// CONFIGURATION
// ---------------------------------------------------------

const TABS = [
  {
    value: "schedule",
    label: "Event schedule",
    icon: CalendarDays,
  },
  {
    value: "review",
    label: "Coordination & review",
    icon: Settings2,
  },
];

const SCHEDULE_FIELDS = [
  "eventDate",
  "startTime",
  "endTime",
  "setupMinutes",
  "teardownMinutes",
];

function getInitialForm(inquiry) {
  const today = getHotelDateKey();
  const preferred = getEventCalendarDate(inquiry.preferredDate);

  return {
    eventDate: preferred >= today ? preferred : "",
    startTime: "",
    endTime: "",
    setupMinutes: String(
      EVENT_BOOKING_LIMITS.defaultSetupMinutes
    ),
    teardownMinutes: String(
      EVENT_BOOKING_LIMITS.defaultTeardownMinutes
    ),
    assignedTo: inquiry.assignedTo || "",
    notes: "",
  };
}

function getScheduleKey(form) {
  return JSON.stringify(
    SCHEDULE_FIELDS.map((field) => form[field])
  );
}

function getSchedulePayload(form) {
  return {
    eventDate: form.eventDate,
    startTime: form.startTime,
    endTime: form.endTime,
    setupMinutes: Number(form.setupMinutes),
    teardownMinutes: Number(form.teardownMinutes),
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
// BOOKING EDITOR
// ---------------------------------------------------------

function BookingEditor({
  quotation,
  inquiry,
  busy,
  onBusyChange,
  onClose,
  onCreated,
}) {
  const [initialForm] = useState(
    () => getInitialForm(inquiry)
  );

  const [form, setForm] = useState(initialForm);
  const [activeTab, setActiveTab] = useState("schedule");
const [today] = useState(() => getHotelDateKey());
const [now, setNow] = useState(() => Date.now());

useEffect(() => {
  const timer = window.setInterval(() => {
    setNow(Date.now());
  }, 1000);

  return () => window.clearInterval(timer);
}, []);
  const [error, setError] = useState("");
  const [availability, setAvailability] = useState(null);
  const [checking, setChecking] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [confirmClose, setConfirmClose] = useState(false);

  const maximumDate = addQuotationMonths(
    today,
    EVENT_BOOKING_LIMITS.advanceMonths
  );

  const spaceId = getEventRecordId(quotation.eventSpace);
  const inquirySpaceId = getEventRecordId(inquiry.eventSpace);

  const preferredDate = getEventCalendarDate(
    inquiry.preferredDate
  );

  const alternateDate = getEventCalendarDate(
    inquiry.alternateDate
  );

  const schedule = calculateEventSchedule(form);

  const scheduleKey = getScheduleKey(form);

  const availabilityMatches =
    availability?.key === scheduleKey;

  const venueAvailable =
    availabilityMatches &&
    availability?.data?.available === true;

  const closedInquiry =
    CLOSED_INQUIRY_STATUSES.includes(inquiry.status);

  const invalidQuotation =
    quotation.status !== "Accepted";

  const invalidVenue =
    !spaceId ||
    spaceId !== inquirySpaceId ||
    inquiry.eventSpace?.isActive === false ||
    inquiry.expectedGuests > quotation.eventSpace?.capacity;

  const blocked =
    closedInquiry ||
    invalidQuotation ||
    invalidVenue;

  const locked = busy || checking;

  const dirty =
    JSON.stringify(form) !== JSON.stringify(initialForm) ||
    confirmed;

  // -------------------------------------------------------
  // FORM CONTROLS
  // -------------------------------------------------------

  function update(key, value) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));

    setError("");
    setConfirmed(false);

    if (SCHEDULE_FIELDS.includes(key)) {
      setAvailability(null);
    }
  }

  function field(key) {
    return {
      value: form[key],
      disabled: locked,

      onChange: (event) =>
        update(key, event.target.value),
    };
  }

  function requestClose() {
    if (locked) return;

    if (dirty) {
      setConfirmClose(true);
      return;
    }

    onClose();
  }

  // -------------------------------------------------------
  // SCHEDULE VALIDATION
  // -------------------------------------------------------

  function validateSchedule() {
    const currentDate = getHotelDateKey();

    const latestDate = addQuotationMonths(
      currentDate,
      EVENT_BOOKING_LIMITS.advanceMonths
    );

    if (
      !isQuotationDate(form.eventDate) ||
      form.eventDate < currentDate ||
      form.eventDate > latestDate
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
      return "The event end time must be later than its start time on the same date.";
    }

    if (
      readBufferMinutes(form.setupMinutes) === null ||
      readBufferMinutes(form.teardownMinutes) === null
    ) {
      return "Setup and teardown periods must be whole numbers between 0 and 720 minutes.";
    }

    if (!schedule) {
      return "The event schedule is invalid.";
    }

    if (
      new Date(schedule.reservedFrom).getTime() <= now
    ) {
      return "The venue setup period must begin in the future.";
    }

    return "";
  }

  function validateEligibility() {
    if (invalidQuotation) {
      return "An accepted quotation is required.";
    }

    const expiry = new Date(quotation.validUntil).getTime();

    if (
      !Number.isFinite(expiry) ||
      expiry <= now
    ) {
      return "The accepted quotation has expired.";
    }

    if (closedInquiry) {
      return "The associated enquiry is no longer open.";
    }

    if (invalidVenue) {
      return "The selected event venue is unavailable or incompatible with this enquiry.";
    }

    return "";
  }

  // -------------------------------------------------------
  // LIVE AVAILABILITY CHECK
  // -------------------------------------------------------

  async function checkAvailability() {
    if (locked) return;

    setError("");
    setAvailability(null);
    setConfirmed(false);

    const validationError =
      validateEligibility() || validateSchedule();

    if (validationError) {
      setError(validationError);
      setActiveTab("schedule");
      return;
    }

    const checkedKey = scheduleKey;

    setChecking(true);

    try {
      const response = await adminApi.get(
        "/events/bookings/availability",
        {
          eventSpace: spaceId,
          guests: inquiry.expectedGuests,
          ...getSchedulePayload(form),
        }
      );

      setAvailability({
        key: checkedKey,
        data: response.data,
      });

    } catch (failure) {
      setError(
        failure.message ||
          "Unable to check event space availability."
      );

    } finally {
      setChecking(false);
    }
  }

  function reviewBooking() {
    const validationError =
      validateEligibility() || validateSchedule();

    if (validationError) {
      setError(validationError);
      setActiveTab("schedule");
      return;
    }

    if (!venueAvailable) {
      setError(
        "Check and confirm venue availability before reviewing the booking."
      );

      return;
    }

    setError("");
    setActiveTab("review");
  }

  // -------------------------------------------------------
  // CONFIRM EVENT BOOKING
  // -------------------------------------------------------

  async function submit(event) {
    event.preventDefault();

    if (locked || confirmClose) return;

    setError("");

    const validationError =
      validateEligibility() || validateSchedule();

    if (validationError) {
      setError(validationError);
      setActiveTab("schedule");
      return;
    }

    if (!venueAvailable) {
      setError(
        "The current schedule has not been verified as available."
      );

      setActiveTab("schedule");
      return;
    }

    if (!confirmed) {
      setError(
        "Confirm that the event arrangements have been agreed with the guest."
      );

      setActiveTab("review");
      return;
    }

    if (
      form.assignedTo.trim().length >
      EVENT_BOOKING_LIMITS.assignmentLength
    ) {
      setError("Staff assignment must not exceed 100 characters.");
      return;
    }

    if (
      form.notes.trim().length >
      EVENT_BOOKING_LIMITS.notesLength
    ) {
      setError("Event notes must not exceed 2000 characters.");
      return;
    }

    const body = {
      quotation: quotation._id,
      ...getSchedulePayload(form),
      assignedTo: form.assignedTo.trim(),
      notes: form.notes.trim(),
    };

    onBusyChange(true);

    try {
      const response = await adminApi.post(
        "/events/bookings",
        body
      );

      onCreated(response.data);

    } catch (failure) {
      setError(
        failure.message ||
          "Unable to confirm event booking."
      );

      // Another booking may have reserved the venue
      // after our preliminary availability check.

      setAvailability(null);
      setConfirmed(false);
      setActiveTab("schedule");

    } finally {
      onBusyChange(false);
    }
  }

  // -------------------------------------------------------
  // BOOKING INTERFACE
  // -------------------------------------------------------

  return (
    <>
      <AdminNotice type="error" message={error} />

      {blocked && (
        <AdminNotice
          type="warning"
          message="This quotation or enquiry is not currently eligible for event booking creation."
        />
      )}

      {confirmClose && (
        <div className="ha-guest-discard-confirm">
          <div>
            <strong>Discard event booking?</strong>
            <p>
              Unsaved scheduling and coordination
              information will be lost.
            </p>
          </div>

          <div className="ha-operation-actions">
            <button
              type="button"
              className="ha-button ha-button--secondary"
              onClick={() => setConfirmClose(false)}
            >
              Continue editing
            </button>

            <button
              type="button"
              className="ha-button ha-button--danger"
              onClick={onClose}
            >
              Discard booking
            </button>
          </div>
        </div>
      )}

      <div hidden={confirmClose}>
        <form
          className="ha-dialog-form"
          noValidate
          onSubmit={submit}
        >

          {/* ACCEPTED COMMERCIAL ARRANGEMENTS */}

          <div className="ha-quotation-context">
            <div className="ha-quotation-context-identity">
              <span>Accepted quotation</span>
              <strong>{inquiry.contactName}</strong>
              <small>
                {inquiry.eventType} · Revision {quotation.revision}
              </small>
            </div>

            <div className="ha-event-space-preview-item">
              <MapPin size={19} />
              <div>
                <span>Event space</span>
                <strong>
                  {quotation.eventSpace?.name || "Unavailable"}
                </strong>
              </div>
            </div>

            <div className="ha-event-space-preview-item">
              <Users size={19} />
              <div>
                <span>Expected guests</span>
                <strong>
                  {formatNumber(inquiry.expectedGuests)}
                </strong>
              </div>
            </div>

            <div className="ha-event-space-preview-item">
              <FileText size={19} />
              <div>
                <span>Agreed amount</span>
                <strong>
                  {formatMoney(quotation.totalAmount)}
                </strong>
              </div>
            </div>
          </div>

          {/* INTERNAL NAVIGATION */}

          <div
            className="ha-dialog-tabs"
            role="group"
            aria-label="Event booking editor views"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;

              return (
                <button
                  key={tab.value}
                  type="button"
                  disabled={locked}
                  aria-pressed={activeTab === tab.value}
                  className={[
                    "ha-dialog-tab",
                    activeTab === tab.value
                      ? "ha-dialog-tab--active"
                      : "",
                  ].join(" ")}
                  onClick={() => {
                    if (tab.value === "review") {
                      reviewBooking();
                    } else {
                      setActiveTab("schedule");
                    }
                  }}
                >
                  <Icon size={17} />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* ===========================================
              EVENT SCHEDULE
              =========================================== */}

          {activeTab === "schedule" && (
            <div className="ha-dialog-columns">

              <Section
                title="Event scheduling"
                icon={CalendarDays}
              >
                <div className="ha-form-grid">

                  <AdminField label="Event date" full>
                    <input
                      {...field("eventDate")}
                      type="date"
                      min={today}
                      max={maximumDate}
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

                <div className="ha-event-enquiry-note">
                  <Info size={17} />
                  <p>
                    All scheduling uses Sri Lankan hotel time.
                    Event start and end must fall on the same
                    event date.
                  </p>
                </div>

                <div className="ha-dialog-column">
                  <AdminDetails
                    items={[
                      {
                        label: "Preferred enquiry date",
                        value: preferredDate
                          ? formatDate(preferredDate)
                          : "Not specified",
                      },
                      {
                        label: "Alternate enquiry date",
                        value: alternateDate
                          ? formatDate(alternateDate)
                          : "Not specified",
                      },
                    ]}
                  />
                </div>

              </Section>

              <Section
                title="Venue reservation window"
                icon={Clock3}
              >
                {schedule ? (
                  <>
                    <AdminDetails
                      items={[
                        {
                          label: "Venue reserved from",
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
                          label: "Venue released at",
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
                        <span>Total reserved period</span>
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
                    <strong>Schedule not yet complete</strong>
                    <p>
                      Select the date, event times and operational
                      periods to preview venue allocation.
                    </p>
                  </div>
                )}

                <div className="ha-operation-actions">
                  <button
                    type="button"
                    className="ha-button ha-button--secondary"
                    disabled={locked || blocked || !schedule}
                    onClick={checkAvailability}
                  >
                    <Search size={17} />

                    {checking
                      ? "Checking availability…"
                      : "Check venue availability"}
                  </button>
                </div>

                {availabilityMatches && (
                  <div
                    className={[
                      "ha-event-availability-result",
                      venueAvailable
                        ? "ha-event-availability-result--available"
                        : "ha-event-availability-result--unavailable",
                    ].join(" ")}
                    role="status"
                  >
                    {venueAvailable ? (
                      <CheckCircle2 size={22} />
                    ) : (
                      <AlertCircle size={22} />
                    )}

                    <div>
                      <strong>
                        {venueAvailable
                          ? "Venue currently available"
                          : "Venue unavailable"}
                      </strong>

                      <p>
                        {venueAvailable
                          ? "The selected reservation window passed the availability check."
                          : "The venue cannot accommodate the requested schedule or guest count."}
                      </p>
                    </div>
                  </div>
                )}

                <div className="ha-event-enquiry-note">
                  <Info size={17} />
                  <p>
                    Availability is preliminary. The backend
                    checks again when the booking is confirmed.
                  </p>
                </div>

              </Section>

            </div>
          )}

          {/* ===========================================
              COORDINATION AND REVIEW
              =========================================== */}

          {activeTab === "review" && (
            <div className="ha-dialog-columns">

              <Section
                title="Event coordination"
                icon={Settings2}
              >
                <div className="ha-form-grid">

                  <AdminField
                    label="Assigned event coordinator"
                    full
                  >
                    <input
                      {...field("assignedTo")}
                      maxLength={100}
                      placeholder="Staff member name"
                    />
                  </AdminField>

                  <AdminField label="Operational notes" full>
                    <textarea
                      {...field("notes")}
                      rows={5}
                      maxLength={2000}
                      placeholder="Record event setup, staffing, catering coordination and operational requirements."
                    />
                  </AdminField>

                </div>

                <div className="ha-character-count">
                  {form.notes.length} / 2000
                </div>

                <AdminDetails
                  items={[
                    {
                      label: "Contact name",
                      value: inquiry.contactName,
                    },
                    {
                      label: "Phone",
                      value: inquiry.phone,
                    },
                    {
                      label: "Email",
                      value: inquiry.email,
                      full: true,
                    },
                  ]}
                />
              </Section>

              <Section
                title="Booking confirmation"
                icon={CalendarCheck}
              >
                <AdminDetails
                  items={[
                    {
                      label: "Event date",
                      value: formatDate(form.eventDate),
                    },
                    {
                      label: "Expected guests",
                      value: formatNumber(inquiry.expectedGuests),
                    },
                    {
                      label: "Reserved from",
                      value: formatEventScheduleDateTime(
                        schedule?.reservedFrom
                      ),
                      full: true,
                    },
                    {
                      label: "Reserved until",
                      value: formatEventScheduleDateTime(
                        schedule?.reservedUntil
                      ),
                      full: true,
                    },
                    {
                      label: "Quotation status",
                      value: (
                        <AdminStatusBadge status={quotation.status} />
                      ),
                    },
                    {
                      label: "Booking status",
                      value: (
                        <AdminStatusBadge status="Confirmed" />
                      ),
                    },
                  ]}
                />

                <div className="ha-quotation-review-total">
                  <span>Agreed event amount</span>
                  <strong>
                    {formatMoney(quotation.totalAmount)}
                  </strong>
                </div>

                <label className="ha-quotation-confirmation">
                  <input
                    type="checkbox"
                    checked={confirmed}
                    disabled={locked}
                    onChange={(event) =>
                      setConfirmed(event.target.checked)
                    }
                  />

                  <span>
                    I confirm that the guest has agreed to the
                    selected event date, schedule, venue and
                    accepted quotation.
                  </span>
                </label>

                <div className="ha-event-enquiry-note">
                  <Info size={17} />
                  <p>
                    Confirmation reserves the venue and closes
                    the associated enquiry. It does not record
                    a payment or issue an invoice.
                  </p>
                </div>

              </Section>

            </div>
          )}

          {/* EDITOR FOOTER */}

          <div className="ha-event-dialog-actions">
            <span className="ha-modal-footer-note">
              {dirty
                ? "You have unsaved booking changes."
                : "Half Light · Event coordination"}
            </span>

            <div className="ha-operation-actions">

              <button
                type="button"
                className="ha-button ha-button--secondary"
                disabled={locked}
                onClick={requestClose}
              >
                Cancel
              </button>

              {activeTab === "schedule" ? (
                <button
                  type="button"
                  className="ha-button"
                  disabled={locked || blocked || !venueAvailable}
                  onClick={reviewBooking}
                >
                  Review booking
                </button>
              ) : (
                <AdminSubmit
                  busy={busy}
                  disabled={
                    locked ||
                    blocked ||
                    !confirmed ||
                    !venueAvailable
                  }
                >
                  Confirm event booking
                </AdminSubmit>
              )}

            </div>
          </div>

        </form>
      </div>
    </>
  );
}

// ---------------------------------------------------------
// FETCH ASSOCIATED ENQUIRY
// ---------------------------------------------------------

function BookingInquiryLoader({
  quotation,
  busy,
  onBusyChange,
  onClose,
  onCreated,
}) {
  const inquiryId = getEventRecordId(quotation.inquiry);

  const inquiry = useAdminQuery(
    `/events/inquiries/${inquiryId}`
  );

  if (inquiry.loading) {
    return <AdminLoading text="Loading event enquiry…" />;
  }

  if (inquiry.error) {
    return (
      <AdminError
        message={inquiry.error}
        onRetry={inquiry.refresh}
      />
    );
  }

  if (!inquiry.data) {
    return (
      <AdminNotice
        type="error"
        message="The associated event enquiry could not be retrieved."
      />
    );
  }

  return (
    <BookingEditor
      quotation={quotation}
      inquiry={inquiry.data}
      busy={busy}
      onBusyChange={onBusyChange}
      onClose={onClose}
      onCreated={onCreated}
    />
  );
}

// ---------------------------------------------------------
// MAIN EVENT BOOKING CREATION MODAL
// ---------------------------------------------------------

export default function EventBookingCreateModal({
  quotationId,
  onClose,
  onCreated,
}) {
  const [busy, setBusy] = useState(false);

  const quotation = useAdminQuery(
    `/events/quotations/${quotationId}`
  );

  function requestClose() {
    if (busy) return;

    if (!quotation.data) {
      onClose();
      return;
    }

    if (
      window.confirm(
        "Close the event booking editor? Any unsaved changes will be lost."
      )
    ) {
      onClose();
    }
  }

  return (
    <AdminModal
      open
      size="wide"
      className="ha-event-booking-create-modal"
      title="Confirm event booking"
      description={
        quotation.data
          ? `Accepted quotation · Revision ${quotation.data.revision} · Valid through ${formatDate(
              getQuotationValidityDate(
                quotation.data.validUntil
              )
            )}`
          : "Convert accepted commercial arrangements into a scheduled event."
      }
      busy={busy}
      onClose={requestClose}
    >
      {quotation.loading ? (
        <AdminLoading text="Loading accepted quotation…" />

      ) : quotation.error ? (
        <AdminError
          message={quotation.error}
          onRetry={quotation.refresh}
        />

      ) : quotation.data &&
        getEventRecordId(quotation.data.inquiry) ? (
        <BookingInquiryLoader
          key={quotationId}
          quotation={quotation.data}
          busy={busy}
          onBusyChange={setBusy}
          onClose={onClose}
          onCreated={onCreated}
        />

      ) : (
        <AdminNotice
          type="error"
          message="The quotation or its associated enquiry is unavailable."
        />
      )}
    </AdminModal>
  );
}