import {
  useEffect,
  useId,
  useState,
} from "react";

import {
  UserRound,
  CalendarDays,
  Utensils,
  Settings2,
  CheckCircle2,
  XCircle,
  Clock3,
  NotebookPen,
} from "lucide-react";

import { adminApi } from "../../api/adminApi.js";
import { useAdminQuery } from "../../hooks/useAdminQuery.js";

import {
  AdminModal,
  AdminLoading,
  AdminError,
  AdminNotice,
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

const TABS = [
  {
    value: "overview",
    label: "Overview",
    icon: Utensils,
  },
  {
    value: "operations",
    label: "Operations",
    icon: Settings2,
  },
  {
    value: "notes",
    label: "History & Notes",
    icon: NotebookPen,
  },
];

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

function ReservationContent({
  reservation,
  venues,
  busy,
  onBusyChange,
  onUpdated,
}) {
  const formId = useId();

  const [activeTab, setActiveTab] =
    useState("overview");

  const [notes, setNotes] =
    useState(reservation.adminNotes || "");

  const [venueId, setVenueId] =
    useState(getRecordId(reservation.venue) || "");

  const [operation, setOperation] =
    useState("");

  const [error, setError] =
    useState("");

  const status = reservation.status;

  const legacyAllocation =
    status === "Confirmed" &&
    (
      !reservation.venue ||
      !reservation.table ||
      !reservation.startAt ||
      !reservation.endAt
    );

  const canConfirm =
    status === "Pending" || legacyAllocation;

  const canCancel =
    status === "Pending" ||
    status === "Confirmed";

const [currentTime, setCurrentTime] =
  useState(() => Date.now());

useEffect(() => {
  const timer = window.setInterval(() => {
    setCurrentTime(Date.now());
  }, 1000);

  return () => {
    window.clearInterval(timer);
  };
}, []);

const hasStarted =
  Boolean(reservation.startAt) &&
  new Date(reservation.startAt).getTime() <= currentTime;

const hasEnded =
  Boolean(reservation.endAt) &&
  new Date(reservation.endAt).getTime() <= currentTime;

  const actions = [
    ...(canConfirm
      ? [{
          status: "Confirmed",
          label: legacyAllocation
            ? "Complete table allocation"
            : "Confirm reservation",
          description:
            "Validate availability and confirm the table allocation.",
          icon: CheckCircle2,
        }]
      : []),

    ...(status === "Confirmed" &&
      !legacyAllocation &&
      hasEnded
      ? [{
          status: "Completed",
          label: "Complete reservation",
          description:
            "Record the dining reservation as fulfilled.",
          icon: CheckCircle2,
        }]
      : []),

    ...(status === "Confirmed" &&
      !legacyAllocation &&
      hasStarted
      ? [{
          status: "No Show",
          label: "Record no-show",
          description:
            "Record that the guest did not attend.",
          icon: Clock3,
        }]
      : []),

    ...(canCancel
      ? [{
          status: "Cancelled",
          label: "Cancel reservation",
          description:
            "Cancel the reservation and release its allocation.",
          icon: XCircle,
        }]
      : []),
  ];

  const selectedAction = actions.find(
    (item) => item.status === operation
  );

  async function updateReservation(body, message) {
    if (busy) return;

    setError("");
    onBusyChange(true);

    try {
      await adminApi.put(
        `/dining/reservations/${reservation._id}`,
        body
      );

      onUpdated(message);
    } catch (failure) {
      setError(
        failure.message ||
          "Unable to update dining reservation."
      );
    } finally {
      onBusyChange(false);
    }
  }

  async function saveNotes(event) {
    event.preventDefault();

    await updateReservation(
      {
        adminNotes: notes.trim(),
      },
      "Administrative notes updated."
    );
  }

  async function confirmOperation() {
    if (!selectedAction) return;

    const body = {
      status: operation,
    };

    if (
      operation === "Confirmed" &&
      !reservation.venue
    ) {
      if (!venueId) {
        setError("Select a dining venue.");
        return;
      }

      body.venue = venueId;
    }

    await updateReservation(
      body,
      `Reservation updated: ${operation}.`
    );
  }

  return (
    <div className="ha-dialog-form">
      <AdminNotice type="error" message={error} />

      {/* RESERVATION SUMMARY */}

      <div className="ha-dialog-summary">
        <div className="ha-dialog-summary-item">
          <span>Reservation status</span>
          <AdminStatusBadge status={status} />
        </div>

        <div className="ha-dialog-summary-item">
          <span>Party size</span>
          <strong>
            {reservation.guests}{" "}
            {reservation.guests === 1
              ? "guest"
              : "guests"}
          </strong>
        </div>

        <div className="ha-dialog-summary-item">
          <span>Reserved table</span>
          <strong>
            {reservation.table?.tableNumber ||
              "Unallocated"}
          </strong>
        </div>
      </div>

      {/* INTERNAL NAVIGATION */}

      <div
        className="ha-dialog-tabs"
        role="group"
        aria-label="Dining reservation views"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;

          return (
            <button
              key={tab.value}
              type="button"
              disabled={busy}
              aria-pressed={activeTab === tab.value}
              className={[
                "ha-dialog-tab",
                activeTab === tab.value
                  ? "ha-dialog-tab--active"
                  : "",
              ].join(" ")}
              onClick={() => {
                setActiveTab(tab.value);
                setOperation("");
                setError("");
              }}
            >
              <Icon size={17} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* OVERVIEW */}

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
                  value: reservation.guestName,
                  full: true,
                },
                {
                  label: "Email address",
                  value: reservation.email,
                  full: true,
                },
                {
                  label: "Phone number",
                  value: reservation.phone,
                },
                {
                  label: "Party size",
                  value: `${reservation.guests} guests`,
                },
              ]}
            />

            <div className="ha-dining-request-note">
              <span>Special requests</span>
              <p>
                {reservation.specialRequests ||
                  "No special requests recorded."}
              </p>
            </div>
          </Section>

          <Section
            title="Dining information"
            icon={Utensils}
          >
            <AdminDetails
              items={[
                {
                  label: "Dining venue",
                  value:
                    reservation.venue?.name ||
                    "Unallocated",
                  full: true,
                },
                {
                  label: "Reservation date",
                  value: formatDate(
                    reservation.reservationDate
                  ),
                },
                {
                  label: "Arrival time",
                  value: reservation.reservationTime,
                },
                {
                  label: "Table",
                  value:
                    reservation.table?.tableNumber ||
                    "Unallocated",
                },
                {
                  label: "Dining duration",
                  value: reservation.durationMinutes
                    ? `${reservation.durationMinutes} minutes`
                    : "—",
                },
                {
                  label: "Reserved until",
                  value: formatDateTime(
                    reservation.endAt
                  ),
                  full: true,
                },
              ]}
            />
          </Section>
        </div>
      )}

      {/* RESERVATION OPERATIONS */}

      {activeTab === "operations" && (
        <div className="ha-dialog-columns">
          <Section
            title="Table allocation"
            icon={Utensils}
          >
            <AdminDetails
              items={[
                {
                  label: "Venue",
                  value:
                    reservation.venue?.name ||
                    "Unallocated",
                  full: true,
                },
                {
                  label: "Table",
                  value:
                    reservation.table?.tableNumber ||
                    "Unallocated",
                },
                {
                  label: "Guests",
                  value: reservation.guests,
                },
                {
                  label: "Reservation date",
                  value: formatDate(
                    reservation.reservationDate
                  ),
                },
                {
                  label: "Arrival time",
                  value: reservation.reservationTime,
                },
              ]}
            />

            {canConfirm && !reservation.venue && (
              <AdminField label="Allocate dining venue">
                <select
                  value={venueId}
                  disabled={busy}
                  onChange={(event) =>
                    setVenueId(event.target.value)
                  }
                >
                  <option value="">
                    Select venue
                  </option>

                  {venues
                    .filter((venue) => venue.isActive)
                    .map((venue) => (
                      <option
                        key={venue._id}
                        value={venue._id}
                      >
                        {venue.name}
                      </option>
                    ))}
                </select>
              </AdminField>
            )}

            <p className="ha-muted ha-small-text">
              Table allocation is validated against
              current reservations, seating capacity
              and venue availability.
            </p>
          </Section>

          <Section
            title="Reservation actions"
            icon={Settings2}
          >
            {!operation && actions.length > 0 && (
              <div className="ha-reservation-action-list">
                {actions.map((action) => {
                  const Icon = action.icon;

                  return (
                    <button
                      key={action.status}
                      type="button"
                      className="ha-reservation-action"
                      disabled={busy}
                      onClick={() => {
                        setOperation(action.status);
                        setError("");
                      }}
                    >
                      <span className="ha-reservation-action-icon">
                        <Icon size={20} />
                      </span>

                      <span className="ha-reservation-action-content">
                        <strong>{action.label}</strong>
                        <small>{action.description}</small>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {selectedAction && (
              <div className="ha-task-operation-confirm">
                <h3>{selectedAction.label}?</h3>

                <p className="ha-muted ha-small-text">
                  {selectedAction.description}
                </p>

                {operation === "Cancelled" && (
                  <AdminNotice
                    type="warning"
                    message="The reservation history will be retained, but the existing allocation will be released."
                  />
                )}

                <div className="ha-operation-actions">
                  <button
                    type="button"
                    className="ha-button ha-button--secondary"
                    disabled={busy}
                    onClick={() => setOperation("")}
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
                    disabled={busy}
                    onClick={confirmOperation}
                  >
                    {busy ? "Updating…" : "Confirm update"}
                  </button>
                </div>
              </div>
            )}

            {!actions.length && (
              <div className="ha-no-operations">
                <Clock3 size={28} />
                <strong>No available operations</strong>
                <p>
                  This reservation has no available
                  status actions at present.
                </p>
              </div>
            )}
          </Section>
        </div>
      )}

      {/* HISTORY AND NOTES */}

      {activeTab === "notes" && (
        <div className="ha-dialog-columns">
          <Section
            title="Reservation history"
            icon={CalendarDays}
          >
            <AdminDetails
              items={[
                {
                  label: "Created",
                  value: formatDateTime(
                    reservation.createdAt
                  ),
                },
                {
                  label: "Last updated",
                  value: formatDateTime(
                    reservation.updatedAt
                  ),
                },
                {
                  label: "Confirmed",
                  value: formatDateTime(
                    reservation.confirmedAt
                  ),
                },
                {
                  label: "Completed",
                  value: formatDateTime(
                    reservation.completedAt
                  ),
                },
                {
                  label: "Cancelled",
                  value: formatDateTime(
                    reservation.cancelledAt
                  ),
                },
                {
                  label: "Hold expiry",
                  value: formatDateTime(
                    reservation.expiresAt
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
              id={formId}
              className="ha-dialog-form"
              onSubmit={saveNotes}
            >
              <AdminField label="Internal notes" full>
                <textarea
                  value={notes}
                  disabled={busy}
                  rows={6}
                  maxLength={500}
                  placeholder="Relevant dining reservation information"
                  onChange={(event) =>
                    setNotes(event.target.value)
                  }
                />
              </AdminField>

              <div className="ha-character-count">
                {notes.length} / 500
              </div>

              <div className="ha-operation-actions">
                <AdminSubmit
                  busy={busy}
                  disabled={
                    notes.trim() ===
                    (reservation.adminNotes || "")
                  }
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

export default function DiningReservationModal({
  reservationId,
  venues,
  onClose,
  onSaved,
}) {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [revision, setRevision] = useState(0);

  const detail = useAdminQuery(
    `/dining/reservations/${reservationId}`
  );

  function updated(message) {
    setNotice(message);
    setRevision((previous) => previous + 1);
    detail.refresh();
    onSaved(message);
  }

  return (
    <AdminModal
      open
      size="wide"
      className="ha-dining-reservation-modal"
      title={
        detail.data?.reservationReference ||
        "Dining reservation"
      }
      description={
        detail.data?.guestName
          ? `${detail.data.guestName} · ${
              detail.data.venue?.name || "Dining"
            }`
          : "Guest information and dining operations."
      }
      busy={busy}
      onClose={onClose}
      footer={
        <>
          <span className="ha-modal-footer-note">
            Half Light · Dining operations
          </span>

          <button
            type="button"
            className="ha-button ha-button--secondary"
            disabled={busy}
            onClick={onClose}
          >
            Close reservation
          </button>
        </>
      }
    >
      <AdminNotice message={notice} />

      {detail.loading ? (
        <AdminLoading text="Loading reservation…" />
      ) : detail.error ? (
        <AdminError
          message={detail.error}
          onRetry={detail.refresh}
        />
      ) : detail.data ? (
        <ReservationContent
          key={`${reservationId}-${revision}`}
          reservation={detail.data}
          venues={venues}
          busy={busy}
          onBusyChange={setBusy}
          onUpdated={updated}
        />
      ) : null}
    </AdminModal>
  );
}