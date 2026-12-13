import { useId, useState } from "react";

import {
  UserRound,
  CalendarDays,
  Users,
  MapPin,
  Info,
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
  formatNumber,
} from "../../utils/adminFormatters.js";

import {
  EVENT_TYPES,
} from "./eventConstants.js";

// ---------------------------------------------------------
// INITIAL FORM
// ---------------------------------------------------------

const INITIAL_FORM = {
  contactName: "",
  email: "",
  phone: "",

  eventSpace: "",
  eventType: "",

  preferredDate: "",
  alternateDate: "",

  expectedGuests: "",

  message: "",
};

// ---------------------------------------------------------
// DATE VALIDATION
// ---------------------------------------------------------

function getMaximumEventDate(today) {
  const date = new Date(
    `${today}T00:00:00.000Z`
  );

  date.setUTCFullYear(
    date.getUTCFullYear() + 2
  );

  return date.toISOString().slice(0, 10);
}

function isCalendarDate(value) {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return false;
  }

  const date = new Date(
    `${value}T00:00:00.000Z`
  );

  return (
    Number.isFinite(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

// ---------------------------------------------------------
// EVENT ENQUIRY CREATION
// ---------------------------------------------------------

export default function EventInquiryCreateModal({
  spaces = [],
  onClose,
  onCreated,
}) {
  const formId = useId();

  const eventTypesId = useId();

  const [today] = useState(
    () => getHotelDateKey()
  );

  const [form, setForm] =
    useState(INITIAL_FORM);

  const [busy, setBusy] =
    useState(false);

  const [error, setError] =
    useState("");

  const [confirmClose, setConfirmClose] =
    useState(false);

  // -------------------------------------------------------
  // AVAILABLE EVENT SPACES
  // -------------------------------------------------------

  const activeSpaces =
    spaces.filter(
      (space) => space.isActive
    );

  const selectedSpace =
    activeSpaces.find(
      (space) =>
        space._id === form.eventSpace
    );

  const guestCount =
    Number(form.expectedGuests);

  const maximumDate =
    getMaximumEventDate(today);

  const exceedsCapacity =
    Boolean(selectedSpace) &&
    Number.isFinite(guestCount) &&
    guestCount > selectedSpace.capacity;

  const dirty =
    JSON.stringify(form) !==
    JSON.stringify(INITIAL_FORM);

  // -------------------------------------------------------
  // FORM CONTROLS
  // -------------------------------------------------------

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
        update(
          key,
          event.target.value
        ),
    };
  }

  function requestClose() {
    if (busy) return;

    if (dirty) {
      setConfirmClose(true);
      return;
    }

    onClose();
  }

  // -------------------------------------------------------
  // CREATE ENQUIRY
  // -------------------------------------------------------

  async function submit(event) {
    event.preventDefault();

    if (
      busy ||
      confirmClose
    ) {
      return;
    }

    setError("");

    const contactName =
      form.contactName.trim();

    const email =
      form.email.trim();

    const phone =
      form.phone.trim();

    const eventType =
      form.eventType.trim();

    const message =
      form.message.trim();

    const currentDate =
      getHotelDateKey();

    const maximumAllowedDate =
      getMaximumEventDate(currentDate);

    // CONTACT VALIDATION

    if (
      !contactName ||
      contactName.length > 100
    ) {
      setError(
        "Enter a valid contact name."
      );

      return;
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      email.length > 150
    ) {
      setError(
        "Enter a valid email address."
      );

      return;
    }

    if (
      !/^\+?[0-9\s()-]{7,25}$/.test(phone) ||
      phone.length > 25
    ) {
      setError(
        "Enter a valid contact number."
      );

      return;
    }

    // EVENT VALIDATION

    if (!selectedSpace) {
      setError(
        "Select an active event space."
      );

      return;
    }

    if (
      !eventType ||
      eventType.length > 100
    ) {
      setError(
        "Enter a valid event type."
      );

      return;
    }

    if (
      !Number.isSafeInteger(guestCount) ||
      guestCount < 1
    ) {
      setError(
        "Expected guests must be a positive whole number."
      );

      return;
    }

    if (exceedsCapacity) {
      setError(
        `This event space accommodates a maximum of ${selectedSpace.capacity} guests.`
      );

      return;
    }

    // EVENT DATE VALIDATION

    if (
      !isCalendarDate(form.preferredDate) ||
      form.preferredDate < currentDate ||
      form.preferredDate > maximumAllowedDate
    ) {
      setError(
        "The preferred date must be within the next two years."
      );

      return;
    }

    if (form.alternateDate) {

      if (
        !isCalendarDate(form.alternateDate) ||
        form.alternateDate < currentDate ||
        form.alternateDate > maximumAllowedDate
      ) {
        setError(
          "Enter a valid alternate date within the next two years."
        );

        return;
      }

      if (
        form.alternateDate ===
        form.preferredDate
      ) {
        setError(
          "The alternate date must differ from the preferred date."
        );

        return;
      }

    }

    if (message.length > 2000) {
      setError(
        "Event requirements must not exceed 2000 characters."
      );

      return;
    }

    // REQUEST PAYLOAD

    const body = {
      contactName,

      email,

      phone,

      eventSpace: form.eventSpace,

      eventType,

      preferredDate:
        form.preferredDate,

      expectedGuests:
        guestCount,

      message,

      ...(form.alternateDate
        ? {
            alternateDate:
              form.alternateDate,
          }
        : {}),
    };

    setBusy(true);

    try {

      const response = await adminApi.post(
        "/events/inquiries",
        body
      );

      onCreated(response.data);

    } catch (failure) {

      setError(
        failure.message ||
          "Unable to create event enquiry."
      );

    } finally {

      setBusy(false);

    }
  }

  // -------------------------------------------------------
  // ENQUIRY CREATION INTERFACE
  // -------------------------------------------------------

  return (
    <AdminModal
      open

      size="wide"

      className="ha-event-inquiry-create-modal"

      title="New event enquiry"

      description="Record event requirements and guest contact information."

      busy={busy}

      onClose={requestClose}

      footer={
        <>
          <span className="ha-modal-footer-note">
            Enquiries do not reserve event spaces.
          </span>

          <button
            type="button"

            className="ha-button ha-button--secondary"

            disabled={busy}

            onClick={requestClose}
          >
            Cancel
          </button>

          <AdminSubmit
            form={formId}

            busy={busy}

            disabled={
              confirmClose ||
              !activeSpaces.length ||
              exceedsCapacity
            }
          >
            Create enquiry
          </AdminSubmit>
        </>
      }
    >

      {/* UNSAVED CHANGES */}

      {confirmClose && (
        <div className="ha-guest-discard-confirm">

          <div>
            <strong>
              Discard this enquiry?
            </strong>

            <p>
              Your unsaved enquiry information
              will be lost.
            </p>
          </div>

          <div className="ha-operation-actions">

            <button
              type="button"

              className="ha-button ha-button--secondary"

              onClick={() =>
                setConfirmClose(false)
              }
            >
              Continue editing
            </button>

            <button
              type="button"

              className="ha-button ha-button--danger"

              onClick={onClose}
            >
              Discard enquiry
            </button>

          </div>

        </div>
      )}

      <div hidden={confirmClose}>

        <form
          id={formId}

          className="ha-dialog-form"

          onSubmit={submit}
        >

          <AdminNotice
            type="error"

            message={error}
          />

          {!activeSpaces.length && (
            <AdminNotice
              type="warning"

              message="No active event spaces are available. Activate an event space before creating an enquiry."
            />
          )}

          {/* ===========================================
              MAIN TWO-COLUMN FORM
              =========================================== */}

          <div className="ha-dialog-columns">

            {/* CONTACT INFORMATION */}

            <section className="ha-dialog-section">

              <div className="ha-dialog-section-heading">

                <UserRound
                  size={19}

                  strokeWidth={1.7}
                />

                <h3>
                  Contact information
                </h3>

              </div>

              <div className="ha-form-grid">

                <AdminField
                  label="Contact full name"

                  full
                >
                  <input
                    {...field("contactName")}

                    required

                    maxLength={100}

                    autoComplete="name"

                    placeholder="Full name"
                  />
                </AdminField>

                <AdminField
                  label="Email address"

                  full
                >
                  <input
                    {...field("email")}

                    type="email"

                    required

                    maxLength={150}

                    autoComplete="email"

                    placeholder="Email address"
                  />
                </AdminField>

                <AdminField
                  label="Phone number"

                  full
                >
                  <input
                    {...field("phone")}

                    type="tel"

                    required

                    maxLength={25}

                    autoComplete="tel"

                    placeholder="+94"
                  />
                </AdminField>

                <AdminField
                  label="Event requirements (optional)"

                  full
                >
                  <textarea
                    {...field("message")}

                    rows={4}

                    maxLength={2000}

                    placeholder="Guest expectations, catering, decorations, seating arrangements and other requirements."
                  />
                </AdminField>

              </div>

              <div className="ha-character-count">
                {form.message.length}
                {" / 2000"}
              </div>

            </section>

            {/* EVENT INFORMATION */}

            <section className="ha-dialog-section">

              <div className="ha-dialog-section-heading">

                <CalendarDays
                  size={19}

                  strokeWidth={1.7}
                />

                <h3>
                  Event information
                </h3>

              </div>

              <div className="ha-form-grid">

                <AdminField
                  label="Event space"

                  full
                >
                  <select
                    {...field("eventSpace")}

                    required
                  >
                    <option value="">
                      Select event space
                    </option>

                    {activeSpaces.map(
                      (space) => (

                        <option
                          key={space._id}

                          value={space._id}
                        >
                          {space.name}

                          {" · Up to "}

                          {space.capacity}

                          {" guests"}
                        </option>

                      )
                    )}
                  </select>
                </AdminField>

                <AdminField
                  label="Event type"

                  full
                >
                  <input
                    {...field("eventType")}

                    list={eventTypesId}

                    required

                    maxLength={100}

                    placeholder="Select or enter event type"
                  />

                  <datalist id={eventTypesId}>

                    {EVENT_TYPES.map(
                      (type) => (

                        <option
                          key={type}

                          value={type}
                        />

                      )
                    )}

                  </datalist>
                </AdminField>

                <AdminField
                  label="Preferred date"
                >
                  <input
                    {...field("preferredDate")}

                    type="date"

                    min={today}

                    max={maximumDate}

                    required
                  />
                </AdminField>

                <AdminField
                  label="Alternate date (optional)"
                >
                  <input
                    {...field("alternateDate")}

                    type="date"

                    min={today}

                    max={maximumDate}
                  />
                </AdminField>

                <AdminField
                  label="Expected guests"

                  full
                >
                  <input
                    {...field("expectedGuests")}

                    type="number"

                    min={1}

                    max={selectedSpace?.capacity}

                    step={1}

                    required

                    placeholder="Number of guests"
                  />
                </AdminField>

              </div>

              {/* EVENT SPACE CAPACITY */}

              {selectedSpace && (
                <div className="ha-event-space-preview">

                  <div className="ha-event-space-preview-item">

                    <Users
                      size={19}

                      strokeWidth={1.7}
                    />

                    <div>
                      <span>
                        Maximum capacity
                      </span>

                      <strong>
                        {formatNumber(
                          selectedSpace.capacity
                        )}

                        {" guests"}
                      </strong>
                    </div>

                  </div>

                  {selectedSpace.location && (
                    <div className="ha-event-space-preview-item">

                      <MapPin
                        size={19}

                        strokeWidth={1.7}
                      />

                      <div>
                        <span>
                          Venue location
                        </span>

                        <strong>
                          {selectedSpace.location}
                        </strong>
                      </div>

                    </div>
                  )}

                </div>
              )}

              {exceedsCapacity && (
                <AdminNotice
                  type="error"

                  message={
                    `The expected guest count exceeds this venue's capacity of ${selectedSpace.capacity}.`
                  }
                />
              )}

              <div className="ha-event-enquiry-note">

                <Info size={17} />

                <p>
                  Preferred dates are indicative.
                  Venue allocation takes place only
                  during the event booking process.
                </p>

              </div>

            </section>

          </div>

          {/* ===========================================
              ENQUIRY SUMMARY
              =========================================== */}

          <div className="ha-dialog-summary">

            <div className="ha-dialog-summary-item">

              <span>
                Expected guests
              </span>

              <strong>
                {guestCount > 0
                  ? formatNumber(guestCount)
                  : "—"}
              </strong>

            </div>

            <div className="ha-dialog-summary-item">

              <span>
                Event space capacity
              </span>

              <strong>
                {selectedSpace
                  ? formatNumber(
                      selectedSpace.capacity
                    )
                  : "—"}
              </strong>

            </div>

            <div className="ha-dialog-summary-item">

              <span>
                Initial status
              </span>

              <strong>
                New
              </strong>

            </div>

          </div>

        </form>

      </div>

    </AdminModal>
  );
}