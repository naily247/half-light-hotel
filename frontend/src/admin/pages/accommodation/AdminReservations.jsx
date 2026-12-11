import {
  useState,
} from "react";

import {
  Plus,
  Eye,
  CalendarDays,
  Clock3,
  CheckCircle2,
  BedDouble,
  LogIn,
} from "lucide-react";

import {
  ADMIN_ENDPOINTS as API,
} from "../../api/adminEndpoints.js";

import {
  useAdminQuery,
} from "../../hooks/useAdminQuery.js";

import {
  useAdminFilters,
} from "../../hooks/useAdminFilters.js";

import {
  AdminPageHeader,
  AdminPanel,
  AdminStatCard,
  AdminDataTable,
  AdminStatusBadge,
  AdminPagination,
  AdminNotice,
} from "../../components/ui/AdminUI.jsx";

import {
  AdminSearch,
  AdminFilter,
  AdminToolbar,
} from "../../components/ui/AdminWorkspace.jsx";

import {
  formatDate,
  formatMoney,
  formatNumber,
  getHotelDateKey,
} from "../../utils/adminFormatters.js";

import ReservationCreateModal from
  "./ReservationCreateModal.jsx";

import ReservationDetailModal from
  "./ReservationDetailModal.jsx";

const BOOKING_STATUSES = [
  "Pending",
  "Confirmed",
  "Checked In",
  "Checked Out",
  "Cancelled",
  "Expired",
  "No Show",
];

const INITIAL_FILTERS = {
  status: "",
  roomType: "",
  arrivalFrom: "",
  arrivalTo: "",
};

export default function AdminReservations() {
  const [createOpen, setCreateOpen] = useState(false);

  const [selectedId, setSelectedId] = useState(null);

  const [notice, setNotice] = useState("");

  const filters = useAdminFilters({
    initialFilters: INITIAL_FILTERS,
    initialLimit: 15,
  });

  const invalidDateRange = Boolean(
    filters.filters.arrivalFrom &&
    filters.filters.arrivalTo &&
    filters.filters.arrivalFrom >
      filters.filters.arrivalTo
  );

  const reservations = useAdminQuery(
    API.bookings,
    filters.query,
    !invalidDateRange
  );

  const summary = useAdminQuery(
    API.bookingSummary
  );

  const roomTypes = useAdminQuery(
    API.roomTypes
  );

  function refreshRecords() {
    reservations.refresh();
    summary.refresh();
  }

  function refreshAll() {
    refreshRecords();
    roomTypes.refresh();
  }

  function handleCreated(booking) {
    setCreateOpen(false);

    setNotice(
      `Reservation ${booking.bookingReference} created successfully. Confirmation is required.`
    );

    filters.resetFilters();

    refreshRecords();

    setSelectedId(booking._id);
  }

  const categoryOptions = (
    roomTypes.data || []
  ).map((roomType) => ({
    value: roomType._id,
    label: roomType.name,
  }));

  const today = getHotelDateKey();

  const columns = [
    {
      key: "bookingReference",
      label: "Reservation",

      render: (row) => (
        <>
          <button
            type="button"
            className="ha-record-link"
            onClick={() => setSelectedId(row._id)}
          >
            {row.bookingReference}
          </button>

          <span className="ha-table-secondary">
            {row.source || "—"}
          </span>
        </>
      ),
    },

    {
      key: "guestName",
      label: "Guest",

      render: (row) => (
        <>
          <span className="ha-table-primary">
            {row.guestName}
          </span>

          <span className="ha-table-secondary">
            {row.email}
          </span>
        </>
      ),
    },

    {
      key: "roomType",
      label: "Accommodation",

      render: (row) => (
        <>
          <span className="ha-table-primary">
            {row.roomType?.name ||
              row.roomTypeName ||
              "—"}
          </span>

          <span className="ha-table-secondary">
            {row.room?.roomNumber
              ? `Room ${row.room.roomNumber}`
              : "Unallocated"}
          </span>
        </>
      ),
    },

    {
      key: "checkIn",
      label: "Arrival / departure",

      render: (row) => (
        <>
          <span className="ha-table-primary">
            {formatDate(row.checkIn)}
          </span>

          <span className="ha-table-secondary">
            {formatDate(row.checkOut)}
          </span>
        </>
      ),
    },

    {
      key: "guests",
      label: "Guests",

      render: (row) =>
        Number(row.adults || 0) +
        Number(row.children || 0),
    },

    {
      key: "totalAmount",
      label: "Booking value",

      render: (row) => (
        <span className="ha-money-cell">
          {formatMoney(row.totalAmount)}
        </span>
      ),
    },

    {
      key: "status",
      label: "Status",

      render: (row) => {
        const overdue =
          row.status === "Confirmed" &&
          String(row.checkIn).slice(0, 10) < today;

        return (
          <>
            <AdminStatusBadge status={row.status} />

            {overdue && (
              <span className="ha-overdue-label">
                Overdue arrival
              </span>
            )}
          </>
        );
      },
    },

    {
      key: "actions",
      label: "Details",

      render: (row) => (
        <button
          type="button"
          className="ha-icon-button"
          aria-label={
            `View reservation ${row.bookingReference}`
          }
          title="View reservation"
          onClick={() => setSelectedId(row._id)}
        >
          <Eye size={17} />
        </button>
      ),
    },
  ];

  return (
    <div className="ha-workspace ha-reservations">
      <AdminPageHeader
        eyebrow="Accommodation operations"
        title="Reservations"
        description="Manage guest stays, room allocations and front-desk operations."
        actions={
          <button
            type="button"
            className="ha-button"
            disabled={
              roomTypes.loading ||
              Boolean(roomTypes.error) ||
              !(roomTypes.data || []).some(
                (roomType) => roomType.isActive
              )
            }
            onClick={() => {
              setNotice("");
              setCreateOpen(true);
            }}
          >
            <Plus size={19} />

            New reservation
          </button>
        }
      />

      <AdminNotice message={notice} />

      {summary.error && (
        <AdminNotice
          type="warning"
          message={
            `Reservation summary unavailable: ${summary.error}`
          }
        />
      )}

      {roomTypes.error && (
        <AdminNotice
          type="warning"
          message={
            `Room categories unavailable: ${roomTypes.error}`
          }
        />
      )}

      <div className="ha-stat-grid">
        <AdminStatCard
          label="Pending reservations"
          value={formatNumber(
            summary.data?.statusCounts?.Pending
          )}
          detail="Awaiting confirmation"
          icon={Clock3}
          accent
        />

        <AdminStatCard
          label="Confirmed reservations"
          value={formatNumber(
            summary.data?.statusCounts?.Confirmed
          )}
          detail="Confirmed guest stays"
          icon={CheckCircle2}
        />

        <AdminStatCard
          label="Checked in"
          value={formatNumber(
            summary.data?.statusCounts?.["Checked In"]
          )}
          detail="Current resident reservations"
          icon={BedDouble}
        />

        <AdminStatCard
          label="Today's arrivals"
          value={formatNumber(
            summary.data?.arrivalsToday
          )}
          detail="Awaiting guest arrival"
          icon={LogIn}
        />
      </div>

      <AdminPanel
        title="Reservation register"
        description="Search and manage accommodation reservations."
      >
        <AdminToolbar
          onRefresh={refreshAll}
          loading={
            reservations.loading ||
            summary.loading ||
            roomTypes.loading
          }
        >
          <AdminSearch
            value={filters.search}
            onChange={filters.setSearch}
            placeholder="Search name, reference, email…"
          />

          <AdminFilter
            label="Status"
            value={filters.filters.status}
            options={BOOKING_STATUSES}
            allLabel="All statuses"
            onChange={(value) =>
              filters.updateFilter("status", value)
            }
          />

          <AdminFilter
            label="Room category"
            value={filters.filters.roomType}
            options={categoryOptions}
            allLabel="All categories"
            onChange={(value) =>
              filters.updateFilter("roomType", value)
            }
          />
        </AdminToolbar>

        <div className="ha-reservation-date-filters">
          <div className="ha-date-filter-label">
            <CalendarDays size={18} />

            <span>Arrival date range</span>
          </div>

          <label className="ha-filter">
            <span>From</span>

            <input
              type="date"
              value={filters.filters.arrivalFrom}
              onChange={(event) =>
                filters.updateFilter(
                  "arrivalFrom",
                  event.target.value
                )
              }
            />
          </label>

          <label className="ha-filter">
            <span>To</span>

            <input
              type="date"
              value={filters.filters.arrivalTo}
              onChange={(event) =>
                filters.updateFilter(
                  "arrivalTo",
                  event.target.value
                )
              }
            />
          </label>

          <button
            type="button"
            className="ha-button ha-button--secondary"
            onClick={filters.resetFilters}
          >
            Clear filters
          </button>
        </div>

        {invalidDateRange ? (
          <AdminNotice
            type="error"
            message="The arrival end date cannot precede the start date."
          />
        ) : (
          <>
            <AdminDataTable
              columns={columns}
              rows={reservations.data || []}
              loading={
                reservations.loading ||
                filters.isSearching
              }
              error={reservations.error}
              onRetry={reservations.refresh}
              emptyTitle="No reservations found"
              emptyDescription="Adjust your filters or create a new front-desk reservation."
            />

            <div className="ha-table-bottom">
              <AdminFilter
                label="Records per page"
                value={String(filters.limit)}
                allLabel="Select"
                options={[
                  { value: "15", label: "15" },
                  { value: "30", label: "30" },
                  { value: "50", label: "50" },
                  { value: "100", label: "100" },
                ]}
                onChange={(value) => {
                  if (value) {
                    filters.changeLimit(value);
                  }
                }}
              />

              <AdminPagination
                pagination={reservations.pagination}
                disabled={
                  reservations.loading ||
                  filters.isSearching
                }
                onChange={filters.setPage}
              />
            </div>
          </>
        )}
      </AdminPanel>

      <p className="ha-muted ha-small-text">
        Reservation values represent agreed booking
        prices, not collected payments. Manage invoices,
        settlements and refunds through Finance.
      </p>

      {createOpen && (
        <ReservationCreateModal
          roomTypes={roomTypes.data || []}
          onClose={() => setCreateOpen(false)}
          onCreated={handleCreated}
        />
      )}

      {selectedId && (
        <ReservationDetailModal
          key={selectedId}
          bookingId={selectedId}
          onClose={() => setSelectedId(null)}
          onUpdated={refreshRecords}
        />
      )}
    </div>
  );
}