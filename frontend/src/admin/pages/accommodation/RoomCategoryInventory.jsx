import {
  useState,
} from "react";

import {
  BedDouble,
  Users,
  Maximize,
  SquarePen,
  Plus,
  Star,
  Waves,
  DoorOpen,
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

import {
  formatMoney,
  formatNumber,
} from "../../utils/adminFormatters.js";

import RoomTypeEditModal from
  "./RoomTypeEditModal.jsx";

// ---------------------------------------------------------
// ROOM CATEGORY CARD
// ---------------------------------------------------------

function CategoryCard({
  roomType,
  onOpen,
}) {
  const amenities =
    roomType.amenities || [];

  const visibleAmenities =
    amenities.slice(0, 4);

  const remainingAmenities =
    Math.max(
      0,
      amenities.length -
      visibleAmenities.length
    );

  return (
    <article
      className={[
        "ha-category-card",

        !roomType.isActive

          ? "ha-category-card--inactive"

          : "",
      ].join(" ")}
    >

      {/* CATEGORY STATUS */}

      <div className="ha-category-card-top">

        <div className="ha-category-card-icon">
          <BedDouble
            size={25}

            strokeWidth={1.5}
          />
        </div>

        <div className="ha-category-card-badges">

          {roomType.featured && (
            <span className="ha-featured-label">

              <Star size={13} />

              Featured

            </span>
          )}

          <AdminStatusBadge
            status={
              roomType.isActive

                ? "Active"

                : "Inactive"
            }
          />

        </div>

      </div>

      {/* CATEGORY NAME */}

      <div className="ha-category-identity">

        <h3>{roomType.name}</h3>

        <span>
          {roomType.slug}
        </span>

      </div>

      {/* NIGHTLY RATE */}

      <div className="ha-category-rate">

        <span>Nightly rate</span>

        <div>
          <strong>
            {formatMoney(
              roomType.pricePerNight
            )}
          </strong>

          <small>/ night</small>
        </div>

      </div>

      {/* ACCOMMODATION SPECIFICATIONS */}

      <div className="ha-category-specifications">

        <div>
          <Users size={17} />

          <span>
            {formatNumber(roomType.capacity)}

            {" guests"}
          </span>
        </div>

        <div>
          <Maximize size={17} />

          <span>
            {roomType.roomSize ?? "—"}

            {" m²"}
          </span>
        </div>

        <div>
          <BedDouble size={17} />

          <span>
            {roomType.bedType || "—"}
          </span>
        </div>

        <div>
          <Waves size={17} />

          <span>
            {roomType.view ||
              "View not specified"}
          </span>
        </div>

        {roomType.hasBalcony && (
          <div>
            <DoorOpen size={17} />

            <span>Private balcony</span>
          </div>
        )}

      </div>

      {/* AMENITIES */}

      <div className="ha-category-amenities">

        <span className="ha-category-amenities-label">
          Included amenities
        </span>

        <div className="ha-amenity-tags">

          {visibleAmenities.map(
            (amenity) => (
              <span key={amenity}>
                {amenity}
              </span>
            )
          )}

          {remainingAmenities > 0 && (
            <span>
              +{remainingAmenities} more
            </span>
          )}

          {!amenities.length && (
            <span>
              No amenities recorded
            </span>
          )}

        </div>

      </div>

      {/* CATEGORY MANAGEMENT */}

      <div className="ha-category-card-footer">

        <button
          type="button"

          className="ha-button ha-button--secondary"

          onClick={() =>
            onOpen(roomType)
          }
        >
          <SquarePen size={16} />

          Manage category

          <ArrowUpRight
            size={16}

            className="ha-category-action-arrow"
          />
        </button>

      </div>

    </article>
  );
}

// ---------------------------------------------------------
// CATEGORY INVENTORY
// ---------------------------------------------------------

export default function RoomCategoryInventory({
  categories,
  onInventoryChange,
}) {
  const [selected, setSelected] =
    useState(null);

  const [createOpen, setCreateOpen] =
    useState(false);

  const [search, setSearch] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("");

  const [notice, setNotice] =
    useState("");

  const roomTypes =
    categories.data || [];

  const filtered =
    roomTypes.filter(
      (roomType) => {
        const matchesSearch =
          [
            roomType.name,
            roomType.slug,
            roomType.bedType,
            roomType.view,
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase()
            .includes(
              search.trim().toLowerCase()
            );

        const matchesStatus =
          !statusFilter ||

          (
            statusFilter === "active" &&
            roomType.isActive
          ) ||

          (
            statusFilter === "inactive" &&
            !roomType.isActive
          );

        return (
          matchesSearch &&
          matchesStatus
        );
      }
    );

  function closeModal() {
    setSelected(null);

    setCreateOpen(false);
  }

  function saved(message) {
    setNotice(message);

    categories.refresh();

    onInventoryChange();
  }

  return (
    <div className="ha-category-inventory">

      <AdminNotice
        message={notice}
      />

      <AdminPanel
        title="Room categories"

        description="Manage accommodation specifications, rates and booking eligibility."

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

            Add category
          </button>
        }
      >

        <AdminToolbar
          onRefresh={categories.refresh}

          loading={categories.loading}
        >

          <AdminSearch
            value={search}

            onChange={setSearch}

            placeholder="Find category…"
          />

          <AdminFilter
            label="Category status"

            value={statusFilter}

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

            allLabel="All categories"

            onChange={setStatusFilter}
          />

        </AdminToolbar>

        {/* CATEGORY COUNT */}

        <div className="ha-category-result-count">

          <span>
            {filtered.length}

            {" of "}

            {roomTypes.length}

            {" categories"}
          </span>

          {(search || statusFilter) && (
            <button
              type="button"

              className="ha-record-link"

              onClick={() => {
                setSearch("");

                setStatusFilter("");
              }}
            >
              Clear filters
            </button>
          )}

        </div>

        {/* CATEGORY COLLECTION */}

        {categories.loading ? (

          <AdminLoading
            text="Loading room categories…"
          />

        ) : categories.error ? (

          <AdminError
            message={categories.error}

            onRetry={categories.refresh}
          />

        ) : !filtered.length ? (

          <AdminEmpty
            title="No categories found"

            description="Adjust your filters or add an accommodation category."
          />

        ) : (

          <div className="ha-category-grid">

            {filtered.map(
              (roomType) => (
                <CategoryCard
                  key={roomType._id}

                  roomType={roomType}

                  onOpen={(item) => {
                    setNotice("");

                    setSelected(item);
                  }}
                />
              )
            )}

          </div>

        )}

      </AdminPanel>

      <p className="ha-muted ha-small-text">
        Category rates are applied to new reservations.
        Existing agreed booking prices are preserved.
      </p>

      {(selected || createOpen) && (
        <RoomTypeEditModal
          key={
            selected?._id ||
            "new-category"
          }

          roomType={selected}

          onClose={closeModal}

          onSaved={saved}
        />
      )}

    </div>
  );
}