import { useState } from "react";

import {
  Users,
  UserRoundCheck,
  UserRoundMinus,
  Repeat2,
  ArrowUpRight,
} from "lucide-react";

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
  formatNumber,
} from "../../utils/adminFormatters.js";

import GuestProfileModal from "./GuestProfileModal.jsx";

// ---------------------------------------------------------
// CONFIGURATION
// ---------------------------------------------------------

const INITIAL_FILTERS = {
  isActive: "",
};

const PROFILE_STATUS_OPTIONS = [
  {
    value: "true",
    label: "Active",
  },
  {
    value: "false",
    label: "Inactive",
  },
];

function getInitials(name) {
  return (
    String(name || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0].toUpperCase())
      .join("") || "G"
  );
}

// ---------------------------------------------------------
// GUEST MANAGEMENT WORKSPACE
// ---------------------------------------------------------

export default function AdminGuests() {
  const [selectedGuestId, setSelectedGuestId] =
    useState(null);

  const [notice, setNotice] =
    useState("");

  const filters = useAdminFilters({
    initialFilters: INITIAL_FILTERS,
    initialLimit: 15,
  });

  const guests = useAdminQuery(
    "/guests",
    {
      ...filters.query,

      isActive:
        filters.filters.isActive || undefined,
    }
  );

  const summary = useAdminQuery(
    "/guests/summary"
  );

  const statistics = summary.data;

  function refreshAll() {
    guests.refresh();
    summary.refresh();
  }

  function openGuest(guestId) {
    setNotice("");
    setSelectedGuestId(guestId);
  }

  function updated(message) {
    setNotice(message);
    refreshAll();
  }

  // -------------------------------------------------------
  // DIRECTORY TABLE
  // -------------------------------------------------------

  const columns = [
    {
      key: "name",
      label: "Guest",

      render: (row) => (
        <div className="ha-guest-table-identity">
          <div className="ha-guest-avatar">
            {getInitials(row.name)}
          </div>

          <div className="ha-guest-table-name">
            <button
              type="button"
              className="ha-record-link"
              onClick={() => openGuest(row._id)}
            >
              {row.name}
            </button>

            <span className="ha-table-secondary">
              {row.email}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: "phone",
      label: "Contact number",

      render: (row) => (
        <span className="ha-guest-phone">
          {row.phone || "—"}
        </span>
      ),
    },
    {
      key: "nationality",
      label: "Nationality",

      render: (row) =>
        row.nationality || "—",
    },
    {
      key: "createdAt",
      label: "Guest since",

      render: (row) =>
        formatDate(row.createdAt),
    },
    {
      key: "isActive",
      label: "Profile status",

      render: (row) => (
        <AdminStatusBadge
          status={
            row.isActive
              ? "Active"
              : "Inactive"
          }
        />
      ),
    },
    {
      key: "actions",
      label: "Profile",

      render: (row) => (
        <button
          type="button"
          className="ha-icon-button"
          title="Open guest profile"
          aria-label={`Open profile for ${row.name}`}
          onClick={() => openGuest(row._id)}
        >
          <ArrowUpRight size={17} />
        </button>
      ),
    },
  ];

  // -------------------------------------------------------
  // WORKSPACE INTERFACE
  // -------------------------------------------------------

  return (
    <div className="ha-workspace ha-guests">
      <AdminPageHeader
        eyebrow="Accommodation operations"
        title="Guests"
        description="Manage guest relationships, accommodation history and personalized hospitality."
      />

      <AdminNotice message={notice} />

      {summary.error && (
        <AdminNotice
          type="warning"
          message={
            `Guest statistics unavailable: ${summary.error}`
          }
        />
      )}

      {/* LIVE GUEST STATISTICS */}

      <div className="ha-stat-grid">
        <AdminStatCard
          label="Guest profiles"
          value={formatNumber(
            statistics?.totalGuests
          )}
          detail="All registered guest records"
          icon={Users}
          accent
        />

        <AdminStatCard
          label="Active profiles"
          value={formatNumber(
            statistics?.activeGuests
          )}
          detail="Active guest records"
          icon={UserRoundCheck}
        />

        <AdminStatCard
          label="Returning guests"
          value={formatNumber(
            statistics?.returningGuests
          )}
          detail="Two or more completed stays"
          icon={Repeat2}
        />

        <AdminStatCard
          label="Inactive profiles"
          value={formatNumber(
            statistics?.inactiveGuests
          )}
          detail="Retained guest records"
          icon={UserRoundMinus}
        />
      </div>

      {/* GUEST DIRECTORY */}

      <AdminPanel
        title="Guest directory"
        description="Find guest profiles and manage individual guest relationships."
      >
        <AdminToolbar
          onRefresh={refreshAll}
          loading={guests.loading || summary.loading}
        >
          <AdminSearch
            value={filters.search}
            onChange={(value) =>
              filters.setSearch(value.slice(0, 100))
            }
            placeholder="Search name, email or phone…"
          />

          <AdminFilter
            label="Profile status"
            value={filters.filters.isActive}
            options={PROFILE_STATUS_OPTIONS}
            allLabel="All profiles"
            onChange={(value) =>
              filters.updateFilter(
                "isActive",
                value
              )
            }
          />

          {(filters.search ||
            filters.filters.isActive) && (
            <button
              type="button"
              className="ha-button ha-button--secondary"
              onClick={filters.resetFilters}
            >
              Clear filters
            </button>
          )}
        </AdminToolbar>

        <AdminDataTable
          columns={columns}
          rows={guests.data || []}
          loading={
            guests.loading ||
            filters.isSearching
          }
          error={guests.error}
          onRetry={guests.refresh}
          emptyTitle="No guest profiles found"
          emptyDescription="Try adjusting the search or profile status filter."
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
            pagination={guests.pagination}
            onChange={filters.setPage}
            disabled={
              guests.loading ||
              filters.isSearching
            }
          />
        </div>
      </AdminPanel>

      <p className="ha-muted ha-small-text">
        Guest profiles are created or linked during
        accommodation reservations. Guest information
        is intended for authorized hotel personnel.
      </p>

      {/* GUEST PROFILE */}

      {selectedGuestId && (
        <GuestProfileModal
          key={selectedGuestId}
          guestId={selectedGuestId}
          onClose={() => setSelectedGuestId(null)}
          onUpdated={updated}
        />
      )}
    </div>
  );
}