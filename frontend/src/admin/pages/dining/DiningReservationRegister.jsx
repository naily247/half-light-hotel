import { useState } from "react";

import {
    Eye,
    CalendarDays,
    Plus,
} from "lucide-react";

import {
    useAdminQuery,
} from "../../hooks/useAdminQuery.js";

import {
    useAdminFilters,
} from "../../hooks/useAdminFilters.js";

import {
    AdminPanel,
    AdminDataTable,
    AdminPagination,
    AdminStatusBadge,
    AdminNotice,
} from "../../components/ui/AdminUI.jsx";

import {
    AdminSearch,
    AdminFilter,
    AdminToolbar,
} from "../../components/ui/AdminWorkspace.jsx";

import {
    formatDate,
    formatDateTime,
} from "../../utils/adminFormatters.js";

import DiningReservationModal from
    "./DiningReservationModal.jsx";

import DiningCreateModal from
    "./DiningCreateModal.jsx";

const INITIAL_FILTERS = {
    venue: "",
    status: "",
    date: "",
};

const STATUSES = [
    "Pending",
    "Confirmed",
    "Completed",
    "Cancelled",
    "Expired",
    "No Show",
];

export default function DiningReservationRegister({
    venues = [],
    onChanged,
}) {
    const [selectedId, setSelectedId] =
        useState(null);

    const [createOpen, setCreateOpen] =
        useState(false);

    const [notice, setNotice] =
        useState("");

    const filters = useAdminFilters({
        initialFilters: INITIAL_FILTERS,
        initialLimit: 15,
    });

    const reservations = useAdminQuery(
        "/dining/reservations",
        filters.query
    );

    function refreshAll() {
        reservations.refresh();
        onChanged?.();
    }

    function saved(message) {
        setNotice(message);
        refreshAll();
    }

    function created(reservation) {
        setCreateOpen(false);

        setNotice(
            `Dining reservation ${reservation.reservationReference} created successfully.`
        );

        filters.resetFilters();

        refreshAll();

        setSelectedId(reservation._id);
    }

    function openReservation(id) {
        setNotice("");
        setSelectedId(id);
    }

    const columns = [
        {
            key: "reservationReference",
            label: "Reservation",

            render: (row) => (
                <>
                    <button
                        type="button"
                        className="ha-record-link ha-dining-reference"
                        title={row.reservationReference}
                        onClick={() => openReservation(row._id)}
                    >
                        {row.reservationReference || "Legacy record"}
                    </button>

                    <span className="ha-table-secondary">
                        {formatDateTime(row.createdAt)}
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
            key: "venue",
            label: "Dining venue",

            render: (row) => (
                <>
                    <span className="ha-table-primary">
                        {row.venue?.name || "Unallocated"}
                    </span>

                    <span className="ha-table-secondary">
                        {row.table?.tableNumber
                            ? `Table ${row.table.tableNumber}`
                            : "No table allocated"}
                    </span>
                </>
            ),
        },

        {
            key: "reservationDate",
            label: "Date / time",

            render: (row) => (
                <>
                    <span className="ha-table-primary">
                        {formatDate(row.reservationDate)}
                    </span>

                    <span className="ha-table-secondary">
                        {row.reservationTime}
                    </span>
                </>
            ),
        },

        {
            key: "guests",
            label: "Guests",

            render: (row) => row.guests,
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
            label: "Details",

            render: (row) => (
                <button
                    type="button"
                    className="ha-icon-button"
                    title="View dining reservation"
                    aria-label={`View reservation for ${row.guestName}`}
                    onClick={() => openReservation(row._id)}
                >
                    <Eye size={17} />
                </button>
            ),
        },
    ];

    return (
        <div className="ha-dining-register">
            <AdminNotice message={notice} />

            <AdminPanel
                title="Dining reservation register"
                description="Review guest reservations and manage table allocation."
                actions={
                    <button
                        type="button"
                        className="ha-button"
                        disabled={
                            !venues.some(
                                (venue) =>
                                    venue.isActive &&
                                    venue.acceptsReservations
                            )
                        }
                        onClick={() => {
                            setNotice("");
                            setCreateOpen(true);
                        }}
                    >
                        <Plus size={18} />

                        New reservation
                    </button>
                }
            >
                <AdminToolbar
                    onRefresh={refreshAll}
                    loading={reservations.loading}
                >
                    <AdminSearch
                        value={filters.search}
                        placeholder="Search guest, email, reference…"
                        onChange={(value) =>
                            filters.setSearch(value.slice(0, 100))
                        }
                    />

                    <AdminFilter
                        label="Dining venue"
                        value={filters.filters.venue}
                        allLabel="All venues"
                        options={venues.map((venue) => ({
                            value: venue._id,
                            label: venue.name,
                        }))}
                        onChange={(value) =>
                            filters.updateFilter("venue", value)
                        }
                    />

                    <AdminFilter
                        label="Reservation status"
                        value={filters.filters.status}
                        allLabel="All statuses"
                        options={STATUSES}
                        onChange={(value) =>
                            filters.updateFilter("status", value)
                        }
                    />

                    <label className="ha-filter ha-dining-date-filter">
                        <span>Reservation date</span>

                        <input
                            type="date"
                            value={filters.filters.date}
                            onChange={(event) =>
                                filters.updateFilter(
                                    "date",
                                    event.target.value
                                )
                            }
                        />
                    </label>
                </AdminToolbar>

                <div className="ha-dining-filter-summary">
                    <CalendarDays size={17} />

                    <span>
                        {filters.filters.date
                            ? `Reservations for ${formatDate(
                                filters.filters.date
                            )}`
                            : "Reservations across all dates"}
                    </span>

                    <button
                        type="button"
                        className="ha-button ha-button--secondary"
                        onClick={filters.resetFilters}
                    >
                        Clear filters
                    </button>
                </div>

                <AdminDataTable
                    columns={columns}
                    rows={reservations.data || []}
                    loading={
                        reservations.loading ||
                        filters.isSearching
                    }
                    error={reservations.error}
                    onRetry={reservations.refresh}
                    emptyTitle="No dining reservations found"
                    emptyDescription="Guest dining reservations will appear here. Try adjusting the filters if necessary."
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
                        ]}
                        onChange={(value) => {
                            if (value) filters.changeLimit(value);
                        }}
                    />

                    <AdminPagination
                        pagination={reservations.pagination}
                        onChange={filters.setPage}
                        disabled={
                            reservations.loading ||
                            filters.isSearching
                        }
                    />
                </div>
            </AdminPanel>

            <p className="ha-muted ha-small-text">
                Table assignments are subject to server-side
                availability and capacity validation.
                Reservation records are retained for operational history.
            </p>

            {createOpen && (
                <DiningCreateModal
                    venues={venues}
                    onClose={() => setCreateOpen(false)}
                    onCreated={created}
                />
            )}
            {selectedId && (
                <DiningReservationModal
                    key={selectedId}
                    reservationId={selectedId}
                    venues={venues}
                    onClose={() => setSelectedId(null)}
                    onSaved={saved}
                />
            )}
        </div>
    );
}