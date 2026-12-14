import { useEffect, useState } from "react";
import {
  Plus, Eye, CalendarDays, CalendarCheck,
  Clock3, Users, ArrowRight, FileText,
} from "lucide-react";

import { useAdminQuery } from "../../hooks/useAdminQuery.js";
import { useAdminFilters } from "../../hooks/useAdminFilters.js";

import {
  AdminPanel, AdminDataTable, AdminPagination,
  AdminStatusBadge, AdminNotice, AdminModal,
  AdminLoading, AdminError,
} from "../../components/ui/AdminUI.jsx";

import {
  AdminSearch, AdminFilter, AdminToolbar,
} from "../../components/ui/AdminWorkspace.jsx";

import {
  formatDate, formatMoney, formatNumber,
} from "../../utils/adminFormatters.js";

import {
  CLOSED_INQUIRY_STATUSES,
} from "./eventConstants.js";

import {
  getQuotationValidityDate,
} from "./quotationConstants.js";

import {
  EVENT_BOOKING_STATUSES,
  ACTIVE_EVENT_BOOKING_STATUSES,
  formatEventScheduleTime,
  formatEventScheduleDateTime,
} from "./eventBookingConstants.js";

import EventBookingCreateModal from "./EventBookingCreateModal.jsx";
import EventBookingDetailModal from "./EventBookingDetailModal.jsx";

// ---------------------------------------------------------
// REGISTER CONFIGURATION
// ---------------------------------------------------------

const INITIAL_FILTERS = {
  status: "",
  eventSpace: "",
  date: "",
};

function useCurrentTime() {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 30000);

    return () => window.clearInterval(timer);
  }, []);

  return now;
}

// ---------------------------------------------------------
// ACCEPTED QUOTATION PICKER
// ---------------------------------------------------------

function AcceptedQuotationPicker({ onClose, onSelect }) {
  const [page, setPage] = useState(1);
  const now = useCurrentTime();

  const quotations = useAdminQuery(
    "/events/quotations",
    {
      status: "Accepted",
      page,
      limit: 10,
    }
  );

  const records = quotations.data || [];

  function getRestriction(quotation) {
    if (!quotation.inquiry?._id) {
      return "Associated enquiry unavailable";
    }

    if (
      CLOSED_INQUIRY_STATUSES.includes(
        quotation.inquiry.status
      )
    ) {
      return "Associated enquiry is closed";
    }

    const expiry = new Date(
      quotation.validUntil
    ).getTime();

    if (
      !Number.isFinite(expiry) ||
      expiry <= now
    ) {
      return "Quotation validity has expired";
    }

    if (!quotation.eventSpace?._id) {
      return "Associated venue unavailable";
    }

    if (
      quotation.inquiry.expectedGuests >
      quotation.eventSpace.capacity
    ) {
      return "Expected guests exceed venue capacity";
    }

    return "";
  }

  return (
    <AdminModal
      open
      size="wide"
      title="Select accepted quotation"
      description="Choose an accepted commercial agreement to create a confirmed event booking."
      className="ha-event-booking-quotation-picker"
      onClose={onClose}
      footer={
        <button
          type="button"
          className="ha-button ha-button--secondary"
          onClick={onClose}
        >
          Cancel
        </button>
      }
    >
      <div className="ha-dialog-form">

        <AdminToolbar
          loading={quotations.loading}
          onRefresh={quotations.refresh}
        >
          <span className="ha-muted ha-small-text">
            Accepted quotations · All enquiries
          </span>
        </AdminToolbar>

        {quotations.loading ? (
          <AdminLoading text="Loading accepted quotations…" />

        ) : quotations.error ? (
          <AdminError
            message={quotations.error}
            onRetry={quotations.refresh}
          />

        ) : records.length ? (
          <div className="ha-quotation-inquiry-list">

            {records.map((quotation) => {
              const restriction = getRestriction(quotation);

              return (
                <button
                  key={quotation._id}
                  type="button"
                  className="ha-event-accepted-option"
                  disabled={Boolean(restriction)}
                  onClick={() => onSelect(quotation._id)}
                >
                  <div className="ha-quotation-inquiry-icon">
                    <FileText size={21} strokeWidth={1.6} />
                  </div>

                  <div className="ha-quotation-inquiry-identity">
                    <strong>
                      {quotation.inquiry?.contactName ||
                        "Unavailable contact"}
                    </strong>

                    <span>
                      {quotation.inquiry?.eventType || "Event"}
                      {" · "}
                      {quotation.eventSpace?.name ||
                        "Unavailable venue"}
                    </span>

                    <small>
                      Revision {quotation.revision}
                      {" · "}
                      {quotation.inquiry?.expectedGuests ?? "—"} guests
                    </small>

                    {restriction && (
                      <small className="ha-event-capacity-warning">
                        {restriction}
                      </small>
                    )}
                  </div>

                  <div className="ha-event-accepted-price">
                    <span>Agreed amount</span>

                    <strong>
                      {formatMoney(quotation.totalAmount)}
                    </strong>
                  </div>

                  <div className="ha-quotation-inquiry-date">
                    <span>Valid through</span>

                    <strong>
                      {formatDate(
                        getQuotationValidityDate(
                          quotation.validUntil
                        )
                      )}
                    </strong>
                  </div>

                  <ArrowRight size={18} />
                </button>
              );
            })}

          </div>

        ) : (
          <div className="ha-quotation-empty">
            <CalendarCheck size={32} strokeWidth={1.4} />

            <strong>No accepted quotations found</strong>

            <p>
              Prepare a quotation, issue it and record
              guest acceptance before creating an event booking.
            </p>
          </div>
        )}

        <div className="ha-table-bottom">
          <span className="ha-muted ha-small-text">
            Only eligible accepted quotations can proceed to booking.
          </span>

          <AdminPagination
            pagination={quotations.pagination}
            onChange={setPage}
            disabled={quotations.loading}
          />
        </div>

      </div>
    </AdminModal>
  );
}

// ---------------------------------------------------------
// BOOKING SCHEDULE CELL
// ---------------------------------------------------------

function BookingScheduleCell({ booking, now }) {
  const active =
    ACTIVE_EVENT_BOOKING_STATUSES.includes(
      booking.status
    );

  const reservedFrom = new Date(
    booking.reservedFrom
  ).getTime();

  const reservedUntil = new Date(
    booking.reservedUntil
  ).getTime();

  const validWindow =
    Number.isFinite(reservedFrom) &&
    Number.isFinite(reservedUntil);

  const overdue =
    active &&
    validWindow &&
    now >= reservedUntil;

  const withinWindow =
    active &&
    validWindow &&
    now >= reservedFrom &&
    now < reservedUntil;

  return (
    <div className="ha-event-booking-schedule-cell">

      <strong>
        {formatDate(booking.eventDate)}
      </strong>

      <span>
        {formatEventScheduleTime(booking.startAt)}
        {" – "}
        {formatEventScheduleTime(booking.endAt)}
      </span>

      {overdue ? (
        <small className="ha-event-booking-window--overdue">
          Operating period ended
        </small>
      ) : withinWindow ? (
        <small className="ha-event-booking-window--current">
          Within reserved period
        </small>
      ) : null}

    </div>
  );
}

// ---------------------------------------------------------
// MAIN EVENT BOOKING REGISTER
// ---------------------------------------------------------

export default function EventBookingRegister({
  spaces = [],
  onChanged,
  initialBookingId = null,
}) {
  const [selectedId, setSelectedId] =
    useState(initialBookingId);

  const [pickerOpen, setPickerOpen] = useState(false);
  const [quotationId, setQuotationId] = useState(null);
  const [notice, setNotice] = useState("");

  const now = useCurrentTime();

  const filters = useAdminFilters({
    initialFilters: INITIAL_FILTERS,
    initialLimit: 15,
  });

  const bookings = useAdminQuery(
    "/events/bookings",
    filters.query
  );

  // -------------------------------------------------------
  // REGISTER OPERATIONS
  // -------------------------------------------------------

  function refreshAll() {
    bookings.refresh();
    onChanged?.();
  }

  function openBooking(id) {
    setNotice("");
    setSelectedId(id);
  }

  function selectQuotation(id) {
    setPickerOpen(false);
    setQuotationId(id);
  }

  function bookingCreated(booking) {
    setQuotationId(null);

    filters.resetFilters();
    refreshAll();

    setNotice(
      "Event booking confirmed successfully. The associated enquiry has been closed."
    );

    if (booking?._id) {
      setSelectedId(booking._id);
    }
  }

  function bookingSaved(message) {
    setNotice(message);
    refreshAll();
  }

  // -------------------------------------------------------
  // TABLE CONFIGURATION
  // -------------------------------------------------------

  const columns = [
    {
      key: "reference",
      label: "Booking",
      render: (row) => (
        <>
          <button
            type="button"
            className="ha-record-link"
            onClick={() => openBooking(row._id)}
          >
            {row.eventType}
          </button>

          <span
            className="ha-table-secondary ha-quotation-short-reference"
            title={row.reference}
          >
            {row.reference?.length > 20
              ? `${row.reference.slice(0, 16)}…`
              : row.reference || "—"}
          </span>
        </>
      ),
    },
    {
      key: "contactName",
      label: "Guest contact",
      render: (row) => (
        <>
          <span className="ha-table-primary">
            {row.contactName}
          </span>

          <span className="ha-table-secondary">
            {row.email}
          </span>

          <span className="ha-table-secondary">
            {row.phone}
          </span>
        </>
      ),
    },
    {
      key: "eventSpace",
      label: "Event space",
      render: (row) => (
        <>
          <span className="ha-table-primary">
            {row.eventSpaceName ||
              row.eventSpace?.name ||
              "Unavailable venue"}
          </span>

          <span className="ha-event-booking-guest-count">
            <Users size={14} />
            {formatNumber(row.expectedGuests)} guests
          </span>
        </>
      ),
    },
    {
      key: "eventDate",
      label: "Event schedule",
      render: (row) => (
        <BookingScheduleCell booking={row} now={now} />
      ),
    },
    {
      key: "reservedFrom",
      label: "Reserved operating period",
      render: (row) => (
        <div className="ha-event-booking-reserved-cell">

          <div>
            <span>From</span>
            <strong>
              {formatEventScheduleDateTime(row.reservedFrom)}
            </strong>
          </div>

          <div>
            <span>Until</span>
            <strong>
              {formatEventScheduleDateTime(row.reservedUntil)}
            </strong>
          </div>

        </div>
      ),
    },
    {
      key: "agreedAmount",
      label: "Agreed amount",
      render: (row) => (
        <strong className="ha-money-cell">
          {formatMoney(row.agreedAmount)}
        </strong>
      ),
    },
    {
      key: "assignedTo",
      label: "Coordinator",
      render: (row) => (
        <span
          className={
            row.assignedTo
              ? "ha-table-primary"
              : "ha-muted"
          }
        >
          {row.assignedTo || "Unassigned"}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (row) => (
        <AdminStatusBadge status={row.status} />
      ),
    },
    {
      key: "actions",
      label: "Manage",
      render: (row) => (
        <button
          type="button"
          className="ha-icon-button"
          title="Manage event booking"
          aria-label={`Manage event booking for ${row.contactName}`}
          onClick={() => openBooking(row._id)}
        >
          <Eye size={17} />
        </button>
      ),
    },
  ];

  // -------------------------------------------------------
  // REGISTER INTERFACE
  // -------------------------------------------------------

  return (
    <div className="ha-dining-register ha-event-booking-register">

      <AdminNotice message={notice} />

      <AdminPanel
        title="Event booking register"
        description="Manage confirmed events, venue reservation periods and operational coordination."
        actions={
          <button
            type="button"
            className="ha-button"
            onClick={() => {
              setNotice("");
              setPickerOpen(true);
            }}
          >
            <Plus size={18} />
            New event booking
          </button>
        }
      >

        {/* REGISTER FILTERS */}

        <AdminToolbar
          loading={bookings.loading}
          onRefresh={refreshAll}
        >
          <AdminSearch
            value={filters.search}
            placeholder="Search booking or guest…"
            onChange={(value) =>
              filters.setSearch(value.slice(0, 100))
            }
          />

          <AdminFilter
            label="Booking status"
            value={filters.filters.status}
            options={EVENT_BOOKING_STATUSES}
            allLabel="All statuses"
            onChange={(value) =>
              filters.updateFilter("status", value)
            }
          />

          <AdminFilter
            label="Event space"
            value={filters.filters.eventSpace}
            options={spaces.map((space) => ({
              value: space._id,
              label: space.name,
            }))}
            allLabel="All event spaces"
            onChange={(value) =>
              filters.updateFilter("eventSpace", value)
            }
          />

          <label className="ha-filter ha-event-date-filter">
            <span>Event date</span>

            <input
              type="date"
              aria-label="Filter by event date"
              value={filters.filters.date}
              onChange={(event) =>
                filters.updateFilter(
                  "date",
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

        </AdminToolbar>

        {/* BOOKING RECORDS */}

        <AdminDataTable
          columns={columns}
          rows={bookings.data || []}
          loading={
            bookings.loading ||
            filters.isSearching
          }
          error={bookings.error}
          onRetry={bookings.refresh}
          emptyTitle="No event bookings found"
          emptyDescription="Confirmed event bookings will appear here after an accepted quotation is converted into a scheduled event."
        />

        {/* PAGINATION */}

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
                filters.changeLimit(Number(value));
              }
            }}
          />

          <AdminPagination
            pagination={bookings.pagination}
            onChange={filters.setPage}
            disabled={
              bookings.loading ||
              filters.isSearching
            }
          />

        </div>

      </AdminPanel>

      {/* OPERATIONAL GUIDANCE */}

      <div className="ha-event-booking-register-notes">

        <div>
          <CalendarDays size={18} strokeWidth={1.7} />

          <p>
            Event bookings are listed in chronological
            schedule order.
          </p>
        </div>

        <div>
          <Clock3 size={18} strokeWidth={1.7} />

          <p>
            Reserved venue periods include setup and teardown.
            All scheduling uses Sri Lankan hotel time.
          </p>
        </div>

      </div>

      {/* ACCEPTED QUOTATION SELECTION */}

      {pickerOpen && (
        <AcceptedQuotationPicker
          onClose={() => setPickerOpen(false)}
          onSelect={selectQuotation}
        />
      )}

      {/* BOOKING CREATION */}

      {quotationId && (
        <EventBookingCreateModal
          key={quotationId}
          quotationId={quotationId}
          onClose={() => setQuotationId(null)}
          onCreated={bookingCreated}
        />
      )}

      {/* BOOKING MANAGEMENT */}

      {selectedId && (
        <EventBookingDetailModal
          key={selectedId}
          bookingId={selectedId}
          onClose={() => setSelectedId(null)}
          onSaved={bookingSaved}
        />
      )}

    </div>
  );
}