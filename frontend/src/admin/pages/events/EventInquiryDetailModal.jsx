import { useId, useState } from "react";

import {
  UserRound,
  CalendarDays,
  Settings2,
  History,
  NotebookPen,
  FileText,
  PhoneCall,
  MessagesSquare,
  CheckCircle2,
  XCircle,
  ArrowUpRight,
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
  formatNumber,
} from "../../utils/adminFormatters.js";

import {
  INQUIRY_TRANSITIONS,
  INQUIRY_ACTIONS,
  CLOSED_INQUIRY_STATUSES,
} from "./eventConstants.js";

// ---------------------------------------------------------
// DIALOG CONFIGURATION
// ---------------------------------------------------------

const TABS = [
  {
    value: "overview",
    label: "Overview",
    icon: CalendarDays,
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
  Contacted: PhoneCall,
  "In Discussion": MessagesSquare,
  Closed: CheckCircle2,
  Cancelled: XCircle,
};

// ---------------------------------------------------------
// SHARED SECTION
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
// ENQUIRY MANAGEMENT CONTENT
// ---------------------------------------------------------

function InquiryContent({
  inquiry,
  busy,
  onBusyChange,
  onUpdated,
  onClose,
  onViewQuotations,
}) {
  const formId = useId();

  const [activeTab, setActiveTab] =
    useState("overview");

  const [record, setRecord] =
    useState(inquiry);

  const [assignedTo, setAssignedTo] =
    useState(inquiry.assignedTo || "");

  const [notes, setNotes] =
    useState(inquiry.adminNotes || "");

  const [operation, setOperation] =
    useState("");

  const [operationReason, setOperationReason] =
    useState("");

  const [error, setError] =
    useState("");

  const [notice, setNotice] =
    useState("");

  const [pendingNavigation, setPendingNavigation] =
    useState("");

  // -------------------------------------------------------
  // DERIVED STATE
  // -------------------------------------------------------

  const closed =
    CLOSED_INQUIRY_STATUSES.includes(
      record.status
    );

  const allowedActions =
    INQUIRY_TRANSITIONS[record.status] || [];

  const selectedAction =
    INQUIRY_ACTIONS[operation];

  const assignmentDirty =
    assignedTo.trim() !==
    (record.assignedTo || "");

  const notesDirty =
    notes.trim() !==
    (record.adminNotes || "");

  const dirty =
    assignmentDirty ||
    notesDirty ||
    Boolean(operationReason.trim());

  // -------------------------------------------------------
  // ENQUIRY MUTATIONS
  // -------------------------------------------------------

  async function updateInquiry(body, message) {
    if (busy) return false;

    setError("");
    setNotice("");

    onBusyChange(true);

    try {
      const response = await adminApi.put(
        `/events/inquiries/${record._id}`,
        body
      );

      const updated = response.data;

      setRecord(updated);

      if (Object.hasOwn(body, "assignedTo")) {
        setAssignedTo(updated.assignedTo || "");
      }

      if (Object.hasOwn(body, "adminNotes")) {
        setNotes(updated.adminNotes || "");
      }

      setNotice(message);

      onUpdated?.(message);

      return true;

    } catch (failure) {
      setError(
        failure.message ||
          "Unable to update event enquiry."
      );

      return false;

    } finally {
      onBusyChange(false);
    }
  }

  async function saveAssignment(event) {
    event.preventDefault();

    await updateInquiry(
      {
        assignedTo: assignedTo.trim(),
      },
      "Staff assignment updated successfully."
    );
  }

  async function saveNotes(event) {
    event.preventDefault();

    await updateInquiry(
      {
        adminNotes: notes.trim(),
      },
      "Administrative notes saved successfully."
    );
  }

  // -------------------------------------------------------
  // ENQUIRY STATUS OPERATIONS
  // -------------------------------------------------------

  async function confirmOperation() {
    if (
      busy ||
      !allowedActions.includes(operation)
    ) {
      return;
    }

    if (assignmentDirty || notesDirty) {
      setError(
        "Save pending assignment and notes changes before updating the enquiry status."
      );

      return;
    }

    const requiresReason =
      operation === "Closed" ||
      operation === "Cancelled";

    if (
      requiresReason &&
      !operationReason.trim()
    ) {
      setError(
        "Enter a reason for closing this enquiry."
      );

      return;
    }

    const additionalNote =
      operationReason.trim()
        ? `${operation}: ${operationReason.trim()}`
        : "";

    const combinedNotes = [
      record.adminNotes || "",
      additionalNote,
    ].filter(Boolean).join("\n\n");

    if (combinedNotes.length > 2000) {
      setError(
        "The combined administrative notes exceed 2000 characters."
      );

      return;
    }

    const success = await updateInquiry(
      {
        status: operation,

        ...(additionalNote
          ? { adminNotes: combinedNotes }
          : {}),
      },

      `Enquiry status updated to ${operation}.`
    );

    if (success) {
      setOperation("");
      setOperationReason("");
    }
  }

  // -------------------------------------------------------
  // NAVIGATION AND UNSAVED CHANGES
  // -------------------------------------------------------

  function navigate(destination) {
    if (busy) return;

    if (dirty) {
      setPendingNavigation(destination);
      return;
    }

    completeNavigation(destination);
  }

  function completeNavigation(destination) {
    if (destination === "close") {
      onClose();
      return;
    }

    if (destination === "quotations") {
      onViewQuotations?.(record._id);
    }
  }

  // -------------------------------------------------------
  // DIALOG INTERFACE
  // -------------------------------------------------------

  return (
    <>
      <AdminNotice
        type="error"
        message={error}
      />

      <AdminNotice message={notice} />

      {/* UNSAVED CHANGES CONFIRMATION */}

      {pendingNavigation && (
        <div className="ha-guest-discard-confirm">
          <div>
            <strong>
              Discard unsaved changes?
            </strong>

            <p>
              Unsaved assignment, notes and
              operation information will be lost.
            </p>
          </div>

          <div className="ha-operation-actions">
            <button
              type="button"
              className="ha-button ha-button--secondary"
              onClick={() =>
                setPendingNavigation("")
              }
            >
              Continue editing
            </button>

            <button
              type="button"
              className="ha-button ha-button--danger"
              onClick={() =>
                completeNavigation(
                  pendingNavigation
                )
              }
            >
              Discard changes
            </button>
          </div>
        </div>
      )}

      <div hidden={Boolean(pendingNavigation)}>
        <div className="ha-dialog-form">

          {/* ENQUIRY SUMMARY */}

          <div className="ha-dialog-summary">
            <div className="ha-dialog-summary-item">
              <span>Enquiry status</span>

              <AdminStatusBadge
                status={record.status}
              />
            </div>

            <div className="ha-dialog-summary-item">
              <span>Expected guests</span>

              <strong>
                {formatNumber(
                  record.expectedGuests
                )}
              </strong>
            </div>

            <div className="ha-dialog-summary-item">
              <span>Preferred date</span>

              <strong>
                {formatDate(
                  record.preferredDate
                )}
              </strong>
            </div>
          </div>

          {/* INTERNAL NAVIGATION */}

          <div
            className="ha-dialog-tabs"
            role="group"
            aria-label="Event enquiry views"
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
                    setActiveTab(tab.value);
                    setError("");
                  }}
                >
                  <Icon size={17} />

                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* ===========================================
              OVERVIEW
              =========================================== */}

          {activeTab === "overview" && (
            <div className="ha-dialog-columns">

              <Section
                title="Contact information"
                icon={UserRound}
              >
                <AdminDetails
                  items={[
                    {
                      label: "Contact name",
                      value: record.contactName,
                      full: true,
                    },
                    {
                      label: "Email address",
                      value: record.email,
                      full: true,
                    },
                    {
                      label: "Contact number",
                      value: record.phone,
                      full: true,
                    },
                    {
                      label: "Assigned staff",
                      value:
                        record.assignedTo ||
                        "Unassigned",
                      full: true,
                    },
                  ]}
                />
              </Section>

              <Section
                title="Event information"
                icon={CalendarDays}
              >
                <AdminDetails
                  items={[
                    {
                      label: "Event type",
                      value: record.eventType,
                    },
                    {
                      label: "Event space",
                      value:
                        record.eventSpace?.name ||
                        "Unavailable",
                    },
                    {
                      label: "Preferred date",
                      value: formatDate(
                        record.preferredDate
                      ),
                    },
                    {
                      label: "Alternate date",
                      value: record.alternateDate
                        ? formatDate(
                            record.alternateDate
                          )
                        : "Not specified",
                    },
                    {
                      label: "Expected guests",
                      value: formatNumber(
                        record.expectedGuests
                      ),
                    },
                    {
                      label: "Venue capacity",
                      value:
                        record.eventSpace?.capacity ??
                        "—",
                    },
                  ]}
                />

                <div className="ha-dining-request-note ha-event-requirements">
                  <span>Event requirements</span>

                  <p>
                    {record.message ||
                      "No additional requirements recorded."}
                  </p>
                </div>

                {record.eventSpace &&
                  record.expectedGuests >
                    record.eventSpace.capacity && (
                    <AdminNotice
                      type="warning"
                      message="Expected guests exceed the current venue capacity. Review arrangements before creating a booking."
                    />
                  )}
              </Section>

            </div>
          )}

          {/* ===========================================
              OPERATIONS
              =========================================== */}

          {activeTab === "operations" && (
            <div className="ha-dialog-columns">

              <div className="ha-dialog-column">

                {/* STAFF ASSIGNMENT */}

                <Section
                  title="Staff assignment"
                  icon={UserRound}
                >
                  <form
                    id={formId}
                    className="ha-dialog-form"
                    onSubmit={saveAssignment}
                  >
                    <AdminField
                      label="Assigned staff member"
                      full
                    >
                      <input
                        value={assignedTo}
                        disabled={busy}
                        maxLength={100}
                        placeholder="Event coordinator"

                        onChange={(event) =>
                          setAssignedTo(
                            event.target.value
                          )
                        }
                      />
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
                </Section>

                {/* QUOTATION CONNECTION */}

                <Section
                  title="Event quotations"
                  icon={FileText}
                >
                  <p className="ha-muted ha-small-text">
                    Review pricing arrangements,
                    quotation revisions and
                    recorded guest acceptance
                    for this enquiry.
                  </p>

                  {closed && (
                    <p className="ha-muted ha-small-text">
                      This enquiry is closed.
                      Existing quotation records
                      remain accessible.
                    </p>
                  )}

                  <button
                    type="button"
                    className="ha-button ha-button--secondary ha-event-quotation-link"
                    disabled={
                      busy ||
                      !onViewQuotations
                    }
                    onClick={() =>
                      navigate("quotations")
                    }
                  >
                    <FileText size={17} />

                    View quotations

                    <ArrowUpRight size={16} />
                  </button>
                </Section>

              </div>

              {/* STATUS OPERATIONS */}

              <Section
                title="Enquiry operations"
                icon={Settings2}
              >
                {!operation &&
                  allowedActions.length > 0 && (
                    <div className="ha-reservation-action-list">

                      {allowedActions.map(
                        (status) => {
                          const action =
                            INQUIRY_ACTIONS[status];

                          const Icon =
                            ACTION_ICONS[status];

                          return (
                            <button
                              key={status}
                              type="button"
                              disabled={busy}
                              className="ha-reservation-action"

                              onClick={() => {
                                setOperation(status);
                                setOperationReason("");
                                setError("");
                                setNotice("");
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

                    {CLOSED_INQUIRY_STATUSES.includes(
                      operation
                    ) && (
                      <AdminNotice
                        type="warning"
                        message="This closes the enquiry. It cannot be reopened through the current workflow. Closing an enquiry does not itself create or cancel an event booking."
                      />
                    )}

                    <AdminField
                      label={
                        CLOSED_INQUIRY_STATUSES.includes(
                          operation
                        )
                          ? "Reason for closure"
                          : "Operation notes (optional)"
                      }
                      full
                    >
                      <textarea
                        value={operationReason}
                        disabled={busy}
                        rows={3}
                        maxLength={500}

                        onChange={(event) =>
                          setOperationReason(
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
                          setOperationReason("");
                          setError("");
                        }}
                      >
                        Go back
                      </button>

                      <button
                        type="button"

                        className={
                          CLOSED_INQUIRY_STATUSES.includes(
                            operation
                          )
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
                        message="Save your pending assignment or notes before changing the enquiry status."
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
                      Enquiry closed
                    </strong>

                    <p>
                      This enquiry has reached
                      its final status.
                    </p>

                  </div>
                )}
              </Section>

            </div>
          )}

          {/* ===========================================
              HISTORY AND NOTES
              =========================================== */}

          {activeTab === "history" && (
            <div className="ha-dialog-columns">

              <Section
                title="Enquiry history"
                icon={History}
              >
                <AdminDetails
                  items={[
                    {
                      label: "Submitted",
                      value: formatDateTime(
                        record.createdAt
                      ),
                    },
                    {
                      label: "First contacted",
                      value: record.contactedAt
                        ? formatDateTime(
                            record.contactedAt
                          )
                        : "Not yet contacted",
                    },
                    {
                      label: "Closed",
                      value: record.closedAt
                        ? formatDateTime(
                            record.closedAt
                          )
                        : "Still open",
                    },
                    {
                      label: "Last updated",
                      value: formatDateTime(
                        record.updatedAt
                      ),
                    },
                  ]}
                />
              </Section>

              <Section
                title="Administrative notes"
                icon={NotebookPen}
              >
                <form
                  className="ha-dialog-form"
                  onSubmit={saveNotes}
                >
                  <AdminField
                    label="Internal event notes"
                    full
                  >
                    <textarea
                      value={notes}
                      disabled={busy}
                      rows={7}
                      maxLength={2000}
                      placeholder="Record discussions, arrangements and follow-up requirements."

                      onChange={(event) =>
                        setNotes(
                          event.target.value
                        )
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
                : "Half Light · Event coordination"}
            </span>

            <button
              type="button"
              className="ha-button ha-button--secondary"
              disabled={busy}
              onClick={() =>
                navigate("close")
              }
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
// MAIN ENQUIRY DETAIL MODAL
// ---------------------------------------------------------

export default function EventInquiryDetailModal({
  inquiryId,
  onClose,
  onSaved,
  onViewQuotations,
}) {
  const [busy, setBusy] =
    useState(false);

  const detail = useAdminQuery(
    `/events/inquiries/${inquiryId}`
  );

  function requestClose() {
    if (busy) return;

    if (!detail.data) {
      onClose();
      return;
    }

    // Protect unsaved changes when closing through
    // the modal header, backdrop or Escape key.

    const confirmed = window.confirm(
      "Close the enquiry dialog? Any unsaved changes will be lost."
    );

    if (confirmed) {
      onClose();
    }
  }

  return (
    <AdminModal
      open
      size="wide"
      className="ha-event-inquiry-detail-modal"
      title="Event enquiry"

      description={
        detail.data
          ? `${detail.data.contactName} · ${detail.data.eventType}`
          : "Event coordination and enquiry management."
      }

      busy={busy}
      onClose={requestClose}
    >
      {detail.loading ? (
        <AdminLoading
          text="Loading event enquiry…"
        />

      ) : detail.error ? (
        <AdminError
          message={detail.error}
          onRetry={detail.refresh}
        />

      ) : detail.data ? (
        <InquiryContent
          key={inquiryId}
          inquiry={detail.data}
          busy={busy}
          onBusyChange={setBusy}
          onUpdated={onSaved}
          onClose={onClose}
          onViewQuotations={onViewQuotations}
        />

      ) : null}
    </AdminModal>
  );
}