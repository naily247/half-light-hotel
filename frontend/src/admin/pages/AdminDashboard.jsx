import {
  useEffect,
  useState,
} from "react";

import { Link } from "react-router-dom";

import {
  ArrowUpRight,
  ArrowRight,
  BedDouble,
  LogIn,
  LogOut,
  Wallet,
  RefreshCw,
  CalendarDays,
  Sparkles,
  Utensils,
  ConciergeBell,
  CalendarRange,
  Mail,
  Users,
} from "lucide-react";

import {
  adminApi,
} from "../api/adminApi.js";

import {
  ADMIN_ENDPOINTS as API,
} from "../api/adminEndpoints.js";

import {
  useAdminAuth,
} from "../auth/adminAuthContext.js";

import {
  AdminPageHeader,
  AdminStatCard,
  AdminPanel,
  AdminLoading,
  AdminNotice,
  AdminDataTable,
  AdminStatusBadge,
} from "../components/ui/AdminUI.jsx";

import {
  formatMoney,
  formatNumber,
  formatDate,
  formatDateTime,
  getHotelDateLabel,
  getHotelDateKey,
} from "../utils/adminFormatters.js";

// ---------------------------------------------------------
// DASHBOARD ENDPOINTS
// ---------------------------------------------------------

const SUMMARY_REQUESTS = {
  bookings: API.bookingSummary,
  rooms: API.roomSummary,
  housekeeping: API.housekeepingSummary,
  guests: API.guestSummary,
  dining: API.diningSummary,
  services: API.serviceSummary,
  events: API.eventSummary,
  contact: API.contactSummary,
};

const BOOKING_COLORS = {
  Pending: "#c7a15b",
  Confirmed: "#6b9a99",
  "Checked In": "#528b74",
  "Checked Out": "#82929a",
  Cancelled: "#b66c64",
  Expired: "#a6a39a",
  "No Show": "#946c91",
};

// ---------------------------------------------------------
// WORKSPACE SHORTCUT
// ---------------------------------------------------------

function WorkspaceLink({
  to,
  children = "Open workspace",
}) {
  return (
    <Link
      to={to}
      className="ha-text-link"
    >
      {children}

      <ArrowUpRight size={15} />
    </Link>
  );
}

// ---------------------------------------------------------
// RESERVATION DISTRIBUTION
// ---------------------------------------------------------

function BookingDistribution({ counts }) {
  if (!counts) {
    return (
      <p className="ha-muted">
        Booking statistics are unavailable.
      </p>
    );
  }

  const entries = Object.entries(counts);

  const total = entries.reduce(
    (sum, [, count]) => sum + count,
    0
  );

  return (
    <div className="ha-distribution">
      <div className="ha-distribution-total">
        <strong>
          {formatNumber(total)}
        </strong>

        <span>
          Total reservation records
        </span>
      </div>

      <div
        className="ha-distribution-bar"
        role="img"
        aria-label={
          total > 0
            ? "Reservation status distribution"
            : "No reservation records"
        }
      >
        {entries
          .filter(([, count]) => count > 0)
          .map(([status, count]) => (
            <div
              key={status}
              title={`${status}: ${count}`}
              style={{
                width:
                  `${count / total * 100}%`,

                background:
                  BOOKING_COLORS[status] ||
                  "#82929a",
              }}
            />
          ))}
      </div>

      <div className="ha-distribution-legend">
        {entries.map(([status, count]) => (
          <div key={status}>
            <span
              className="ha-legend-dot"
              style={{
                background:
                  BOOKING_COLORS[status] ||
                  "#82929a",
              }}
            />

            <span>{status}</span>

            <strong>{count}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------
// OPERATIONAL PRIORITY
// ---------------------------------------------------------

function AttentionRow({
  icon: Icon,
  title,
  description,
  count,
  to,
}) {
  return (
    <Link
      to={to}
      className="ha-attention-row"
    >
      <span className="ha-attention-icon">
        <Icon
          size={19}
          strokeWidth={1.7}
        />
      </span>

      <div>
        <strong>{title}</strong>

        <small>{description}</small>
      </div>

      <span className="ha-attention-count">
        {formatNumber(count)}
      </span>

      <ArrowRight size={16} />
    </Link>
  );
}

// ---------------------------------------------------------
// METRIC LIST
// ---------------------------------------------------------

function MetricList({ items }) {
  return (
    <div className="ha-metric-list">
      {items.map(({ label, value }) => (
        <div key={label}>
          <span>{label}</span>

          <strong>{value}</strong>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------
// MAIN DASHBOARD
// ---------------------------------------------------------

export default function AdminDashboard() {
  const { admin } = useAdminAuth();

  const [revision, setRevision] =
    useState(0);

  const [snapshot, setSnapshot] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  // -------------------------------------------------------
  // RETRIEVE OPERATIONAL STATISTICS
  // -------------------------------------------------------

  useEffect(() => {
    const controller =
      new AbortController();

    const today = getHotelDateKey();

    const requests = [
      ...Object.entries(SUMMARY_REQUESTS)
        .map(([key, path]) => ({
          key,
          path,
        })),

      {
        key: "finance",

        path: API.billingSummary,

        query: {
          from: today,
          to: today,
        },
      },

      {
        key: "recentBookings",

        path: API.bookings,

        query: {
          page: 1,
          limit: 6,
        },
      },
    ];

    Promise.allSettled(
      requests.map(({ path, query }) =>
        adminApi.get(
          path,
          query,
          {
            signal: controller.signal,
          }
        )
      )
    ).then((results) => {
      if (controller.signal.aborted) {
        return;
      }

      const data = {};
      const errors = {};

      results.forEach((result, index) => {
        const key = requests[index].key;

        if (result.status === "fulfilled") {
          data[key] = result.value.data;

        } else {
          errors[key] =
            result.reason?.message ||
            "Unable to retrieve information";
        }
      });

      setSnapshot({
        data,
        errors,
        updatedAt: new Date(),
        reportDate: today,
      });

      setLoading(false);
    });

    return () => controller.abort();
  }, [revision]);

  // -------------------------------------------------------
  // REFRESH
  // -------------------------------------------------------

  function refresh() {
    if (loading) return;

    setLoading(true);

    setRevision(
      (previous) => previous + 1
    );
  }

  // -------------------------------------------------------
  // SUMMARY VALUES
  // -------------------------------------------------------

  const data = snapshot?.data || {};

  const errors = snapshot?.errors || {};

  const bookings = data.bookings;

  const rooms = data.rooms;

  const housekeeping = data.housekeeping;

  const finance = data.finance;

  const occupancy =
    rooms?.operationalRooms > 0 &&
    typeof rooms.occupiedRooms === "number"
      ? (
          rooms.occupiedRooms /
          rooms.operationalRooms *
          100
        )
      : null;

  const eventEnquiries =
    Array.isArray(data.events?.inquiries)
      ? (
          data.events.inquiries.find(
            (item) => item._id === "New"
          )?.count ?? 0
        )
      : null;

const adminName = admin?.name?.trim();

const displayName =
  !adminName ||
  adminName.toLowerCase() === "half light admin"
    ? "Administrator"
    : adminName.split(/\s+/)[0];

  // -------------------------------------------------------
  // RECENT RESERVATION TABLE
  // -------------------------------------------------------

  const columns = [
    {
      key: "bookingReference",

      label: "Reservation",

      render: (row) => (
        <strong className="ha-reference">
          {row.bookingReference || "—"}
        </strong>
      ),
    },

    {
      key: "guestName",

      label: "Guest",
    },

    {
      key: "roomType",

      label: "Room category",

      render: (row) =>
        row.roomType?.name ||
        row.roomTypeName ||
        "—",
    },

    {
      key: "checkIn",

      label: "Arrival",

      render: (row) =>
        formatDate(row.checkIn),
    },

    {
      key: "totalAmount",

      label: "Booking value",

      render: (row) =>
        formatMoney(row.totalAmount),
    },

    {
      key: "status",

      label: "Status",

      render: (row) => (
        <AdminStatusBadge
          status={row.status}
        />
      ),
    },
  ];

  // -------------------------------------------------------
  // DASHBOARD INTERFACE
  // -------------------------------------------------------

  return (
    <div className="ha-dashboard">

      {/* PAGE INTRODUCTION */}

      <AdminPageHeader
        eyebrow="Property overview"

        title={`Welcome, ${displayName}.`}

        description="Your daily view of operations across Half Light."

        actions={
          <button
            type="button"
            className="ha-button ha-button--secondary"
            disabled={loading}
            onClick={refresh}
          >
            <RefreshCw
              size={17}
              className={
                loading
                  ? "ha-spinner"
                  : ""
              }
            />

            {loading
              ? "Refreshing…"
              : "Refresh overview"}
          </button>
        }
      />

      <div className="ha-dashboard-date">
        <CalendarDays size={17} />

        <span>
          {getHotelDateLabel()}
        </span>

        {snapshot && (
          <small>
            Updated{" "}
            {formatDateTime(
              snapshot.updatedAt
            )}
          </small>
        )}
      </div>

      {loading && !snapshot ? (
        <AdminLoading
          text="Loading your property overview…"
        />

      ) : (
        <>
          {/* PARTIAL API FAILURE */}

          {Object.keys(errors).length > 0 && (
            <AdminNotice
              type="warning"
              message={
                `${Object.keys(errors).length} dashboard sections could not be loaded. Unavailable values are shown as —.`
              }
            />
          )}

          {/* PRIMARY OPERATIONAL STATISTICS */}

          <div className="ha-stat-grid">
            <AdminStatCard
              label="Current occupancy"

              value={
                occupancy === null
                  ? "—"
                  : `${occupancy.toFixed(1)}%`
              }

              detail={
                rooms
                  ? `${rooms.occupiedRooms} checked in / ${rooms.operationalRooms} operational rooms`
                  : "Accommodation inventory"
              }

              icon={BedDouble}

              accent
            />

            <AdminStatCard
              label="Today's arrivals"

              value={formatNumber(
                bookings?.arrivalsToday
              )}

              detail="Confirmed · Awaiting check-in"

              icon={LogIn}
            />

            <AdminStatCard
              label="Today's departures"

              value={formatNumber(
                bookings?.departuresToday
              )}

              detail="Checked in · Awaiting check-out"

              icon={LogOut}
            />

            <AdminStatCard
              label="Outstanding invoices"

              value={formatMoney(
                finance?.invoiceSnapshot
                  ?.outstandingBalance
              )}

              detail="Current unpaid invoice balances"

              icon={Wallet}
            />
          </div>

          {/* RESERVATIONS AND OPERATIONAL PRIORITIES */}

          <div className="ha-dashboard-grid">
            <AdminPanel
              title="Reservation overview"

              description="Current distribution across all statuses."

              actions={
                <WorkspaceLink to="/admin/reservations">
                  Reservations
                </WorkspaceLink>
              }
            >
              <BookingDistribution
                counts={bookings?.statusCounts}
              />
            </AdminPanel>

            <AdminPanel
              title="Requires attention"

              description="Open operational responsibilities."
            >
              <div className="ha-attention-list">
                <AttentionRow
                  icon={CalendarDays}

                  title="Pending reservations"

                  description="Awaiting confirmation"

                  count={
                    bookings?.statusCounts
                      ?.Pending
                  }

                  to="/admin/reservations"
                />

                <AttentionRow
                  icon={Sparkles}

                  title="Room inspections"

                  description="Housekeeping readiness"

                  count={
                    housekeeping?.inspectionRooms
                  }

                  to="/admin/housekeeping"
                />

                <AttentionRow
                  icon={Utensils}

                  title="Dining reservations"

                  description="Pending table confirmations"

                  count={
                    data.dining?.statusCounts
                      ?.Pending
                  }

                  to="/admin/dining"
                />

                <AttentionRow
                  icon={ConciergeBell}

                  title="Guest service requests"

                  description="Awaiting acceptance"

                  count={
                    data.services?.statusCounts
                      ?.Pending
                  }

                  to="/admin/services"
                />

                <AttentionRow
                  icon={CalendarRange}

                  title="Event enquiries"

                  description="New enquiries"

                  count={eventEnquiries}

                  to="/admin/events"
                />

                <AttentionRow
                  icon={Mail}

                  title="Contact enquiries"

                  description="New guest messages"

                  count={
                    data.contact?.statusCounts
                      ?.New
                  }

                  to="/admin/communications"
                />
              </div>
            </AdminPanel>
          </div>

          {/* SECONDARY OPERATIONAL STATISTICS */}

          <div className="ha-dashboard-grid ha-dashboard-grid--three">

            {/* ROOM READINESS */}

            <AdminPanel
              title="Room readiness"

              actions={
                <WorkspaceLink to="/admin/rooms">
                  Rooms
                </WorkspaceLink>
              }
            >
              <MetricList
                items={[
                  {
                    label: "Physical inventory",

                    value: formatNumber(
                      rooms?.totalRooms
                    ),
                  },

                  {
                    label: "Operational rooms",

                    value: formatNumber(
                      rooms?.operationalRooms
                    ),
                  },

                  {
                    label: "Under maintenance",

                    value: formatNumber(
                      rooms?.maintenanceRooms
                    ),
                  },

                  {
                    label: "Dirty rooms",

                    value: formatNumber(
                      rooms?.dirtyRooms
                    ),
                  },

                  {
                    label: "Cleaning in progress",

                    value: formatNumber(
                      rooms?.cleaningRooms
                    ),
                  },
                ]}
              />
            </AdminPanel>

            {/* FINANCIAL POSITION */}

            <AdminPanel
              title="Today's collections"

              description={snapshot?.reportDate}

              actions={
                <WorkspaceLink to="/admin/finance">
                  Finance
                </WorkspaceLink>
              }
            >
              <div className="ha-finance-value">
                <small>
                  Net collections
                </small>

                <strong>
                  {formatMoney(
                    finance?.transactionPeriod
                      ?.netCollections
                  )}
                </strong>
              </div>

              <MetricList
                items={[
                  {
                    label: "Payments recorded",

                    value: formatMoney(
                      finance?.transactionPeriod
                        ?.collectedAmount
                    ),
                  },

                  {
                    label: "Refunds recorded",

                    value: formatMoney(
                      finance?.transactionPeriod
                        ?.refundedAmount
                    ),
                  },
                ]}
              />
            </AdminPanel>

            {/* GUEST MANAGEMENT */}

            <AdminPanel
              title="Guest portfolio"

              actions={
                <WorkspaceLink to="/admin/guests">
                  Guests
                </WorkspaceLink>
              }
            >
              <div className="ha-finance-value">
                <Users
                  size={23}
                  strokeWidth={1.5}
                />

                <strong>
                  {formatNumber(
                    data.guests?.totalGuests
                  )}
                </strong>

                <small>
                  Registered guest records
                </small>
              </div>

              <MetricList
                items={[
                  {
                    label: "Returning guests",

                    value: formatNumber(
                      data.guests?.returningGuests
                    ),
                  },

                  {
                    label: "Active profiles",

                    value: formatNumber(
                      data.guests?.activeGuests
                    ),
                  },
                ]}
              />
            </AdminPanel>
          </div>

          {/* RECENT RESERVATIONS */}

          <AdminPanel
            title="Recent accommodation reservations"

            description="The latest reservation records received."

            actions={
              <WorkspaceLink to="/admin/reservations">
                View all
              </WorkspaceLink>
            }
          >
            <AdminDataTable
              columns={columns}

              rows={
                data.recentBookings || []
              }

              error={errors.recentBookings}

              onRetry={refresh}

              emptyTitle="No accommodation reservations"

              emptyDescription="New reservation requests will appear here."
            />
          </AdminPanel>

          <div className="ha-dashboard-footnote">
            Operational figures reflect the latest
            successful refresh. Financial collections
            are not recognized accounting revenue.
          </div>
        </>
      )}
    </div>
  );
}