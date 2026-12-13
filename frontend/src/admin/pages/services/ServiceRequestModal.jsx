import { useId, useState } from "react";

import {
  UserRound,
  ConciergeBell,
  Settings2,
  History,
  CalendarDays,
  NotebookPen,
  CheckCircle2,
  Play,
  XCircle,
  Link2,
} from "lucide-react";

import { adminApi } from "../../api/adminApi.js";

import {
  useAdminQuery,
} from "../../hooks/useAdminQuery.js";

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
  getRecordId,
} from "../../utils/adminFormatters.js";

import {
  SERVICE_PRIORITIES,
  SERVICE_TRANSITIONS,
  SERVICE_ACTIONS,
  CLOSED_SERVICE_STATUSES,
} from "./serviceConstants.js";

const TABS = [
  {
    value: "overview",
    label: "Overview",
    icon: ConciergeBell,
  },

  {
    value: "operations",
    label: "Operations",
    icon: Settings2,
  },

  {
    value: "history",
    label: "History & Notes",
    icon: History,
  },
];

const ACTION_ICONS = {
  Accepted: CheckCircle2,
  "In Progress": Play,
  Completed: CheckCircle2,
  Cancelled: XCircle,
  Rejected: XCircle,
};

// ---------------------------------------------------------
// SHARED DIALOG SECTION
// ---------------------------------------------------------

function Section({
  title,
  icon: Icon,
  children,
}) {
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
// LINK ACCOMMODATION RESERVATION
// ---------------------------------------------------------

function BookingLink({
  request,
  busy,
  onSave,
}) {
  const [bookingId, setBookingId] =
    useState(
      getRecordId(request.booking) || ""
    );

  const currentId =
    getRecordId(request.booking) || "";

  const bookings = useAdminQuery(
    "/bookings",
    {
      search: request.email,
      page: 1,
      limit: 100,
    }
  );

  const matchingBookings =
    (bookings.data || []).filter(
      (booking) =>
        booking.email?.trim().toLowerCase() ===
        request.email?.trim().toLowerCase()
    );

  const existingOptionMissing =
    Boolean(request.booking) &&
    !matchingBookings.some(
      (booking) =>
        booking._id === currentId
    );

  return (
    <div className="ha-service-booking-link">
      <div className="ha-service-link-heading">
        <Link2 size={17} />

        <strong>
          Accommodation reservation
        </strong>
      </div>

      {bookings.loading ? (
        <p className="ha-muted ha-small-text">
          Retrieving matching reservations…
        </p>

      ) : bookings.error ? (
        <AdminNotice
          type="error"
          message={bookings.error}
        />

      ) : (
        <>
          <AdminField
            label="Linked reservation"
            full
          >
            <select
              value={bookingId}
              disabled={busy}

              onChange={(event) =>
                setBookingId(
                  event.target.value
                )
              }
            >
              <option value="">
                No linked reservation
              </option>

              {existingOptionMissing && (
                <option value={currentId}>
                  {request.booking.bookingReference ||
                    "Current reservation"}
                </option>
              )}

              {matchingBookings.map(
                (booking) => (
                  <option
                    key={booking._id}
                    value={booking._id}
                  >
                    {booking.bookingReference}
                    {" · "}
                    {booking.status}
                    {" · "}
                    {formatDate(booking.checkIn)}
                  </option>
                )
              )}
            </select>
          </AdminField>

          <p className="ha-muted ha-small-text">
            Only reservations matching the request's
            email address are offered here.
          </p>

          <div className="ha-operation-actions">
            <button
              type="button"
              className="ha-button ha-button--secondary"
              disabled={
                busy ||
                bookingId === currentId
              }

              onClick={() =>
                onSave(
                  {
                    booking:
                      bookingId || null,
                  },
                  bookingId
                    ? "Reservation linked successfully."
                    : "Reservation link removed."
                )
              }
            >
              Save reservation link
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// ---------------------------------------------------------
// REQUEST CONTENT
// ---------------------------------------------------------

function RequestContent({
  request,
  activeTab,
  onTabChange,
  busy,
  onBusyChange,
  onUpdated,
}) {
  const assignmentFormId = useId();
  const notesFormId = useId();

  const [assignedTo, setAssignedTo] =
    useState(request.assignedTo || "");

  const [priority, setPriority] =
    useState(request.priority || "Normal");

  const [notes, setNotes] =
    useState(request.adminNotes || "");

  const [operation, setOperation] =
    useState("");

  const [operationNote, setOperationNote] =
    useState("");

  const [error, setError] =
    useState("");

  const closed =
    CLOSED_SERVICE_STATUSES.includes(
      request.status
    );

  const allowedActions =
    SERVICE_TRANSITIONS[request.status] || [];

  const selectedAction =
    SERVICE_ACTIONS[operation];

  const assignmentDirty =
    assignedTo.trim() !==
      (request.assignedTo || "") ||
    priority !== request.priority;

  const notesDirty =
    notes.trim() !==
      (request.adminNotes || "");

  // -------------------------------------------------------
  // REQUEST UPDATE
  // -------------------------------------------------------

  async function updateRequest(body, message) {
    if (busy) return;

    setError("");
    onBusyChange(true);

    try {
      await adminApi.patch(
        `/services/requests/${request._id}`,
        body
      );

      onUpdated(message);

    } catch (failure) {
      setError(
        failure.message ||
          "Unable to update service request."
      );

    } finally {
      onBusyChange(false);
    }
  }

  async function saveAssignment(event) {
    event.preventDefault();

    await updateRequest(
      {
        assignedTo: assignedTo.trim(),
        priority,
      },
      "Staff assignment and priority updated."
    );
  }

  async function saveNotes(event) {
    event.preventDefault();

    await updateRequest(
      {
        adminNotes: notes.trim(),
      },
      "Administrative notes updated."
    );
  }

  // -------------------------------------------------------
  // SERVICE LIFECYCLE OPERATIONS
  // -------------------------------------------------------

  async function confirmOperation() {
    if (
      !allowedActions.includes(operation)
    ) {
      return;
    }

    const requiresReason =
      operation === "Cancelled" ||
      operation === "Rejected";

    if (
      requiresReason &&
      !operationNote.trim()
    ) {
      setError(
        "Enter a reason for closing this request."
      );

      return;
    }

    const existingNotes =
      request.adminNotes || "";

    const additionalNotes =
      operationNote.trim()
        ? `${operation}: ${operationNote.trim()}`
        : "";

    const combinedNotes = [
      existingNotes,
      additionalNotes,
    ].filter(Boolean).join("\n\n");

    if (combinedNotes.length > 1000) {
      setError(
        "The combined notes exceed 1000 characters. Shorten the reason or existing notes."
      );

      return;
    }

    await updateRequest(
      {
        status: operation,

        ...(additionalNotes
          ? { adminNotes: combinedNotes }
          : {}),
      },
      `Service request updated: ${operation}.`
    );
  }

  return (
    <div className="ha-dialog-form">
      <AdminNotice
        type="error"
        message={error}
      />

      {/* REQUEST SUMMARY */}

      <div className="ha-dialog-summary">
        <div className="ha-dialog-summary-item">
          <span>Request status</span>

          <AdminStatusBadge
            status={request.status}
          />
        </div>

        <div className="ha-dialog-summary-item">
          <span>Priority</span>

          <AdminStatusBadge
            status={request.priority}
          />
        </div>

        <div className="ha-dialog-summary-item">
          <span>Service type</span>

          <strong>{request.serviceType}</strong>
        </div>
      </div>

      {/* INTERNAL NAVIGATION */}

      <div
        className="ha-dialog-tabs"
        role="group"
        aria-label="Service request views"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;

          return (
            <button
              key={tab.value}
              type="button"
              disabled={busy}
              aria-pressed={
                activeTab === tab.value
              }

              className={[
                "ha-dialog-tab",

                activeTab === tab.value
                  ? "ha-dialog-tab--active"
                  : "",
              ].join(" ")}

              onClick={() => {
                onTabChange(tab.value);
                setOperation("");
                setOperationNote("");
                setError("");
              }}
            >
              <Icon size={17} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ===============================================
          OVERVIEW
          =============================================== */}

      {activeTab === "overview" && (
        <div className="ha-dialog-columns">
          <Section
            title="Guest information"
            icon={UserRound}
          >
            <AdminDetails
              items={[
                {
                  label: "Guest name",
                  value: request.guestName,
                  full: true,
                },

                {
                  label: "Email address",
                  value: request.email,
                  full: true,
                },

                {
                  label: "Contact number",
                  value: request.phone,
                  full: true,
                },

                {
                  label: "Assigned staff",
                  value:
                    request.assignedTo ||
                    "Unassigned",
                  full: true,
                },
              ]}
            />
          </Section>

          <Section
            title="Service information"
            icon={ConciergeBell}
          >
            <AdminDetails
              items={[
                {
                  label: "Service type",
                  value: request.serviceType,
                },

                {
                  label: "Facility",
                  value:
                    request.facility?.name ||
                    "Not applicable",
                },

                {
                  label: "Preferred date",
                  value: formatDate(
                    request.preferredDate
                  ),
                },

                {
                  label: "Preferred time",
                  value:
                    request.preferredTime ||
                    "Not specified",
                },

                {
                  label: "Linked reservation",
                  value:
                    request.booking
                      ?.bookingReference ||
                    "Not linked",
                  full: true,
                },
              ]}
            />

            <div className="ha-dining-request-note">
              <span>Guest requirements</span>

              <p>{request.description}</p>
            </div>
          </Section>
        </div>
      )}

      {/* ===============================================
          OPERATIONS
          =============================================== */}

      {activeTab === "operations" && (
        <div className="ha-dialog-columns">

          {/* STAFF ASSIGNMENT */}

          <Section
            title="Staff assignment"
            icon={UserRound}
          >
            {closed ? (
              <AdminDetails
                items={[
                  {
                    label: "Assigned staff",
                    value:
                      request.assignedTo ||
                      "Unassigned",
                    full: true,
                  },

                  {
                    label: "Recorded priority",
                    value: request.priority,
                    full: true,
                  },
                ]}
              />
            ) : (
              <form
                id={assignmentFormId}
                className="ha-dialog-form"
                onSubmit={saveAssignment}
              >
                <AdminField
                  label="Assigned staff"
                  full
                >
                  <input
                    value={assignedTo}
                    disabled={busy}
                    maxLength={100}
                    placeholder="Staff member name"

                    onChange={(event) =>
                      setAssignedTo(
                        event.target.value
                      )
                    }
                  />
                </AdminField>

                <AdminField
                  label="Request priority"
                  full
                >
                  <select
                    value={priority}
                    disabled={busy}

                    onChange={(event) =>
                      setPriority(
                        event.target.value
                      )
                    }
                  >
                    {SERVICE_PRIORITIES.map(
                      (item) => (
                        <option
                          key={item}
                          value={item}
                        >
                          {item}
                        </option>
                      )
                    )}
                  </select>
                </AdminField>

                <div className="ha-operation-actions">
                  <AdminSubmit
                    busy={busy}
                    disabled={!assignmentDirty}
                  >
                    Save assignment
                  </AdminSubmit>
                </div>
              </form>
            )}

            <BookingLink
              request={request}
              busy={busy}
              onSave={updateRequest}
            />
          </Section>

          {/* FULFILLMENT ACTIONS */}

          <Section
            title="Service operations"
            icon={Settings2}
          >
            {!operation &&
              allowedActions.length > 0 && (
                <div className="ha-reservation-action-list">
                  {allowedActions.map(
                    (status) => {
                      const action =
                        SERVICE_ACTIONS[status];

                      const Icon =
                        ACTION_ICONS[status];

                      return (
                        <button
                          key={status}
                          type="button"
                          className="ha-reservation-action"
                          disabled={busy}

                          onClick={() => {
                            setOperation(status);
                            setOperationNote("");
                            setError("");
                          }}
                        >
                          <span className="ha-reservation-action-icon">
                            <Icon size={20} />
                          </span>

                          <span className="ha-reservation-action-content">
                            <strong>
                              {action.label}
                            </strong>

                            <small>
                              {action.description}
                            </small>
                          </span>
                        </button>
                      );
                    }
                  )}
                </div>
              )}

            {selectedAction && (
              <div className="ha-dialog-column">
                <div>
                  <h3>
                    {selectedAction.label}?
                  </h3>

                  <p className="ha-muted ha-small-text ha-service-section-note">
                    {selectedAction.description}
                  </p>
                </div>

                {[
                  "Completed",
                  "Cancelled",
                  "Rejected",
                ].includes(operation) && (
                  <AdminNotice
                    type="warning"
                    message="This action closes the service request. It cannot be reopened through the current workflow."
                  />
                )}

                <AdminField
                  label={
                    operation === "Cancelled" ||
                    operation === "Rejected"
                      ? "Reason for closure"
                      : "Operation notes (optional)"
                  }
                  full
                >
                  <textarea
                    value={operationNote}
                    disabled={busy}
                    rows={3}
                    maxLength={500}

                    onChange={(event) =>
                      setOperationNote(
                        event.target.value
                      )
                    }
                  />
                </AdminField>

                <div className="ha-operation-actions">
                  <button
                    type="button"
                    className="ha-button ha-button--secondary"
                    disabled={busy}

                    onClick={() => {
                      setOperation("");
                      setError("");
                    }}
                  >
                    Go back
                  </button>

                  <button
                    type="button"

                    className={
                      operation === "Cancelled" ||
                      operation === "Rejected"
                        ? "ha-button ha-button--danger"
                        : "ha-button"
                    }

                    disabled={
                      busy ||
                      assignmentDirty ||
                      notesDirty
                    }

                    onClick={confirmOperation}
                  >
                    {busy
                      ? "Updating…"
                      : "Confirm update"}
                  </button>
                </div>

                {(assignmentDirty || notesDirty) && (
                  <AdminNotice
                    type="warning"
                    message="Save your pending assignment or notes changes before updating the request status."
                  />
                )}
              </div>
            )}

            {!allowedActions.length && (
              <div className="ha-service-closed-state">
                <CheckCircle2
                  size={32}
                  strokeWidth={1.4}
                />

                <strong>
                  Request closed
                </strong>

                <p>
                  This service request has reached
                  its final status.
                </p>
              </div>
            )}
          </Section>
        </div>
      )}

      {/* ===============================================
          HISTORY AND NOTES
          =============================================== */}

      {activeTab === "history" && (
        <div className="ha-dialog-columns">
          <Section
            title="Request history"
            icon={CalendarDays}
          >
            <AdminDetails
              items={[
                {
                  label: "Submitted",
                  value: formatDateTime(
                    request.createdAt
                  ),
                },

                {
                  label: "Accepted",
                  value: formatDateTime(
                    request.acceptedAt
                  ),
                },

                {
                  label: "Completed",
                  value: formatDateTime(
                    request.completedAt
                  ),
                },

                {
                  label: "Closed",
                  value: formatDateTime(
                    request.closedAt
                  ),
                },

                {
                  label: "Last updated",
                  value: formatDateTime(
                    request.updatedAt
                  ),
                  full: true,
                },
              ]}
            />
          </Section>

          <Section
            title="Administrative notes"
            icon={NotebookPen}
          >
            <form
              id={notesFormId}
              className="ha-dialog-form"
              onSubmit={saveNotes}
            >
              <AdminField
                label="Internal notes"
                full
              >
                <textarea
                  value={notes}
                  disabled={busy}
                  rows={6}
                  maxLength={1000}
                  placeholder="Service arrangements and relevant operational information"

                  onChange={(event) =>
                    setNotes(event.target.value)
                  }
                />
              </AdminField>

              <div className="ha-character-count">
                {notes.length} / 1000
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
    </div>
  );
}

// ---------------------------------------------------------
// MAIN SERVICE REQUEST MODAL
// ---------------------------------------------------------

export default function ServiceRequestModal({
  requestId,
  onClose,
  onSaved,
}) {
  const [activeTab, setActiveTab] =
    useState("overview");

  const [busy, setBusy] =
    useState(false);

  const [notice, setNotice] =
    useState("");

  const [revision, setRevision] =
    useState(0);

  const detail = useAdminQuery(
    `/services/requests/${requestId}`
  );

  function updated(message) {
    setNotice(message);

    setRevision(
      (previous) => previous + 1
    );

    detail.refresh();

    onSaved?.(message);
  }

  return (
    <AdminModal
      open
      size="wide"
      className="ha-service-request-modal"
      title="Service request"

      description={
        detail.data?.guestName
          ? `${detail.data.guestName} · ${detail.data.serviceType}`
          : "Guest service management."
      }

      busy={busy}
      onClose={onClose}

      footer={
        <>
          <span className="ha-modal-footer-note">
            Half Light · Guest services
          </span>

          <button
            type="button"
            className="ha-button ha-button--secondary"
            disabled={busy}
            onClick={onClose}
          >
            Close request
          </button>
        </>
      }
    >
      <AdminNotice message={notice} />

      {detail.loading ? (
        <AdminLoading
          text="Loading service request…"
        />

      ) : detail.error ? (
        <AdminError
          message={detail.error}
          onRetry={detail.refresh}
        />

      ) : detail.data ? (
        <RequestContent
          key={`${requestId}-${revision}`}
          request={detail.data}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          busy={busy}
          onBusyChange={setBusy}
          onUpdated={updated}
        />
      ) : null}
    </AdminModal>
  );
}