import { useState } from "react";

import {
  Waves,
  Flower2,
  Dumbbell,
  Users,
  Compass,
  ConciergeBell,
  Clock3,
  Info,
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

import FacilityEditModal from
  "./FacilityEditModal.jsx";

import {
  FACILITY_CATEGORIES,
} from "./serviceConstants.js";

// ---------------------------------------------------------
// FACILITY CATEGORY ICONS
// ---------------------------------------------------------

const CATEGORY_ICONS = {
  Wellness: Flower2,

  Recreation: Waves,

  Fitness: Dumbbell,

  Family: Users,

  Adventure: Compass,

  Other: ConciergeBell,
};

// ---------------------------------------------------------
// INDIVIDUAL FACILITY CARD
// ---------------------------------------------------------

function FacilityCard({
  facility,
  onManage,
}) {
  const Icon =
    CATEGORY_ICONS[facility.category] ||
    ConciergeBell;

  const acceptingRequests =
    facility.isActive &&
    facility.acceptsRequests;

  return (
    <article
      className={[
        "ha-category-card",
        "ha-facility-card",

        !facility.isActive
          ? "ha-category-card--inactive"
          : "",
      ].filter(Boolean).join(" ")}
    >

      {/* FACILITY STATUS */}

      <div className="ha-category-card-top">

        <div className="ha-facility-card-icon">
          <Icon
            size={27}

            strokeWidth={1.5}
          />
        </div>

        <AdminStatusBadge
          status={
            facility.isActive
              ? "Active"
              : "Inactive"
          }
        />

      </div>

      {/* FACILITY IDENTITY */}

      <div className="ha-category-identity">

        <h3>{facility.name}</h3>

        <span>
          {facility.category}
        </span>

      </div>

      {/* FACILITY DESCRIPTION */}

      <p
        className="ha-facility-description"
      >
        {facility.description}
      </p>

      {/* OPERATING HOURS */}

      <div className="ha-facility-hours">

        <Clock3
          size={20}

          strokeWidth={1.6}
        />

        <div>
          <span>
            Operating hours
          </span>

          <strong>
            {facility.operatingHours ||
              "Not specified"}
          </strong>
        </div>

      </div>

      {/* ACCESS INFORMATION */}

      <div className="ha-facility-access">

        <Info
          size={17}

          strokeWidth={1.7}
        />

        <div>

          <span>
            Guest access
          </span>

          <p>
            {facility.accessInformation ||
              "No additional access information recorded."}
          </p>

        </div>

      </div>

      {/* SERVICE REQUEST ELIGIBILITY */}

      <div className="ha-facility-request-status">

        <div>
          <ConciergeBell
            size={17}
          />

          <span>
            Service requests
          </span>
        </div>

        <AdminStatusBadge
          status={
            acceptingRequests
              ? "Active"
              : "Inactive"
          }

          label={
            acceptingRequests
              ? "Accepting requests"
              : "Disabled"
          }
        />

      </div>

      {/* FACILITY MANAGEMENT */}

      <div className="ha-category-card-footer">

        <button
          type="button"

          className="ha-button ha-button--secondary"

          onClick={() =>
            onManage(facility)
          }
        >
          <SquarePen size={16} />

          Manage facility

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
// FACILITY INVENTORY WORKSPACE
// ---------------------------------------------------------

export default function FacilityInventory({
  facilities,
  onChanged,
}) {
  const [selected, setSelected] =
    useState(null);

  const [createOpen, setCreateOpen] =
    useState(false);

  const [search, setSearch] =
    useState("");

  const [category, setCategory] =
    useState("");

  const [status, setStatus] =
    useState("");

  const [requestFilter, setRequestFilter] =
    useState("");

  const [notice, setNotice] =
    useState("");

  const records =
    facilities.data || [];

  // -------------------------------------------------------
  // FACILITY FILTERING
  // -------------------------------------------------------

  const filtered =
    records.filter((facility) => {
      const matchesSearch = [
        facility.name,
        facility.slug,
        facility.category,
        facility.description,
        facility.accessInformation,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(
          search.trim().toLowerCase()
        );

      const matchesCategory =
        !category ||
        facility.category === category;

      const matchesStatus =
        !status ||

        (
          status === "active" &&
          facility.isActive
        ) ||

        (
          status === "inactive" &&
          !facility.isActive
        );

      const canAcceptRequests =
        facility.isActive &&
        facility.acceptsRequests;

      const matchesRequestFilter =
        !requestFilter ||

        (
          requestFilter === "enabled" &&
          canAcceptRequests
        ) ||

        (
          requestFilter === "disabled" &&
          !canAcceptRequests
        );

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStatus &&
        matchesRequestFilter
      );
    });

  const hasFilters =
    Boolean(
      search ||
      category ||
      status ||
      requestFilter
    );

  // -------------------------------------------------------
  // WORKSPACE ACTIONS
  // -------------------------------------------------------

  function refreshAll() {
    facilities.refresh();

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

  function clearFilters() {
    setSearch("");
    setCategory("");
    setStatus("");
    setRequestFilter("");
  }

  function openFacility(facility) {
    setNotice("");

    setSelected(facility);
  }

  // -------------------------------------------------------
  // FACILITY INVENTORY INTERFACE
  // -------------------------------------------------------

  return (
    <div className="ha-dining-register ha-facility-inventory">

      <AdminNotice
        message={notice}
      />

      <AdminPanel
        title="Facilities management"

        description="Manage hotel facilities, guest access and service request eligibility."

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

            Add facility
          </button>
        }
      >

        {/* FACILITY FILTERS */}

        <AdminToolbar
          onRefresh={refreshAll}

          loading={facilities.loading}
        >

          <AdminSearch
            value={search}

            onChange={setSearch}

            placeholder="Find facility…"
          />

          <AdminFilter
            label="Facility category"

            value={category}

            options={FACILITY_CATEGORIES}

            allLabel="All categories"

            onChange={setCategory}
          />

          <AdminFilter
            label="Operational status"

            value={status}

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

            allLabel="All statuses"

            onChange={setStatus}
          />

          <AdminFilter
            label="Service requests"

            value={requestFilter}

            options={[
              {
                value: "enabled",

                label: "Accepting requests",
              },

              {
                value: "disabled",

                label: "Not accepting requests",
              },
            ]}

            allLabel="All facilities"

            onChange={setRequestFilter}
          />

        </AdminToolbar>

        {/* FILTER SUMMARY */}

        <div className="ha-category-result-count">

          <span>
            {facilities.loading
              ? "Loading facilities…"
              : `${filtered.length} of ${records.length} facilities`}
          </span>

          {hasFilters && (
            <button
              type="button"

              className="ha-button ha-button--secondary"

              onClick={clearFilters}
            >
              Clear filters
            </button>
          )}

        </div>

        {/* FACILITY CONTENT */}

        {facilities.loading ? (

          <AdminLoading
            text="Loading hotel facilities…"
          />

        ) : facilities.error ? (

          <AdminError
            message={facilities.error}

            onRetry={refreshAll}
          />

        ) : !filtered.length ? (

          <AdminEmpty
            title="No facilities found"

            description="Adjust the filters or register a hotel facility."
          />

        ) : (

          <div className="ha-facility-grid">

            {filtered.map((facility) => (

              <FacilityCard
                key={facility._id}

                facility={facility}

                onManage={openFacility}
              />

            ))}

          </div>

        )}

      </AdminPanel>

      <p className="ha-muted ha-small-text">

        Facilities can remain operational without
        accepting advance service requests.
        Deactivation retains facility records
        and existing request history.

      </p>

      {/* FACILITY CREATION AND EDITING */}

      {(selected || createOpen) && (

        <FacilityEditModal
          key={
            selected?._id ||
            "new-facility"
          }

          facility={selected}

          onClose={closeModal}

          onSaved={saved}
        />

      )}

    </div>
  );
}