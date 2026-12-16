import { useEffect, useState } from "react";

import {
  CalendarDays,
  CalendarCheck,
  UserRound,
  Clock3,
  Settings2,
  History,
  NotebookPen,
  PlayCircle,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  FileText,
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
  AdminSubmit,
  AdminDetails,
} from "../../components/ui/AdminWorkspace.jsx";

import {
  formatDate,
  formatDateTime,
  formatMoney,
  formatNumber,
} from "../../utils/adminFormatters.js";

import {
  EVENT_BOOKING_TRANSITIONS,
  EVENT_BOOKING_ACTIONS,
  EVENT_BOOKING_LIMITS,
  CLOSED_EVENT_BOOKING_STATUSES,
  formatEventScheduleDateTime,
  formatEventDuration,
} from "./eventBookingConstants.js";

// ---------------------------------------------------------
// CONFIGURATION
// ---------------------------------------------------------

const TABS = [
  {
    value: "overview",
    label: "Overview & schedule",
    icon: CalendarDays,
  },
  {
    value: "operations",
    label: "Operations",
    icon: Settings2,
  },
  {
    value: "history",
    label: "History & notes",
    icon: History,
  },
];

const ACTION_ICONS = {
  "In Progress": PlayCircle,
  Completed: CheckCircle2,
  Cancelled: XCircle,
};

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

function getDuration(start, end) {
  const startTime = new Date(start).getTime();
  const endTime = new Date(end).getTime();

  if (
    !start ||
    !end ||
    !Number.isFinite(startTime) ||
    !Number.isFinite(endTime) ||
    endTime < startTime
  ) {
    return "—";
  }

  return formatEventDuration(
    Math.round((endTime - startTime) / 60000)
  );
}

// ---------------------------------------------------------
// OPERATIONAL TIMING RULES
// ---------------------------------------------------------

function getOperationRestriction(record, status, now) {
  const reservedFrom = new Date(
    record.reservedFrom
  ).getTime();

  const reservedUntil = new Date(
    record.reservedUntil
  ).getTime();

  if (
    ["In Progress", "Completed"].includes(status) &&
    (
      !Number.isFinite(reservedFrom) ||
      !Number.isFinite(reservedUntil)
    )
  ) {
    return "The reserved operating period is invalid.";
  }

  if (status === "In Progress") {
    if (now < reservedFrom) {
      return `Operations can begin from ${formatEventScheduleDateTime(
        record.reservedFrom
      )}.`;
    }

    if (now >= reservedUntil) {
      return "The reserved operating period has already ended.";
    }
  }

  if (
    status === "Completed" &&
    now < reservedUntil
  ) {
    return `Completion is available after ${formatEventScheduleDateTime(
      record.reservedUntil
    )}.`;
  }

  return "";
}

// ---------------------------------------------------------
// SCHEDULE TIMELINE
// ---------------------------------------------------------

function ScheduleTimeline({ record }) {
  const stages = [
    {
      label: "Venue setup",
      time: record.reservedFrom,
      detail: `${record.setupMinutes ?? 0} minutes allocated`,
      className: "setup",
    },
    {
      label: "Event begins",
      time: record.startAt,
      detail: getDuration(record.startAt, record.endAt),
      className: "event",
    },
    {
      label: "Event ends",
      time: record.endAt,
      detail: `${record.teardownMinutes ?? 0} minutes for teardown`,
      className: "teardown",
    },
    {
      label: "Scheduled venue release",
      time: record.reservedUntil,
      detail: "End of reserved operating period",
      className: "release",
    },
  ];

  return (
    <div className="ha-event-schedule-timeline">
      {stages.map((stage) => (
        <div
          key={stage.label}
          className={
            `ha-event-schedule-stage ha-event-schedule-stage--${stage.className}`
          }
        >
          <span
            className="ha-event-schedule-marker"
            aria-hidden="true"
          />

          <div className="ha-event-schedule-stage-content">
            <div>
              <strong>{stage.label}</strong>
              <small>{stage.detail}</small>
            </div>

            <span>
              {formatEventScheduleDateTime(stage.time)}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------
// BOOKING OVERVIEW
// ---------------------------------------------------------

function OverviewView({ record, now }) {
  const venueName =
    record.eventSpaceName ||
    record.eventSpace?.name ||
    "Unavailable venue";

  const overdue =
    ["Confirmed", "In Progress"].includes(record.status) &&
    now >= new Date(record.reservedUntil).getTime();

  return (
    <div className="ha-dialog-form">

      {overdue && (
        <AdminNotice
          type="warning"
          message="The scheduled venue period has ended, but this booking remains operationally unresolved. Review its status before further venue allocations."
        />
      )}

      <div className="ha-dialog-columns">

        <div className="ha-dialog-column">

          <Section
            title="Guest & event information"
            icon={UserRound}
          >
            <AdminDetails
              items={[
                {
                  label: "Contact name",
                  value: record.contactName,
                },
                {
                  label: "Phone number",
                  value: record.phone,
                },
                {
                  label: "Email address",
                  value: record.email,
                  full: true,
                },
                {
                  label: "Event type",
                  value: record.eventType,
                },
                {
                  label: "Expected guests",
                  value: formatNumber(
                    record.expectedGuests
                  ),
                },
                {
                  label: "Event space",
                  value: venueName,
                  full: true,
                },
                {
                  label: "Assigned coordinator",
                  value:
                    record.assignedTo || "Unassigned",
                  full: true,
                },
              ]}
            />
          </Section>

          <Section
            title="Commercial agreement"
            icon={FileText}
          >
            <AdminDetails
              items={[
                {
                  label: "Quotation revision",
                  value: record.quotation?.revision
                    ? String(
                        record.quotation.revision
                      ).padStart(2, "0")
                    : "—",
                },
                {
                  label: "Currency",
                  value: record.currency || "LKR",
                },
                {
                  label: "Quotation reference",
                  value: record.quotation?.reference || "—",
                  full: true,
                },
              ]}
            />

            <div className="ha-quotation-review-total">
              <span>Agreed event amount</span>
              <strong>
                {formatMoney(record.agreedAmount)}
              </strong>
            </div>

            <p className="ha-muted ha-small-text">
              The agreed amount originates from the
              accepted quotation. It does not represent
              the amount already paid by the guest.
            </p>
          </Section>

        </div>

        <Section
          title="Reserved operating period"
          icon={Clock3}
        >
          <ScheduleTimeline record={record} />

          <div className="ha-dialog-summary">

            <div className="ha-dialog-summary-item">
              <span>Event duration</span>
              <strong>
                {getDuration(record.startAt, record.endAt)}
              </strong>
            </div>

            <div className="ha-dialog-summary-item">
              <span>Total reserved period</span>
              <strong>
                {getDuration(
                  record.reservedFrom,
                  record.reservedUntil
                )}
              </strong>
            </div>

          </div>

          <p className="ha-muted ha-small-text ha-service-section-note">
            All schedule times are displayed in Sri Lankan
            hotel time, including setup and teardown.
          </p>
        </Section>

      </div>
    </div>
  );
}

// ---------------------------------------------------------
// BOOKING MANAGEMENT CONTENT
// ---------------------------------------------------------

function BookingContent({
  booking,
  busy,
  onBusyChange,
  onSaved,
  onClose,
}) {
  const [record, setRecord] = useState(booking);
  const [tab, setTab] = useState("overview");

  const [assignedTo, setAssignedTo] = useState(
    booking.assignedTo || ""
  );

  const [notes, setNotes] = useState(
    booking.notes || ""
  );

  const [operation, setOperation] = useState("");
  const [reason, setReason] = useState("");
  const [confirmed, setConfirmed] = useState(false);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [confirmClose, setConfirmClose] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  // -------------------------------------------------------
  // DERIVED STATE
  // -------------------------------------------------------

  const closed =
    CLOSED_EVENT_BOOKING_STATUSES.includes(record.status);

  const assignmentDirty =
    assignedTo.trim() !== (record.assignedTo || "");

  const notesDirty =
    notes.trim() !== (record.notes || "");

  const dirty =
    assignmentDirty ||
    notesDirty ||
    Boolean(reason.trim()) ||
    confirmed;

  const allowedActions =
    EVENT_BOOKING_TRANSITIONS[record.status] || [];

  const selectedAction =
    EVENT_BOOKING_ACTIONS[operation];

  const operationRestriction = operation
    ? getOperationRestriction(record, operation, now)
    : "";

  // -------------------------------------------------------
  // BOOKING UPDATE
  // -------------------------------------------------------

  async function updateBooking(body, successMessage) {
    if (busy) return false;

    setError("");
    setNotice("");
    onBusyChange(true);

    try {
      const response = await adminApi.patch(
        `/events/bookings/${record._id}`,
        body
      );

      const updated = response.data;

      // Mutation responses contain raw reference IDs.
      // Retain the populated references from the detail query.

      setRecord((previous) => ({
        ...previous,
        ...updated,
        eventSpace: previous.eventSpace,
        quotation: previous.quotation,
        inquiry: previous.inquiry,
      }));

      if (Object.hasOwn(body, "assignedTo")) {
        setAssignedTo(updated.assignedTo || "");
      }

      if (Object.hasOwn(body, "notes")) {
        setNotes(updated.notes || "");
      }

      setNotice(successMessage);
      onSaved?.(successMessage);

      return true;

    } catch (failure) {
      setError(
        failure.message ||
          "Unable to update event booking."
      );

      return false;

    } finally {
      onBusyChange(false);
    }
  }

  // -------------------------------------------------------
  // STAFF ASSIGNMENT
  // -------------------------------------------------------

  async function saveAssignment(event) {
    event.preventDefault();

    if (busy || closed || !assignmentDirty) return;

    const value = assignedTo.trim();

    if (
      value.length >
      EVENT_BOOKING_LIMITS.assignmentLength
    ) {
      setError("Staff assignment must not exceed 100 characters.");
      return;
    }

    await updateBooking(
      { assignedTo: value },
      "Event coordinator assignment updated."
    );
  }

  // -------------------------------------------------------
  // OPERATIONAL NOTES
  // -------------------------------------------------------

  async function saveNotes(event) {
    event.preventDefault();

    if (busy || !notesDirty) return;

    const value = notes.trim();

    if (
      value.length >
      EVENT_BOOKING_LIMITS.notesLength
    ) {
      setError("Operational notes must not exceed 2000 characters.");
      return;
    }

    await updateBooking(
      { notes: value },
      "Operational notes saved successfully."
    );
  }

  // -------------------------------------------------------
  // STATUS OPERATIONS
  // -------------------------------------------------------

  function selectOperation(status) {
    if (busy) return;

    setOperation(status);
    setReason("");
    setConfirmed(false);
    setError("");
    setNotice("");
  }

  function resetOperation() {
    setOperation("");
    setReason("");
    setConfirmed(false);
    setError("");
  }

  async function confirmOperation() {
    if (
      busy ||
      !allowedActions.includes(operation)
    ) {
      return;
    }

    const restriction = getOperationRestriction(
      record,
      operation,
      now
    );

    if (restriction) {
      setError(restriction);
      return;
    }

    if (assignmentDirty || notesDirty) {
      setError(
        "Save your pending staff assignment and notes before changing the booking status."
      );
      return;
    }

    if (!confirmed) {
      setError(
        "Confirm that you intend to perform this operation."
      );
      return;
    }

    const cancellationReason = reason.trim();

    if (
      operation === "Cancelled" &&
      (
        !cancellationReason ||
        cancellationReason.length > 500
      )
    ) {
      setError(
        "Enter a cancellation reason of up to 500 characters."
      );
      return;
    }

    const body = {
      status: operation,

      ...(operation === "Cancelled"
        ? { cancellationReason }
        : {}),
    };

    const success = await updateBooking(
      body,
      `Event booking status updated to ${operation}.`
    );

    if (success) {
      resetOperation();
    }
  }

  // -------------------------------------------------------
  // UNSAVED CHANGES
  // -------------------------------------------------------

  function requestClose() {
    if (busy) return;

    if (dirty) {
      setConfirmClose(true);
      return;
    }

    onClose();
  }

  // -------------------------------------------------------
  // MAIN MANAGEMENT INTERFACE
  // -------------------------------------------------------

  return (
    <>
      <AdminNotice type="error" message={error} />
      <AdminNotice message={notice} />

      {confirmClose && (
        <div className="ha-guest-discard-confirm">
          <div>
            <strong>Discard unsaved changes?</strong>

            <p>
              Unsaved coordination information and
              pending operations will be lost.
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
              Discard changes
            </button>

          </div>
        </div>
      )}

      <div hidden={confirmClose}>
        <div className="ha-dialog-form">

          {/* BOOKING SUMMARY */}

          <div className="ha-dialog-summary">

            <div className="ha-dialog-summary-item">
              <span>Booking status</span>
              <AdminStatusBadge status={record.status} />
            </div>

            <div className="ha-dialog-summary-item">
              <span>Event date</span>
              <strong>
                {formatDate(record.eventDate)}
              </strong>
            </div>

            <div className="ha-dialog-summary-item">
              <span>Expected guests</span>
              <strong>
                {formatNumber(record.expectedGuests)}
              </strong>
            </div>

          </div>

          {/* INTERNAL NAVIGATION */}

          <div
            className="ha-dialog-tabs"
            role="group"
            aria-label="Event booking management views"
          >
            {TABS.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.value}
                  type="button"
                  disabled={busy}
                  aria-pressed={tab === item.value}

                  className={[
                    "ha-dialog-tab",
                    tab === item.value
                      ? "ha-dialog-tab--active"
                      : "",
                  ].join(" ")}

                  onClick={() => {
                    setTab(item.value);
                    setError("");
                  }}
                >
                  <Icon size={17} />
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* ===========================================
              OVERVIEW
              =========================================== */}

          {tab === "overview" && (
            <OverviewView
              record={record}
              now={now}
            />
          )}

          {/* ===========================================
              OPERATIONS
              =========================================== */}

          {tab === "operations" && (
            <div className="ha-dialog-columns">

              <div className="ha-dialog-column">

                <Section
                  title="Staff coordination"
                  icon={UserRound}
                >
                  <form
                    className="ha-dialog-form"
                    onSubmit={saveAssignment}
                  >
                    <AdminField
                      label="Assigned event coordinator"
                      full
                    >
                      <input
                        value={assignedTo}
                        disabled={busy || closed}
                        maxLength={100}
                        placeholder="Event coordinator name"

                        onChange={(event) =>
                          setAssignedTo(event.target.value)
                        }
                      />
                    </AdminField>

                    {closed && (
                      <p className="ha-muted ha-small-text">
                        Staff assignment is read-only for
                        finalized event bookings.
                      </p>
                    )}

                    {!closed && (
                      <div className="ha-operation-actions">
                        <AdminSubmit
                          busy={busy}
                          disabled={!assignmentDirty}
                        >
                          Save assignment
                        </AdminSubmit>
                      </div>
                    )}

                  </form>
                </Section>

                <Section
                  title="Operational schedule"
                  icon={Clock3}
                >
                  <AdminDetails
                    items={[
                      {
                        label: "Operations can begin",
                        value: formatEventScheduleDateTime(
                          record.reservedFrom
                        ),
                        full: true,
                      },
                      {
                        label: "Scheduled teardown ends",
                        value: formatEventScheduleDateTime(
                          record.reservedUntil
                        ),
                        full: true,
                      },
                      {
                        label: "Actual operations started",
                        value: record.startedAt
                          ? formatDateTime(record.startedAt)
                          : "Not started",
                        full: true,
                      },
                    ]}
                  />

                  <p className="ha-muted ha-small-text ha-service-section-note">
                    Event status operations are subject to
                    the reserved venue period and backend
                    validation.
                  </p>
                </Section>

              </div>

              {/* BOOKING STATUS OPERATIONS */}

              <Section
                title="Event operations"
                icon={Settings2}
              >
                {!operation && allowedActions.length > 0 && (
                  <div className="ha-reservation-action-list">

                    {allowedActions.map((status) => {
                      const action =
                        EVENT_BOOKING_ACTIONS[status];

                      const Icon = ACTION_ICONS[status];

                      const restriction =
                        getOperationRestriction(
                          record,
                          status,
                          now
                        );

                      return (
                        <button
                          key={status}
                          type="button"
                          className="ha-reservation-action"
                          disabled={busy || Boolean(restriction)}

                          onClick={() =>
                            selectOperation(status)
                          }
                        >
                          <span className="ha-reservation-action-icon">
                            <Icon size={20} />
                          </span>

                          <span className="ha-reservation-action-content">
                            <strong>{action.label}</strong>

                            <small>
                              {restriction || action.description}
                            </small>
                          </span>
                        </button>
                      );
                    })}

                  </div>
                )}

                {/* CONFIRM SELECTED OPERATION */}

                {selectedAction && (
                  <div className="ha-dialog-column">

                    <div>
                      <h3>{selectedAction.label}?</h3>

                      <p className="ha-muted ha-small-text ha-service-section-note">
                        {selectedAction.description}
                      </p>
                    </div>

                    {operationRestriction && (
                      <AdminNotice
                        type="warning"
                        message={operationRestriction}
                      />
                    )}

                    {operation === "In Progress" && (
                      <AdminNotice
                        type="warning"
                        message="Confirm that venue setup or event operations have physically commenced."
                      />
                    )}

                    {operation === "Completed" && (
                      <AdminNotice
                        type="warning"
                        message="Confirm that the event has concluded and all teardown activities have been completed."
                      />
                    )}

                    {operation === "Cancelled" && (
                      <>
                        <AdminNotice
                          type="warning"
                          message="Cancelling releases the reserved venue period. This does not automatically refund payments, void invoices or reopen the associated enquiry."
                        />

                        <AdminField
                          label="Cancellation reason"
                          full
                        >
                          <textarea
                            value={reason}
                            disabled={busy}
                            rows={4}
                            maxLength={500}
                            placeholder="Record why the confirmed event is being cancelled."

                            onChange={(event) =>
                              setReason(event.target.value)
                            }
                          />
                        </AdminField>

                        <div className="ha-character-count">
                          {reason.length} / 500
                        </div>
                      </>
                    )}

                    <label className="ha-quotation-confirmation">
                      <input
                        type="checkbox"
                        checked={confirmed}
                        disabled={busy}

                        onChange={(event) =>
                          setConfirmed(event.target.checked)
                        }
                      />

                      <span>
                        {operation === "In Progress"
                          ? "I confirm that event operations have commenced."
                          : operation === "Completed"
                            ? "I confirm that the event and teardown are complete."
                            : "I confirm cancellation of this event booking."}
                      </span>
                    </label>

                    {(assignmentDirty || notesDirty) && (
                      <AdminNotice
                        type="warning"
                        message="Save pending staff assignment or notes changes before performing this operation."
                      />
                    )}

                    <div className="ha-operation-actions">

                      <button
                        type="button"
                        className="ha-button ha-button--secondary"
                        disabled={busy}
                        onClick={resetOperation}
                      >
                        Go back
                      </button>

                      <button
                        type="button"

                        className={
                          operation === "Cancelled"
                            ? "ha-button ha-button--danger"
                            : "ha-button"
                        }

                        disabled={
                          busy ||
                          !confirmed ||
                          Boolean(operationRestriction) ||
                          assignmentDirty ||
                          notesDirty ||
                          (
                            operation === "Cancelled" &&
                            !reason.trim()
                          )
                        }

                        onClick={confirmOperation}
                      >
                        {busy
                          ? "Updating…"
                          : "Confirm operation"}
                      </button>

                    </div>

                  </div>
                )}

                {/* FINALIZED BOOKING */}

                {!allowedActions.length && (
                  <div className="ha-service-closed-state">

                    {record.status === "Cancelled" ? (
                      <XCircle
                        size={32}
                        strokeWidth={1.4}
                      />
                    ) : (
                      <ShieldCheck
                        size={32}
                        strokeWidth={1.4}
                      />
                    )}

                    <strong>
                      {record.status === "Completed"
                        ? "Event completed"
                        : record.status === "Cancelled"
                          ? "Event cancelled"
                          : "No operations available"}
                    </strong>

                    <p>
                      No further status transitions
                      are available for this booking.
                    </p>

                  </div>
                )}

              </Section>

            </div>
          )}

          {/* ===========================================
              HISTORY AND NOTES
              =========================================== */}

          {tab === "history" && (
            <div className="ha-dialog-columns">

              <div className="ha-dialog-column">

                <Section
                  title="Booking history"
                  icon={History}
                >
                  <AdminDetails
                    items={[
                      {
                        label: "Booking created",
                        value: formatDateTime(record.createdAt),
                      },
                      {
                        label: "Operations started",
                        value: record.startedAt
                          ? formatDateTime(record.startedAt)
                          : "Not started",
                      },
                      {
                        label: "Event completed",
                        value: record.completedAt
                          ? formatDateTime(record.completedAt)
                          : "Not completed",
                      },
                      {
                        label: "Cancelled",
                        value: record.cancelledAt
                          ? formatDateTime(record.cancelledAt)
                          : "Not cancelled",
                      },
                      {
                        label: "Last updated",
                        value: formatDateTime(record.updatedAt),
                        full: true,
                      },
                    ]}
                  />
                </Section>

                {record.status === "Cancelled" && (
                  <Section
                    title="Cancellation record"
                    icon={XCircle}
                  >
                    <div className="ha-quotation-terms-text">
                      {record.cancellationReason ||
                        "No cancellation reason available."}
                    </div>
                  </Section>
                )}

              </div>

              <Section
                title="Operational notes"
                icon={NotebookPen}
              >
                <form
                  className="ha-dialog-form"
                  onSubmit={saveNotes}
                >
                  <AdminField
                    label="Internal event coordination notes"
                    full
                  >
                    <textarea
                      value={notes}
                      disabled={busy}
                      rows={7}
                      maxLength={2000}
                      placeholder="Record coordination requirements, operational updates and event observations."

                      onChange={(event) =>
                        setNotes(event.target.value)
                      }
                    />
                  </AdminField>

                  <div className="ha-character-count">
                    {notes.length} / 2000
                  </div>

                  <div className="ha-operation-actions">

                    <AdminSubmit
                      busy={busy}
                      disabled={!notesDirty}
                    >
                      Save notes
                    </AdminSubmit>

                  </div>
                </form>
              </Section>

            </div>
          )}

          {/* INTERNAL FOOTER */}

          <div className="ha-event-dialog-actions">

            <span className="ha-modal-footer-note">
              {dirty
                ? "You have unsaved changes."
                : "Half Light · Event operations"}
            </span>

            <button
              type="button"
              className="ha-button ha-button--secondary"
              disabled={busy}
              onClick={requestClose}
            >
              Close dialog
            </button>

          </div>

        </div>
      </div>
    </>
  );
}

// ---------------------------------------------------------
// MAIN EVENT BOOKING DETAIL MODAL
// ---------------------------------------------------------

export default function EventBookingDetailModal({
  bookingId,
  onClose,
  onSaved,
}) {
  const [busy, setBusy] = useState(false);

  const detail = useAdminQuery(
    `/events/bookings/${bookingId}`
  );

  function requestClose() {
    if (busy) return;

    if (!detail.data) {
      onClose();
      return;
    }

    if (
      window.confirm(
        "Close the event booking? Any unsaved changes will be lost."
      )
    ) {
      onClose();
    }
  }

  return (
    <AdminModal
      open
      size="wide"
      className="ha-event-booking-detail-modal"
      title="Event booking"

      description={
        detail.data
          ? `${detail.data.contactName} · ${detail.data.eventType}`
          : "Confirmed event arrangements and operational management."
      }

      busy={busy}
      onClose={requestClose}
    >
      {detail.loading ? (
        <AdminLoading text="Loading event booking…" />

      ) : detail.error ? (
        <AdminError
          message={detail.error}
          onRetry={detail.refresh}
        />

      ) : detail.data ? (
        <>
          <div className="ha-event-booking-reference">

            <CalendarCheck
              size={18}
              strokeWidth={1.7}
            />

            <span>Booking reference</span>

            <strong>
              {detail.data.reference || "—"}
            </strong>

          </div>

          <BookingContent
            key={bookingId}
            booking={detail.data}
            busy={busy}
            onBusyChange={setBusy}
            onSaved={onSaved}
            onClose={onClose}
          />
        </>

      ) : (
        <AdminNotice
          type="error"
          message="The requested event booking could not be retrieved."
        />
      )}
    </AdminModal>
  );
}