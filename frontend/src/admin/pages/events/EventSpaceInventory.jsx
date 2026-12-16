import { useState } from "react";

import {
  Plus, Building2, Users, MapPin,
  Ruler, Star, Settings2, CalendarCheck,
  ArrowRight, Image, CheckCircle2,
} from "lucide-react";

import {
  AdminPanel, AdminNotice, AdminStatusBadge,
  AdminLoading, AdminError, AdminEmpty,
} from "../../components/ui/AdminUI.jsx";

import {
  AdminToolbar, AdminSearch, AdminFilter,
} from "../../components/ui/AdminWorkspace.jsx";

import {
  formatMoney, formatNumber,
} from "../../utils/adminFormatters.js";

import EventSpaceEditModal from "./EventSpaceEditModal.jsx";
import EventSpaceAvailabilityModal from "./EventSpaceAvailabilityModal.jsx";

// ---------------------------------------------------------
// INVENTORY FILTERS
// ---------------------------------------------------------

const STATUS_OPTIONS = [
  { value: "active", label: "Active venues" },
  { value: "inactive", label: "Inactive venues" },
];

const FEATURED_OPTIONS = [
  { value: "featured", label: "Featured venues" },
  { value: "standard", label: "Standard venues" },
];

function getArray(value) {
  return Array.isArray(value) ? value : [];
}

function matchesSearch(space, search) {
  const query = search.trim().toLowerCase();

  if (!query) return true;

  const searchable = [
    space.name,
    space.slug,
    space.location,
    space.shortDescription,
    space.description,
    ...getArray(space.eventTypes),
    ...getArray(space.amenities),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return searchable.includes(query);
}

// ---------------------------------------------------------
// EVENT SPACE CARD
// ---------------------------------------------------------

function EventSpaceCard({
  space,
  onEdit,
  onCheckAvailability,
}) {
  const eventTypes = getArray(space.eventTypes);
  const amenities = getArray(space.amenities);
  const images = getArray(space.images);

  const visibleEventTypes = eventTypes.slice(0, 4);
  const visibleAmenities = amenities.slice(0, 4);

  const remainingEventTypes =
    eventTypes.length - visibleEventTypes.length;

  const remainingAmenities =
    amenities.length - visibleAmenities.length;

  return (
    <article
      className={[
        "ha-category-card",
        "ha-event-space-card",
        !space.isActive
          ? "ha-event-space-card--inactive"
          : "",
      ].join(" ")}
    >

      {/* VENUE IDENTITY */}

      <div className="ha-category-card-top">

        <div className="ha-category-card-icon ha-event-space-card-icon">
          <Building2 size={25} strokeWidth={1.5} />
        </div>

        <div className="ha-category-identity">
          <h3>{space.name}</h3>

          <span className="ha-event-space-slug">
            {space.slug}
          </span>
        </div>

        <div className="ha-event-space-card-status">
          <AdminStatusBadge
            status={space.isActive ? "Active" : "Inactive"}
          />

          {space.isFeatured && (
            <span className="ha-event-space-featured">
              <Star size={13} />
              Featured
            </span>
          )}
        </div>

      </div>

      {/* VENUE DESCRIPTION */}

      <p className="ha-venue-description">
        {space.shortDescription ||
          space.description ||
          "No venue description available."}
      </p>

      <div className="ha-event-space-location">
        <MapPin size={16} strokeWidth={1.7} />

        <span>
          {space.location || "Location not configured"}
        </span>
      </div>

      {/* VENUE METRICS */}

      <div className="ha-event-space-metrics">

        <div>
          <Users size={19} strokeWidth={1.6} />
          <span>Guest capacity</span>
          <strong>
            {formatNumber(space.capacity)}
          </strong>
        </div>

        <div>
          <Ruler size={19} strokeWidth={1.6} />
          <span>Venue area</span>
          <strong>
            {space.area > 0
              ? formatNumber(space.area)
              : "Not set"}
          </strong>
        </div>

        <div>
          <Image size={19} strokeWidth={1.6} />
          <span>Image references</span>
          <strong>
            {formatNumber(images.length)}
          </strong>
        </div>

      </div>

      {/* SUPPORTED EVENT TYPES */}

      <div className="ha-event-space-card-section">
        <h4>Supported event types</h4>

        {visibleEventTypes.length ? (
          <div className="ha-event-space-tags">

            {visibleEventTypes.map((item, index) => (
              <span key={`${item}-${index}`}>
                {item}
              </span>
            ))}

            {remainingEventTypes > 0 && (
              <span className="ha-event-space-more-tag">
                +{remainingEventTypes} more
              </span>
            )}

          </div>
        ) : (
          <p className="ha-muted ha-small-text">
            No event types configured.
          </p>
        )}
      </div>

      {/* FACILITIES & AMENITIES */}

      <div className="ha-event-space-card-section">
        <h4>Facilities & amenities</h4>

        {visibleAmenities.length ? (
          <div className="ha-event-space-amenities">

            {visibleAmenities.map((item, index) => (
              <span key={`${item}-${index}`}>
                <CheckCircle2 size={14} />
                {item}
              </span>
            ))}

            {remainingAmenities > 0 && (
              <span className="ha-muted">
                +{remainingAmenities} more
              </span>
            )}

          </div>
        ) : (
          <p className="ha-muted ha-small-text">
            No amenities configured.
          </p>
        )}
      </div>

      {/* COMMERCIAL INFORMATION */}

      <div className="ha-event-space-commercial">

        <div>
          <span>Indicative starting price</span>
          <strong>
            {space.startingPrice > 0
              ? formatMoney(space.startingPrice)
              : "Price on enquiry"}
          </strong>
        </div>

        <div className="ha-event-space-display-order">
          <span>Display order</span>
          <strong>
            {formatNumber(space.displayOrder ?? 0)}
          </strong>
        </div>

      </div>

      {/* VENUE ACTIONS */}

      <div className="ha-event-space-card-actions">

        <button
          type="button"
          className="ha-button ha-button--secondary"
          disabled={!space.isActive}
          onClick={() => onCheckAvailability(space)}
        >
          <CalendarCheck size={17} />
          Check availability
        </button>

        <button
          type="button"
          className="ha-button"
          onClick={() => onEdit(space)}
        >
          <Settings2 size={17} />
          Manage venue
          <ArrowRight size={15} />
        </button>

      </div>

    </article>
  );
}

// ---------------------------------------------------------
// MAIN EVENT SPACE INVENTORY
// ---------------------------------------------------------

export default function EventSpaceInventory({
  spaces,
  onChanged,
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [featuredFilter, setFeaturedFilter] = useState("");

  const [editorOpen, setEditorOpen] = useState(false);
  const [selectedSpace, setSelectedSpace] = useState(null);
  const [availabilitySpace, setAvailabilitySpace] =
    useState(null);

  const [notice, setNotice] = useState("");

  const records = getArray(spaces.data);

  const activeCount = records.filter(
    (space) => space.isActive
  ).length;

  const inactiveCount = records.length - activeCount;

  const featuredCount = records.filter(
    (space) => space.isFeatured && space.isActive
  ).length;

  const activeCapacity = records
    .filter((space) => space.isActive)
    .reduce(
      (total, space) =>
        total + Number(space.capacity || 0),
      0
    );

  const visibleRecords = records.filter((space) => {
    if (!matchesSearch(space, search)) {
      return false;
    }

    if (
      statusFilter === "active" &&
      !space.isActive
    ) {
      return false;
    }

    if (
      statusFilter === "inactive" &&
      space.isActive
    ) {
      return false;
    }

    if (
      featuredFilter === "featured" &&
      !space.isFeatured
    ) {
      return false;
    }

    if (
      featuredFilter === "standard" &&
      space.isFeatured
    ) {
      return false;
    }

    return true;
  });

  const filtersApplied =
    Boolean(search.trim()) ||
    Boolean(statusFilter) ||
    Boolean(featuredFilter);

  // -------------------------------------------------------
  // INVENTORY OPERATIONS
  // -------------------------------------------------------

  function clearFilters() {
    setSearch("");
    setStatusFilter("");
    setFeaturedFilter("");
  }

  function refreshAll() {
    spaces.refresh();
    onChanged?.();
  }

  function createSpace() {
    setNotice("");
    setSelectedSpace(null);
    setEditorOpen(true);
  }

  function editSpace(space) {
    setNotice("");
    setSelectedSpace(space);
    setEditorOpen(true);
  }

  function closeEditor() {
    setEditorOpen(false);
    setSelectedSpace(null);
  }

  function spaceSaved(space) {
    setNotice(
      selectedSpace
        ? `${space?.name || "Event space"} updated successfully.`
        : `${space?.name || "Event space"} created successfully.`
    );

    clearFilters();
    refreshAll();
  }

  function checkAvailability(space) {
    setAvailabilitySpace(space);
  }

  // -------------------------------------------------------
  // INVENTORY INTERFACE
  // -------------------------------------------------------

  return (
    <div className="ha-dining-register ha-event-space-inventory">

      <AdminNotice message={notice} />

      <AdminPanel
        title="Event space inventory"
        description="Manage venue configurations, guest capacity, commercial settings and event availability."
        actions={
          <button
            type="button"
            className="ha-button"
            onClick={createSpace}
          >
            <Plus size={18} />
            Add event space
          </button>
        }
      >

        {/* INVENTORY OVERVIEW */}

        {!spaces.loading && !spaces.error && (
          <div className="ha-event-space-inventory-summary">

            <div>
              <span>Active venues</span>
              <strong>{formatNumber(activeCount)}</strong>
            </div>

            <div>
              <span>Inactive venues</span>
              <strong>{formatNumber(inactiveCount)}</strong>
            </div>

            <div>
              <span>Active featured venues</span>
              <strong>{formatNumber(featuredCount)}</strong>
            </div>

            <div>
              <span>Combined active capacity</span>
              <strong>{formatNumber(activeCapacity)}</strong>
            </div>

          </div>
        )}

        {/* SEARCH AND FILTERS */}

        <AdminToolbar
          loading={spaces.loading}
          onRefresh={refreshAll}
        >

          <AdminSearch
            value={search}
            placeholder="Search venues or amenities…"
            onChange={(value) =>
              setSearch(value.slice(0, 100))
            }
          />

          <AdminFilter
            label="Venue status"
            value={statusFilter}
            options={STATUS_OPTIONS}
            allLabel="All statuses"
            onChange={setStatusFilter}
          />

          <AdminFilter
            label="Catalog visibility"
            value={featuredFilter}
            options={FEATURED_OPTIONS}
            allLabel="All venues"
            onChange={setFeaturedFilter}
          />

          {filtersApplied && (
            <button
              type="button"
              className="ha-button ha-button--secondary"
              onClick={clearFilters}
            >
              Clear filters
            </button>
          )}

        </AdminToolbar>

        {/* INVENTORY CONTENT */}

        {spaces.loading ? (
          <AdminLoading text="Loading event spaces…" />

        ) : spaces.error ? (
          <AdminError
            message={spaces.error}
            onRetry={spaces.refresh}
          />

        ) : visibleRecords.length ? (
          <>

            <div className="ha-event-space-result-count">
              Showing {visibleRecords.length} of{" "}
              {records.length} event spaces
            </div>

            <div className="ha-dining-venue-grid ha-event-space-grid">

              {visibleRecords.map((space) => (
                <EventSpaceCard
                  key={space._id}
                  space={space}
                  onEdit={editSpace}
                  onCheckAvailability={checkAvailability}
                />
              ))}

            </div>

          </>

        ) : (
          <AdminEmpty
            title={
              filtersApplied
                ? "No matching event spaces"
                : "No event spaces configured"
            }
            description={
              filtersApplied
                ? "Adjust the filters to find the event space you are looking for."
                : "Create an event space to configure venue arrangements and guest availability."
            }
          />
        )}

      </AdminPanel>

      <p className="ha-muted ha-small-text">
        Combined capacity represents the sum of individual
        active venue capacities. It does not guarantee
        simultaneous availability across all venues.
      </p>

      {/* EVENT SPACE EDITOR */}

      {editorOpen && (
        <EventSpaceEditModal
          key={selectedSpace?._id || "new-event-space"}
          space={selectedSpace}
          onClose={closeEditor}
          onSaved={spaceSaved}
        />
      )}

      {/* VENUE AVAILABILITY CHECKER */}

      {availabilitySpace && (
        <EventSpaceAvailabilityModal
          key={availabilitySpace._id}
          space={availabilitySpace}
          onClose={() => setAvailabilitySpace(null)}
        />
      )}

    </div>
  );
}