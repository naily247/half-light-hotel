import {
  useState,
} from "react";

import {
  CalendarDays,
  BedDouble,
  UserRound,
  CheckCircle2,
  LogIn,
  LogOut,
  XCircle,
  AlertTriangle,
  LayoutGrid,
  Settings2,
  History,
  NotebookPen,
  ArrowLeft,
} from "lucide-react";

import {
  adminApi,
} from "../../api/adminApi.js";

import {
  useAdminQuery,
} from "../../hooks/useAdminQuery.js";

import {
  AdminModal,
  AdminLoading,
  AdminError,
  AdminNotice,
  AdminStatusBadge,
} from "../../components/ui/AdminUI.jsx";

import {
  AdminDetails,
  AdminField,
  AdminSubmit,
} from "../../components/ui/AdminWorkspace.jsx";

import {
  formatDate,
  formatDateTime,
  formatMoney,
  getHotelDateKey,
  getRecordId,
} from "../../utils/adminFormatters.js";

const ACTIONS = {
  confirm: {
    label: "Confirm reservation",
    icon: CheckCircle2,
    description:
      "Confirm this reservation and allocate its physical room.",
  },

  checkIn: {
    label: "Check in",
    icon: LogIn,
    status: "Checked In",
    description:
      "Record the guest's arrival. The assigned room must be operational, clean and unoccupied.",
  },

  checkOut: {
    label: "Check out",
    icon: LogOut,
    status: "Checked Out",
    description:
      "Record the guest's departure. The room will become dirty and a checkout-cleaning task will be created.",
  },

  cancel: {
    label: "Cancel reservation",
    icon: XCircle,
    status: "Cancelled",
    danger: true,
    description:
      "Cancel this reservation and release its inventory allocation. Any related financial adjustments must be managed separately.",
  },

  noShow: {
    label: "Mark as no show",
    icon: AlertTriangle,
    status: "No Show",
    danger: true,
    description:
      "Mark this reservation as a no show after its booked stay period has ended.",
  },
};

function dateKey(value) {
  if (!value) return "";

  return String(value).slice(0, 10);
}

function availableActions(booking) {
  const today = getHotelDateKey();

  const arrival = dateKey(booking.checkIn);

  const departure = dateKey(booking.checkOut);

  if (booking.status === "Pending") {
    return arrival >= today
      ? ["confirm", "cancel"]
      : ["cancel"];
  }

  if (booking.status === "Confirmed") {
    return [
      ...(arrival <= today && today < departure
        ? ["checkIn"]
        : []),

      ...(today >= departure
        ? ["noShow"]
        : []),

      "cancel",
    ];
  }

  if (booking.status === "Checked In") {
    return ["checkOut"];
  }

  return [];
}

// ---------------------------------------------------------
// ADMINISTRATIVE NOTES
// ---------------------------------------------------------

function BookingNotes({
  booking,
  onSaved,
  onBusyChange,
}) {
  const [notes, setNotes] = useState(
    booking.adminNotes || ""
  );

  const [busy, setBusy] = useState(false);

  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();

    if (busy) return;

    setBusy(true);
    onBusyChange(true);
    setError("");

    try {
      await adminApi.patch(
        `/bookings/${booking._id}/notes`,
        {
          adminNotes: notes.trim(),
        }
      );

      onSaved("Reservation notes updated.");

    } catch (failure) {
      setError(failure.message);

    } finally {
      setBusy(false);
      onBusyChange(false);
    }
  }

  return (
    <form
      className="ha-operation-form"
      onSubmit={submit}
    >
      <AdminNotice
        type="error"
        message={error}
      />

      <AdminField
        label="Internal notes"
        help="Visible to hotel administrators only."
        full
      >
        <textarea
          value={notes}
          maxLength={1000}
          rows={4}
          disabled={busy}
          onChange={(event) =>
            setNotes(event.target.value)
          }
          placeholder="Add internal reservation information"
        />
      </AdminField>

      <div className="ha-operation-actions">
        <AdminSubmit
          busy={busy}
          disabled={
            notes.trim() ===
            (booking.adminNotes || "").trim()
          }
        >
          Save notes
        </AdminSubmit>
      </div>
    </form>
  );
}

// ---------------------------------------------------------
// RESERVATION OPERATION FORM
// ---------------------------------------------------------

function BookingActionForm({
  action,
  booking,
  onCancel,
  onSuccess,
  onBusyChange,
}) {
  const config = ACTIONS[action];

  const [room, setRoom] = useState("");

  const [reason, setReason] = useState("");

  const [busy, setBusy] = useState(false);

  const [error, setError] = useState("");

  const rooms = useAdminQuery(
    "/rooms",
    {
      roomType: getRecordId(booking.roomType),
      status: "Available",
      page: 1,
      limit: 100,
    },
    action === "confirm"
  );

  async function submit(event) {
    event.preventDefault();

    if (busy) return;

    setError("");

    if (action === "cancel" && !reason.trim()) {
      setError("Enter a cancellation reason.");
      return;
    }

    setBusy(true);
    onBusyChange(true);

    try {
      if (action === "confirm") {
        await adminApi.put(
          `/bookings/${booking._id}/confirm`,
          room ? { room } : {}
        );

      } else {
        await adminApi.put(
          `/bookings/${booking._id}/status`,
          {
            status: config.status,

            ...(action === "cancel"
              ? {
                  cancellationReason: reason.trim(),
                }
              : {}),
          }
        );
      }

      onSuccess(
        action === "confirm"
          ? "Reservation confirmed successfully."
          : `Reservation updated to ${config.status}.`
      );

    } catch (failure) {
      setError(failure.message);

    } finally {
      setBusy(false);
      onBusyChange(false);
    }
  }

  return (
    <form
      className="ha-operation-form"
      onSubmit={submit}
    >
      <h3>{config.label}</h3>

      <p className="ha-muted">
        {config.description}
      </p>

      <AdminNotice
        type="error"
        message={error}
      />

      {action === "confirm" && (
        <>
          {rooms.error && (
            <AdminNotice
              type="warning"
              message={
                `Room list unavailable: ${rooms.error}. You can retain the existing allocation or allow server-side allocation.`
              }
            />
          )}

          <AdminField
            label="Physical room allocation"
            full
            help="Listed rooms are operational inventory. Date-specific availability is validated by the server when confirming."
          >
            <select
              value={room}
              disabled={busy || rooms.loading}
              onChange={(event) =>
                setRoom(event.target.value)
              }
            >
              <option value="">
                Retain current allocation / assign automatically
              </option>

              {(rooms.data || []).map((item) => (
                <option
                  key={item._id}
                  value={item._id}
                >
                  Room {item.roomNumber} ·{" "}
                  {item.housekeepingStatus}
                </option>
              ))}
            </select>
          </AdminField>
        </>
      )}

      {action === "cancel" && (
        <AdminField
          label="Cancellation reason"
          full
        >
          <textarea
            value={reason}
            onChange={(event) =>
              setReason(event.target.value)
            }
            required
            disabled={busy}
            maxLength={500}
            rows={3}
          />
        </AdminField>
      )}

      {action === "checkIn" &&
        booking.room?.housekeepingStatus !== "Clean" && (
          <AdminNotice
            type="warning"
            message="The assigned room is not recorded as clean. Complete its housekeeping requirements before attempting check-in."
          />
        )}

      <div className="ha-operation-actions">
        <button
          type="button"
          className="ha-button ha-button--secondary"
          disabled={busy}
          onClick={onCancel}
        >
          Go back
        </button>

        <AdminSubmit
          busy={busy}
          danger={config.danger}
          disabled={
            action === "confirm" && rooms.loading
          }
        >
          {config.label}
        </AdminSubmit>
      </div>
    </form>
  );
}

// ---------------------------------------------------------
// RESERVATION DETAIL NAVIGATION
// ---------------------------------------------------------

const DETAIL_TABS = [
  {
    value: "overview",
    label: "Overview",
    icon: LayoutGrid,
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

// ---------------------------------------------------------
// REUSABLE DETAIL SECTION
// ---------------------------------------------------------

function DetailSection({
  icon: Icon,
  title,
  children,
  className = "",
}) {
  return (
    <section
      className={[
        "ha-dialog-section",
        className,
      ].filter(Boolean).join(" ")}
    >
      <div className="ha-dialog-section-heading">
        {Icon && (
          <Icon
            size={19}
            strokeWidth={1.7}
          />
        )}

        <h3>{title}</h3>
      </div>

      {children}
    </section>
  );
}

// ---------------------------------------------------------
// RESERVATION SUMMARY
// ---------------------------------------------------------

function ReservationSummary({
  booking,
}) {
  return (
    <div className="
      ha-dialog-summary
      ha-reservation-detail-summary
    ">
      <div className="ha-dialog-summary-item">
        <span>Reservation status</span>

        <AdminStatusBadge
          status={booking.status}
        />
      </div>

      <div className="ha-dialog-summary-item">
        <span>Agreed booking value</span>

        <strong>
          {formatMoney(
            booking.totalAmount
          )}
        </strong>
      </div>

      <div className="ha-dialog-summary-item">
        <span>Stay duration</span>

        <strong>
          {booking.totalNights == null

            ? "—"

            : `${booking.totalNights} night${booking.totalNights === 1 ? "" : "s"}`}
        </strong>
      </div>

      <div className="ha-dialog-summary-item">
        <span>Assigned room</span>

        <strong>
          {booking.room?.roomNumber ||
            "Unallocated"}
        </strong>
      </div>
    </div>
  );
}

// ---------------------------------------------------------
// OVERVIEW TAB
// ---------------------------------------------------------

function ReservationOverview({
  booking,
}) {
  return (
    <div className="
      ha-dialog-columns
      ha-reservation-overview
    ">

      {/* GUEST INFORMATION */}

      <DetailSection
        icon={UserRound}
        title="Guest information"
      >
        <AdminDetails
          items={[
            {
              label: "Guest name",
              value: booking.guestName,
              full: true,
            },

            {
              label: "Email address",
              value: booking.email,
              full: true,
            },

            {
              label: "Phone number",
              value: booking.phone,
            },

            {
              label: "Reservation source",
              value: booking.source,
            },

            {
              label: "Guest count",
              value:
                `${booking.adults} adult(s) · ${booking.children || 0} child(ren)`,
              full: true,
            },
          ]}
        />

        <div className="ha-detail-text-block">
          <span>Special requests</span>

          <p>
            {booking.specialRequests ||
              "No special requests recorded."}
          </p>
        </div>
      </DetailSection>

      {/* STAY INFORMATION */}

      <DetailSection
        icon={CalendarDays}
        title="Stay information"
      >
        <AdminDetails
          items={[
            {
              label: "Arrival",
              value: formatDate(
                booking.checkIn
              ),
            },

            {
              label: "Departure",
              value: formatDate(
                booking.checkOut
              ),
            },

            {
              label: "Room category",
              value:
                booking.roomType?.name ||
                booking.roomTypeName,
            },

            {
              label: "Nightly rate",
              value: formatMoney(
                booking.pricePerNight
              ),
            },

            {
              label: "Stay duration",
              value:
                booking.totalNights == null

                  ? "—"

                  : `${booking.totalNights} night${booking.totalNights === 1 ? "" : "s"}`,
            },

            {
              label: "Promotion",
              value:
                booking.offerSnapshot?.name ||
                "No offer applied",
            },
          ]}
        />

        {/* PRICE BREAKDOWN */}

        <div className="ha-detail-price">
          {booking.offerSnapshot && (
            <>
              <div>
                <span>Original subtotal</span>

                <strong>
                  {formatMoney(
                    booking.offerSnapshot
                      .originalSubtotalMinor / 100
                  )}
                </strong>
              </div>

              <div>
                <span>Applied discount</span>

                <strong className="ha-price-discount">
                  −{" "}
                  {formatMoney(
                    booking.offerSnapshot
                      .discountMinor / 100
                  )}
                </strong>
              </div>
            </>
          )}

          <div className="ha-detail-price-total">
            <span>Total booking value</span>

            <strong>
              {formatMoney(
                booking.totalAmount
              )}
            </strong>
          </div>
        </div>
      </DetailSection>

    </div>
  );
}

// ---------------------------------------------------------
// OPERATIONS TAB
// ---------------------------------------------------------

function ReservationOperations({
  booking,
  action,
  setAction,
  busy,
  setBusy,
  onUpdated,
}) {
  const actions =
    availableActions(booking);

  const allocatedRoom =
    booking.room;

  return (
    <div className="
      ha-dialog-columns
      ha-reservation-operations
    ">

      {/* ROOM INFORMATION */}

      <DetailSection
        icon={BedDouble}
        title="Room allocation"
      >
        <div className="ha-assigned-room">
          <div className="ha-assigned-room-icon">
            <BedDouble
              size={27}
              strokeWidth={1.5}
            />
          </div>

          <div>
            <span>
              {allocatedRoom?.roomNumber

                ? "Assigned room"

                : "Room allocation"}
            </span>

            <strong>
              {allocatedRoom?.roomNumber

                ? `Room ${allocatedRoom.roomNumber}`

                : "Unallocated"}
            </strong>
          </div>
        </div>

        <AdminDetails
          items={[
            {
              label: "Room category",

              value:
                booking.roomType?.name ||
                booking.roomTypeName,

              full: true,
            },

            {
              label: "Physical room status",

              value: allocatedRoom ? (
                <AdminStatusBadge
                  status={
                    allocatedRoom.status
                  }
                />
              ) : "—",
            },

            {
              label: "Housekeeping status",

              value: allocatedRoom ? (
                <AdminStatusBadge
                  status={
                    allocatedRoom.housekeepingStatus
                  }
                />
              ) : "—",
            },

            {
              label: "Scheduled arrival",

              value: formatDate(
                booking.checkIn
              ),
            },

            {
              label: "Scheduled departure",

              value: formatDate(
                booking.checkOut
              ),
            },
          ]}
        />
      </DetailSection>

      {/* OPERATIONAL CONTROLS */}

      <DetailSection
        icon={Settings2}
        title="Reservation operations"
      >
        {action ? (

          // ACTIVE OPERATION FORM

          <BookingActionForm
            key={action}

            action={action}

            booking={booking}

            onCancel={() =>
              setAction(null)
            }

            onSuccess={onUpdated}

            onBusyChange={setBusy}
          />

        ) : (

          // AVAILABLE OPERATIONS

          <>
            {actions.length > 0 ? (
              <div className="ha-reservation-action-list">

                {actions.map((key) => {
                  const config =
                    ACTIONS[key];

                  const Icon =
                    config.icon;

                  return (
                    <button
                      key={key}

                      type="button"

                      disabled={busy}

                      className={[
                        "ha-reservation-action",

                        config.danger

                          ? "ha-reservation-action--danger"

                          : "",
                      ].join(" ")}

                      onClick={() =>
                        setAction(key)
                      }
                    >
                      <span className="ha-reservation-action-icon">
                        <Icon
                          size={20}
                          strokeWidth={1.7}
                        />
                      </span>

                      <span className="ha-reservation-action-content">
                        <strong>
                          {config.label}
                        </strong>

                        <small>
                          {config.description}
                        </small>
                      </span>

                    </button>
                  );
                })}

              </div>

            ) : (
              <div className="ha-no-operations">
                <CheckCircle2
                  size={30}
                  strokeWidth={1.5}
                />

                <strong>
                  No available operations
                </strong>

                <p>
                  There are no permitted status
                  transitions for this reservation
                  at present.
                </p>
              </div>
            )}

            <p className="
              ha-muted
              ha-small-text
              ha-operation-footnote
            ">
              Available actions depend on the
              reservation status and stay dates.
              All changes are validated by the server.
            </p>
          </>
        )}
      </DetailSection>

    </div>
  );
}

// ---------------------------------------------------------
// HISTORY AND NOTES TAB
// ---------------------------------------------------------

function ReservationHistory({
  booking,
  onUpdated,
  onBusyChange,
}) {
  const history = [
    {
      label: "Created",

      value: formatDateTime(
        booking.createdAt
      ),
    },

    {
      label: "Confirmed",

      value: formatDateTime(
        booking.confirmedAt
      ),
    },

    {
      label: "Actual check-in",

      value: formatDateTime(
        booking.actualCheckIn
      ),
    },

    {
      label: "Actual check-out",

      value: formatDateTime(
        booking.actualCheckOut
      ),
    },
  ];

  if (booking.status === "Pending") {
    history.push({
      label: "Hold expiry",

      value: formatDateTime(
        booking.expiresAt
      ),
    });
  }

  if (booking.status === "Cancelled") {
    history.push({
      label: "Cancelled at",

      value: formatDateTime(
        booking.cancelledAt
      ),
    });
  }

  return (
    <div className="
      ha-dialog-columns
      ha-reservation-history
    ">

      {/* RESERVATION LIFECYCLE */}

      <DetailSection
        icon={History}
        title="Reservation history"
      >
        <div className="ha-reservation-timeline">
          {history.map((item) => (
            <div
              key={item.label}

              className={[
                "ha-history-item",

                item.value !== "—"

                  ? "ha-history-item--recorded"

                  : "",
              ].join(" ")}
            >
              <span className="ha-history-marker" />

              <div>
                <span>
                  {item.label}
                </span>

                <strong>
                  {item.value}
                </strong>
              </div>
            </div>
          ))}
        </div>

        {booking.status === "Cancelled" && (
          <div className="ha-detail-text-block">
            <span>
              Cancellation reason
            </span>

            <p>
              {booking.cancellationReason ||
                "No cancellation reason recorded."}
            </p>
          </div>
        )}
      </DetailSection>

      {/* ADMINISTRATIVE NOTES */}

      <DetailSection
        icon={NotebookPen}
        title="Administrative notes"
      >
        <BookingNotes
          key={
            `${booking._id}-${booking.updatedAt}`
          }

          booking={booking}

          onSaved={onUpdated}

          onBusyChange={onBusyChange}
        />
      </DetailSection>

    </div>
  );
}

// ---------------------------------------------------------
// MAIN RESERVATION DETAIL
// ---------------------------------------------------------

export default function ReservationDetailModal({
  bookingId,
  onClose,
  onUpdated,
}) {
  const detail = useAdminQuery(
    `/bookings/${bookingId}`
  );

  const [activeTab, setActiveTab] =
    useState("overview");

  const [action, setAction] =
    useState(null);

  const [busy, setBusy] =
    useState(false);

  const [notice, setNotice] =
    useState("");

  const booking =
    detail.data;

  // -------------------------------------------------------
  // UPDATE RESERVATION
  // -------------------------------------------------------

  function updated(message) {
    setNotice(message);

    setAction(null);

    detail.refresh();

    onUpdated();
  }

  // -------------------------------------------------------
  // INTERNAL NAVIGATION
  // -------------------------------------------------------

  function changeTab(value) {
    if (busy) return;

    setActiveTab(value);

    setAction(null);
  }

  // -------------------------------------------------------
  // OVERDUE ARRIVAL
  // -------------------------------------------------------

  const overdueArrival =
    booking?.status === "Confirmed" &&

    dateKey(booking.checkIn) <
      getHotelDateKey();

  const roomCategory =
    booking?.roomType?.name ||
    booking?.roomTypeName;

  const subtitle = booking
    ? [
        booking.guestName,
        roomCategory,
      ].filter(Boolean).join(" · ")

    : "Reservation management";

  // -------------------------------------------------------
  // WIDE RESERVATION DIALOG
  // -------------------------------------------------------

  return (
    <AdminModal
      open

      size="wide"

      className="ha-reservation-detail-modal"

      title={
        booking?.bookingReference ||
        "Reservation details"
      }

      description={subtitle}

      onClose={onClose}

      busy={busy}

      footer={
        <>
          <span className="ha-modal-footer-note">
            Half Light · Accommodation management
          </span>

          {activeTab !== "overview" && (
            <button
              type="button"

              className="ha-button ha-button--secondary"

              disabled={busy}

              onClick={() =>
                changeTab("overview")
              }
            >
              <ArrowLeft size={16} />

              Overview
            </button>
          )}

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

      {detail.loading ? (
        <AdminLoading
          text="Loading reservation…"
        />

      ) : detail.error ? (
        <AdminError
          message={detail.error}

          onRetry={detail.refresh}
        />

      ) : booking ? (

        <div className="ha-reservation-detail-content">

          {/* OPERATION FEEDBACK */}

          <AdminNotice
            message={notice}
          />

          {overdueArrival && (
            <AdminNotice
              type="warning"

              message="The scheduled arrival date has passed. This reservation is still awaiting check-in."
            />
          )}

          {/* PERSISTENT RESERVATION SUMMARY */}

          <ReservationSummary
            booking={booking}
          />

          {/* INTERNAL NAVIGATION */}

          <div
            className="ha-dialog-tabs"

            role="group"

            aria-label="Reservation detail views"
          >
            {DETAIL_TABS.map((tab) => {
              const Icon =
                tab.icon;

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

                  onClick={() =>
                    changeTab(tab.value)
                  }
                >
                  <Icon
                    size={17}
                    strokeWidth={1.7}
                  />

                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* OVERVIEW */}

          {activeTab === "overview" && (
            <ReservationOverview
              booking={booking}
            />
          )}

          {/* OPERATIONAL CONTROLS */}

          {activeTab === "operations" && (
            <ReservationOperations
              booking={booking}

              action={action}

              setAction={setAction}

              busy={busy}

              setBusy={setBusy}

              onUpdated={updated}
            />
          )}

          {/* HISTORY AND INTERNAL NOTES */}

          {activeTab === "history" && (
            <ReservationHistory
              booking={booking}

              onUpdated={updated}

              onBusyChange={setBusy}
            />
          )}

        </div>

      ) : null}

    </AdminModal>
  );
}