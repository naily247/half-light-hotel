import { useState } from "react";

import {
  Plus,
  ArrowUpRight,
  Users,
  Utensils,
  MapPin,
} from "lucide-react";

import {
  useAdminQuery,
} from "../../hooks/useAdminQuery.js";

import {
  AdminPanel,
  AdminLoading,
  AdminError,
  AdminEmpty,
  AdminNotice,
  AdminPagination,
  AdminStatusBadge,
} from "../../components/ui/AdminUI.jsx";

import {
  AdminFilter,
  AdminToolbar,
} from "../../components/ui/AdminWorkspace.jsx";

import DiningTableModal from
  "./DiningTableModal.jsx";

// ---------------------------------------------------------
// SCHEMATIC TABLE DIAGRAM
// ---------------------------------------------------------

function TableDiagram({ capacity }) {
  const seats = Math.min(
    12,
    Math.max(1, Number(capacity) || 1)
  );

  const topSeats = Math.ceil(seats / 2);
  const bottomSeats = Math.floor(seats / 2);

  const top = Array.from(
    { length: topSeats },
    (_, index) => ({
      x: 19 + (index + 0.5) * (102 / topSeats),
      y: 11,
    })
  );

  const bottom = Array.from(
    { length: bottomSeats },
    (_, index) => ({
      x: 19 + (index + 0.5) * (102 / bottomSeats),
      y: 63,
    })
  );

  return (
    <svg
      viewBox="0 0 140 80"
      className="ha-table-diagram"
      aria-hidden="true"
    >
      <rect
        x="17"
        y="23"
        width="106"
        height="34"
        rx="8"
        className="ha-table-diagram-surface"
      />

      {[...top, ...bottom].map((seat, index) => (
        <rect
          key={index}
          x={seat.x - 6}
          y={seat.y}
          width="12"
          height="7"
          rx="2"
          className="ha-table-diagram-seat"
        />
      ))}

      <text
        x="70"
        y="44"
        textAnchor="middle"
        className="ha-table-diagram-number"
      >
        {seats}
      </text>
    </svg>
  );
}

// ---------------------------------------------------------
// TABLE CARD
// ---------------------------------------------------------

function TableCard({ table, onOpen }) {
  return (
    <button
      type="button"
      className={[
        "ha-room-card",
        "ha-dining-table-card",

        table.status === "Available"
          ? "ha-room-card--ready"
          : table.status === "Maintenance"
            ? "ha-room-card--maintenance"
            : "ha-room-card--inactive",
      ].join(" ")}
      onClick={() => onOpen(table)}
      aria-label={`Manage table ${table.tableNumber}`}
    >
      <div className="ha-room-card-top">
        <span className="ha-table-secondary">
          Dining table
        </span>

        <ArrowUpRight
          size={16}
          className="ha-room-card-arrow"
        />
      </div>

      <TableDiagram capacity={table.capacity} />

      <div className="ha-dining-table-identity">
        <strong>{table.tableNumber}</strong>

        <span>
          <Users size={14} />
          {table.capacity} seats
        </span>
      </div>

      {table.location && (
        <div className="ha-dining-table-location">
          <MapPin size={14} />
          {table.location}
        </div>
      )}

      <div className="ha-dining-table-status">
        <AdminStatusBadge
          status={table.status}
          label={
            table.status === "Available"
              ? "Operational"
              : table.status
          }
        />
      </div>
    </button>
  );
}

// ---------------------------------------------------------
// SELECTED VENUE INVENTORY
// ---------------------------------------------------------

function VenueTables({
  venue,
  onChanged,
}) {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");

  const [selected, setSelected] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [notice, setNotice] = useState("");

  const tables = useAdminQuery(
    `/dining/venues/${venue._id}/tables`,
    {
      page,
      limit: 24,
      status: status || undefined,
    }
  );

  function refreshAll() {
    tables.refresh();
    onChanged?.();
  }

  function saved(message) {
    setNotice(message);
    refreshAll();
  }

  function closeModal() {
    setSelected(null);
    setCreateOpen(false);
  }

  return (
    <div className="ha-dining-register">
      <AdminNotice message={notice} />

      <AdminPanel
        title={`${venue.name} — Tables`}
        description="Manage seating capacity and operational condition."
        actions={
          <button
            type="button"
            className="ha-button"
            disabled={!venue.isActive}
            onClick={() => {
              setNotice("");
              setCreateOpen(true);
            }}
          >
            <Plus size={18} />
            Add table
          </button>
        }
      >
        <AdminToolbar
          onRefresh={refreshAll}
          loading={tables.loading}
        >
          <AdminFilter
            label="Table status"
            value={status}
            allLabel="All tables"
            options={[
              {
                value: "Available",
                label: "Operational",
              },
              "Maintenance",
              "Inactive",
            ]}
            onChange={(value) => {
              setStatus(value);
              setPage(1);
            }}
          />
        </AdminToolbar>

        {tables.loading ? (
          <AdminLoading text="Loading table inventory…" />
        ) : tables.error ? (
          <AdminError
            message={tables.error}
            onRetry={refreshAll}
          />
        ) : !tables.data?.length ? (
          <AdminEmpty
            title="No tables found"
            description="Adjust the status filter or register a table."
          />
        ) : (
          <div className="ha-dining-table-grid">
            {tables.data.map((table) => (
              <TableCard
                key={table._id}
                table={table}
                onOpen={(item) => {
                  setNotice("");
                  setSelected(item);
                }}
              />
            ))}
          </div>
        )}

        <AdminPagination
          pagination={tables.pagination}
          disabled={tables.loading}
          onChange={setPage}
        />
      </AdminPanel>

      <p className="ha-muted ha-small-text">
        Operational status represents usable inventory,
        not availability at a particular dining time.
      </p>

      {(selected || createOpen) && (
        <DiningTableModal
          key={selected?._id || "new-table"}
          venue={venue}
          table={selected}
          onClose={closeModal}
          onSaved={saved}
        />
      )}
    </div>
  );
}

// ---------------------------------------------------------
// MAIN TABLE INVENTORY WORKSPACE
// ---------------------------------------------------------

export default function DiningTableInventory({
  venues = [],
  selectedVenueId,
  onSelectVenue,
  onChanged,
}) {
  const selectedVenue =
    venues.find(
      (venue) => venue._id === selectedVenueId
    ) ||
    venues.find(
      (venue) => venue.isActive
    ) ||
    venues[0];

  if (!selectedVenue) {
    return (
      <AdminPanel title="Table inventory">
        <AdminEmpty
          title="No dining venues available"
          description="Create a dining venue before adding its tables."
        />
      </AdminPanel>
    );
  }

  return (
    <div className="ha-dining-register">
      <AdminPanel
        title="Table inventory"
        description="Select the venue whose seating inventory you want to manage."
      >
        <div
          className="ha-dining-venue-selectors"
          role="group"
          aria-label="Select dining venue"
        >
          {venues.map((venue) => {
            const selected =
              selectedVenue._id === venue._id;

            return (
              <button
                key={venue._id}
                type="button"
                className={[
                  "ha-dining-venue-selector",
                  selected
                    ? "ha-dining-venue-selector--active"
                    : "",
                ].join(" ")}
                aria-pressed={selected}
                onClick={() =>
                  onSelectVenue(venue._id)
                }
              >
                <Utensils
                  size={19}
                  strokeWidth={1.7}
                />

                <span>
                  <strong>{venue.name}</strong>

                  <small>{venue.category}</small>
                </span>

                <ArrowUpRight size={15} />
              </button>
            );
          })}
        </div>
      </AdminPanel>

      <VenueTables
        key={selectedVenue._id}
        venue={selectedVenue}
        onChanged={onChanged}
      />
    </div>
  );
}