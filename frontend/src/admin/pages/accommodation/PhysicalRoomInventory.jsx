import {
  useState,
} from "react";

import {
  BedDouble,
  Layers3,
  Wrench,
  Sparkles,
  ArrowUpRight,
  Plus,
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
  AdminPanel,
  AdminLoading,
  AdminError,
  AdminEmpty,
  AdminNotice,
  AdminPagination,
  AdminStatusBadge,
} from "../../components/ui/AdminUI.jsx";

import {
  AdminSearch,
  AdminFilter,
  AdminToolbar,
} from "../../components/ui/AdminWorkspace.jsx";

import RoomEditModal from
  "./RoomEditModal.jsx";

// ---------------------------------------------------------
// FILTER CONFIGURATION
// ---------------------------------------------------------

const INITIAL_FILTERS = {
  roomType: "",
  floor: "",
  status: "",
  housekeepingStatus: "",
};

const STATUS_OPTIONS = [
  {
    value: "Available",
    label: "Operational",
  },

  {
    value: "Maintenance",
    label: "Maintenance",
  },

  {
    value: "Inactive",
    label: "Inactive",
  },
];

const HOUSEKEEPING_OPTIONS = [
  "Clean",
  "Dirty",
  "Cleaning",
  "Inspection Required",
];

const FLOOR_OPTIONS =
  Array.from(
    { length: 101 },
    (_, floor) => ({
      value: String(floor),

      label:
        floor === 0
          ? "Ground floor"
          : `Floor ${floor}`,
    })
  );

// ---------------------------------------------------------
// ROOM CARD
// ---------------------------------------------------------

function RoomCard({
  room,
  onOpen,
}) {
  const isOperational =
    room.status === "Available";

  const condition =
    room.status === "Maintenance"

      ? "maintenance"

      : room.status === "Inactive"

        ? "inactive"

        : room.housekeepingStatus === "Clean"

          ? "ready"

          : "attention";

  return (
    <button
      type="button"

      className={[
        "ha-room-card",
        `ha-room-card--${condition}`,
      ].join(" ")}

      onClick={() => onOpen(room)}

      aria-label={
        `Manage room ${room.roomNumber}`
      }
    >

      {/* ROOM IDENTITY */}

      <div className="ha-room-card-top">

        <div className="ha-room-card-icon">
          {room.status === "Maintenance"

            ? <Wrench size={21} strokeWidth={1.6} />

            : <BedDouble size={21} strokeWidth={1.6} />}
        </div>

        <ArrowUpRight
          size={17}

          className="ha-room-card-arrow"
        />
      </div>

      <div className="ha-room-card-name">

        <small>
          Room
        </small>

        <strong>
          {room.roomNumber}
        </strong>

        <span>
          {room.roomType?.name ||
            "Room category unavailable"}
        </span>

      </div>

      {/* ROOM CONDITION */}

      <div className="ha-room-card-condition">

        <div>
          <span className="ha-room-condition-label">
            <BedDouble size={14} />

            Inventory
          </span>

          <AdminStatusBadge
            status={room.status}

            label={
              isOperational
                ? "Operational"
                : room.status
            }
          />
        </div>

        <div>
          <span className="ha-room-condition-label">
            <Sparkles size={14} />

            Readiness
          </span>

          <AdminStatusBadge
            status={room.housekeepingStatus}
          />
        </div>

      </div>

    </button>
  );
}

// ---------------------------------------------------------
// FLOOR GROUPING
// ---------------------------------------------------------

function groupByFloor(rooms) {
  const groups = new Map();

  for (const room of rooms) {
    const floor =
      room.floor ?? 0;

    if (!groups.has(floor)) {
      groups.set(floor, []);
    }

    groups.get(floor).push(room);
  }

  return [...groups.entries()]
    .sort(([first], [second]) =>
      first - second
    );
}

// ---------------------------------------------------------
// PHYSICAL INVENTORY
// ---------------------------------------------------------

export default function PhysicalRoomInventory({
  roomTypes = [],
  onInventoryChange,
}) {
  const [selectedRoom, setSelectedRoom] =
    useState(null);

  const [createOpen, setCreateOpen] =
    useState(false);

  const [notice, setNotice] =
    useState("");

  const filters =
    useAdminFilters({
      initialFilters: INITIAL_FILTERS,

      initialLimit: 50,
    });

  const inventory =
    useAdminQuery(
      API.rooms,

      filters.query
    );

  const floorGroups =
    groupByFloor(
      inventory.data || []
    );

  function saved(message) {
    setNotice(message);

    inventory.refresh();

    onInventoryChange();
  }

  function openRoom(room) {
    setNotice("");

    setSelectedRoom(room);
  }

  function closeModal() {
    setSelectedRoom(null);

    setCreateOpen(false);
  }

  return (
    <div className="ha-room-inventory">

      <AdminNotice message={notice} />

      <AdminPanel
        title="Physical inventory"

        description="Manage individual rooms by floor and operational condition."

        actions={
          <button
            type="button"

            className="ha-button"

            disabled={
              !roomTypes.some(
                (item) => item.isActive
              )
            }

            onClick={() => {
              setNotice("");

              setCreateOpen(true);
            }}
          >
            <Plus size={18} />

            Add room
          </button>
        }
      >

        {/* FILTERS */}

        <AdminToolbar
          onRefresh={inventory.refresh}

          loading={inventory.loading}
        >
          <AdminSearch
            value={filters.search}

            onChange={filters.setSearch}

            placeholder="Find room number…"
          />

          <AdminFilter
            label="Room category"

            value={filters.filters.roomType}

            options={
              roomTypes.map(
                (item) => ({
                  value: item._id,
                  label: item.name,
                })
              )
            }

            allLabel="All categories"

            onChange={(value) =>
              filters.updateFilter(
                "roomType",
                value
              )
            }
          />

          <AdminFilter
            label="Floor"

            value={filters.filters.floor}

            options={FLOOR_OPTIONS}

            allLabel="All floors"

            onChange={(value) =>
              filters.updateFilter(
                "floor",
                value
              )
            }
          />

          <AdminFilter
            label="Inventory status"

            value={filters.filters.status}

            options={STATUS_OPTIONS}

            allLabel="All statuses"

            onChange={(value) =>
              filters.updateFilter(
                "status",
                value
              )
            }
          />

          <AdminFilter
            label="Housekeeping"

            value={
              filters.filters.housekeepingStatus
            }

            options={HOUSEKEEPING_OPTIONS}

            allLabel="All conditions"

            onChange={(value) =>
              filters.updateFilter(
                "housekeepingStatus",
                value
              )
            }
          />

        </AdminToolbar>

        <div className="ha-room-inventory-controls">

          <div className="ha-room-legend">

            <span>
              <i className="ha-room-legend--ready" />

              Clean / operational
            </span>

            <span>
              <i className="ha-room-legend--attention" />

              Requires attention
            </span>

            <span>
              <i className="ha-room-legend--maintenance" />

              Maintenance
            </span>

            <span>
              <i className="ha-room-legend--inactive" />

              Inactive
            </span>

          </div>

          <button
            type="button"

            className="ha-button ha-button--secondary"

            onClick={filters.resetFilters}
          >
            Clear filters
          </button>

        </div>

        {/* INVENTORY CONTENT */}

        {inventory.loading ||
        filters.isSearching ? (

          <AdminLoading
            text="Loading room inventory…"
          />

        ) : inventory.error ? (

          <AdminError
            message={inventory.error}

            onRetry={inventory.refresh}
          />

        ) : !floorGroups.length ? (

          <AdminEmpty
            title="No rooms found"

            description="Adjust the filters or register a physical room."
          />

        ) : (

          <div className="ha-floor-groups">

            {floorGroups.map(
              ([floor, rooms]) => (
                <section
                  key={floor}

                  className="ha-floor-group"
                >

                  <div className="ha-floor-heading">
                    <div>
                      <Layers3
                        size={19}

                        strokeWidth={1.7}
                      />

                      <h3>
                        {floor === 0
                          ? "Ground floor"
                          : `Floor ${floor}`}
                      </h3>
                    </div>

                    <span>
                      {rooms.length}{" "}
                      room{rooms.length === 1 ? "" : "s"}
                      {" shown"}
                    </span>
                  </div>

                  <div className="ha-room-grid">

                    {rooms.map(
                      (room) => (
                        <RoomCard
                          key={room._id}

                          room={room}

                          onOpen={openRoom}
                        />
                      )
                    )}

                  </div>

                </section>
              )
            )}

          </div>

        )}

        <AdminPagination
          pagination={inventory.pagination}

          onChange={filters.setPage}

          disabled={
            inventory.loading ||
            filters.isSearching
          }
        />

      </AdminPanel>

      <p className="ha-muted ha-small-text">
        Operational inventory is not the same as
        vacant inventory. Check reservation
        availability separately before allocating
        rooms to guests.
      </p>

      {(selectedRoom || createOpen) && (
        <RoomEditModal
          key={
            selectedRoom?._id ||
            "new-room"
          }

          room={selectedRoom}

          roomTypes={roomTypes}

          onClose={closeModal}

          onSaved={saved}
        />
      )}

    </div>
  );
}