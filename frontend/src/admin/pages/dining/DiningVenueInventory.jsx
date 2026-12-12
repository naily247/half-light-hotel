import { useState } from "react";

import {
  Utensils,
  Clock3,
  CalendarDays,
  Plus,
  SquarePen,
  ArrowUpRight,
} from "lucide-react";

import {
  AdminPanel,
  AdminLoading,
  AdminError,
  AdminEmpty,
  AdminNotice,
  AdminStatusBadge,
} from "../../components/ui/AdminUI.jsx";

import {
  AdminSearch,
  AdminFilter,
  AdminToolbar,
} from "../../components/ui/AdminWorkspace.jsx";

import DiningVenueModal from "./DiningVenueModal.jsx";

const DAYS = [
  "Sun",
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
];

function VenueCard({
  venue,
  onManage,
  onViewTables,
}) {
  return (
    <article className="ha-category-card ha-dining-venue-card">
      <div className="ha-category-card-top">
        <div className="ha-category-card-icon">
          <Utensils size={24} strokeWidth={1.5} />
        </div>

        <AdminStatusBadge
          status={
            venue.isActive
              ? "Active"
              : "Inactive"
          }
        />
      </div>

      <div className="ha-category-identity">
        <h3>{venue.name}</h3>

        <span>{venue.category}</span>
      </div>

      <p className="ha-venue-description">
        {venue.description}
      </p>

      <div className="ha-venue-hours">
        <Clock3 size={20} strokeWidth={1.6} />

        <div>
          <span>Operating hours</span>
          <strong>
            {venue.openingTime} — {venue.closingTime}
          </strong>
        </div>
      </div>

      <div className="ha-venue-day-strip">
        {DAYS.map((day, index) => (
          <span
            key={day}
            className={
              venue.operatingDays?.includes(index)
                ? "ha-venue-day--open"
                : ""
            }
          >
            {day}
          </span>
        ))}
      </div>

      <div className="ha-venue-reservation-info">
        <div>
          <CalendarDays size={17} />

          <span>
            {venue.reservationDuration} min / booking
          </span>
        </div>

        <AdminStatusBadge
          status={
            venue.isActive &&
            venue.acceptsReservations
              ? "Active"
              : "Inactive"
          }
          label={
            venue.isActive &&
            venue.acceptsReservations
              ? "Reservations open"
              : "Reservations closed"
          }
        />
      </div>

      <div className="ha-venue-card-actions">
        <button
          type="button"
          className="ha-button ha-button--secondary"
          onClick={() => onManage(venue)}
        >
          <SquarePen size={16} />
          Manage venue
        </button>

        <button
          type="button"
          className="ha-button ha-button--secondary"
          onClick={() => onViewTables(venue._id)}
        >
          Tables
          <ArrowUpRight size={16} />
        </button>
      </div>
    </article>
  );
}

export default function DiningVenueInventory({
  venues,
  onChanged,
  onViewTables,
}) {
  const [selected, setSelected] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [notice, setNotice] = useState("");

  const records = venues.data || [];

  const filtered = records.filter((venue) => {
    const matchesSearch = [
      venue.name,
      venue.slug,
      venue.category,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(search.trim().toLowerCase());

    const matchesStatus =
      !status ||
      (
        status === "active" &&
        venue.isActive
      ) ||
      (
        status === "inactive" &&
        !venue.isActive
      );

    return matchesSearch && matchesStatus;
  });

  function refreshAll() {
    venues.refresh();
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
        title="Dining venues"
        description="Manage venue operations and reservation eligibility."
        actions={
          <button
            type="button"
            className="ha-button"
            onClick={() => {
              setNotice("");
              setCreateOpen(true);
            }}
          >
            <Plus size={18} />
            Add venue
          </button>
        }
      >
        <AdminToolbar
          onRefresh={refreshAll}
          loading={venues.loading}
        >
          <AdminSearch
            value={search}
            onChange={setSearch}
            placeholder="Find dining venue…"
          />

          <AdminFilter
            label="Venue status"
            value={status}
            allLabel="All venues"
            options={[
              {
                value: "active",
                label: "Active",
              },
              {
                value: "inactive",
                label: "Inactive",
              },
            ]}
            onChange={setStatus}
          />

          {(search || status) && (
            <button
              type="button"
              className="ha-button ha-button--secondary"
              onClick={() => {
                setSearch("");
                setStatus("");
              }}
            >
              Clear filters
            </button>
          )}
        </AdminToolbar>

        <div className="ha-category-result-count">
          {filtered.length} of {records.length} venues
        </div>

        {venues.loading ? (
          <AdminLoading text="Loading dining venues…" />
        ) : venues.error ? (
          <AdminError
            message={venues.error}
            onRetry={refreshAll}
          />
        ) : !filtered.length ? (
          <AdminEmpty
            title="No dining venues found"
            description="Adjust the filters or create a dining venue."
          />
        ) : (
          <div className="ha-dining-venue-grid">
            {filtered.map((venue) => (
              <VenueCard
                key={venue._id}
                venue={venue}
                onManage={(item) => {
                  setNotice("");
                  setSelected(item);
                }}
                onViewTables={onViewTables}
              />
            ))}
          </div>
        )}
      </AdminPanel>

      {(selected || createOpen) && (
        <DiningVenueModal
          key={selected?._id || "new-venue"}
          venue={selected}
          onClose={closeModal}
          onSaved={saved}
        />
      )}
    </div>
  );
}