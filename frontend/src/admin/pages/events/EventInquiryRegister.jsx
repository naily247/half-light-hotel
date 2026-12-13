import { useState } from "react";

import {
  Plus,
  Eye,
  FileText,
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
  formatNumber,
} from "../../utils/adminFormatters.js";

import {
  EVENT_INQUIRY_STATUSES,
} from "./eventConstants.js";

import EventInquiryCreateModal from
  "./EventInquiryCreateModal.jsx";

import EventInquiryDetailModal from
  "./EventInquiryDetailModal.jsx";

// ---------------------------------------------------------
// REGISTER CONFIGURATION
// ---------------------------------------------------------

const INITIAL_FILTERS = {
  status: "",
  eventSpace: "",
};

// ---------------------------------------------------------
// EVENT ENQUIRY REGISTER
// ---------------------------------------------------------

export default function EventInquiryRegister({
  spaces = [],
  onChanged,
  onViewQuotations,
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

  const inquiries = useAdminQuery(
    "/events/inquiries",
    filters.query
  );

  // -------------------------------------------------------
  // REGISTER ACTIONS
  // -------------------------------------------------------

  function refreshAll() {
    inquiries.refresh();

    onChanged?.();
  }

  function openInquiry(id) {
    setNotice("");

    setSelectedId(id);
  }

  function saved(message) {
    setNotice(message);

    refreshAll();
  }

  function created(inquiry) {
    setCreateOpen(false);

    setNotice(
      "Event enquiry created successfully."
    );

    filters.resetFilters();

    refreshAll();

    if (inquiry?._id) {
      setSelectedId(inquiry._id);
    }
  }

  function openQuotations(inquiryId) {
    if (!onViewQuotations) return;

    setSelectedId(null);

    onViewQuotations(inquiryId);
  }

  const hasActiveSpaces =
    spaces.some(
      (space) => space.isActive
    );

  // -------------------------------------------------------
  // TABLE COLUMNS
  // -------------------------------------------------------

  const columns = [
    {
      key: "contactName",

      label: "Contact",

      render: (row) => (
        <>
          <button
            type="button"

            className="ha-record-link"

            onClick={() =>
              openInquiry(row._id)
            }
          >
            {row.contactName}
          </button>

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
      key: "eventType",

      label: "Event",

      render: (row) => (
        <>
          <span className="ha-table-primary">
            {row.eventType}
          </span>

          <span className="ha-table-secondary">
            {row.eventSpace?.name ||
              "Unavailable venue"}
          </span>
        </>
      ),
    },

    {
      key: "preferredDate",

      label: "Preferred date",

      render: (row) => (
        <>
          <span className="ha-table-primary">
            {formatDate(
              row.preferredDate
            )}
          </span>

          {row.alternateDate && (
            <span className="ha-table-secondary">
              Alt.{" "}

              {formatDate(
                row.alternateDate
              )}
            </span>
          )}
        </>
      ),
    },

    {
      key: "expectedGuests",

      label: "Guests",

      render: (row) => (
        <div className="ha-event-guest-cell">

          <strong>
            {formatNumber(
              row.expectedGuests
            )}
          </strong>

          {row.eventSpace?.capacity && (
            <span className="ha-table-secondary">
              Capacity:{" "}

              {formatNumber(
                row.eventSpace.capacity
              )}
            </span>
          )}

          {row.eventSpace &&
            row.expectedGuests >
              row.eventSpace.capacity && (
                <span className="ha-event-capacity-warning">
                  Capacity exceeded
                </span>
              )}

        </div>
      ),
    },

    {
      key: "assignedTo",

      label: "Assigned staff",

      render: (row) => (
        <span
          className={
            row.assignedTo
              ? "ha-table-primary"
              : "ha-muted"
          }
        >
          {row.assignedTo ||
            "Unassigned"}
        </span>
      ),
    },

    {
      key: "createdAt",

      label: "Received",

      render: (row) => (
        <span className="ha-event-received-date">
          {formatDateTime(
            row.createdAt
          )}
        </span>
      ),
    },

    {
      key: "status",

      label: "Status",

      render: (row) => (
        <AdminStatusBadge
          status={row.status}
        />
      ),
    },

    {
      key: "actions",

      label: "Manage",

      render: (row) => (
        <div className="ha-event-row-actions">

          <button
            type="button"

            className="ha-icon-button"

            title="View event enquiry"

            aria-label={
              `View enquiry for ${row.contactName}`
            }

            onClick={() =>
              openInquiry(row._id)
            }
          >
            <Eye size={17} />
          </button>

          {onViewQuotations && (
            <button
              type="button"

              className="ha-icon-button"

              title="View quotations"

              aria-label={
                `View quotations for ${row.contactName}`
              }

              onClick={() =>
                openQuotations(row._id)
              }
            >
              <FileText size={17} />
            </button>
          )}

        </div>
      ),
    },
  ];

  // -------------------------------------------------------
  // REGISTER INTERFACE
  // -------------------------------------------------------

  return (
    <div className="ha-dining-register ha-event-inquiry-register">

      <AdminNotice
        message={notice}
      />

      {/* ===============================================
          EVENT ENQUIRY REGISTER
          =============================================== */}

      <AdminPanel
        title="Event enquiry register"

        description="Review prospective events, guest requirements and coordination progress."

        actions={
          <button
            type="button"

            className="ha-button"

            disabled={!hasActiveSpaces}

            onClick={() => {
              setNotice("");

              setCreateOpen(true);
            }}
          >
            <Plus size={18} />

            New enquiry
          </button>
        }
      >

        {/* REGISTER FILTERS */}

        <AdminToolbar
          onRefresh={refreshAll}

          loading={inquiries.loading}
        >

          <AdminSearch
            value={filters.search}

            placeholder="Search contact or event type…"

            onChange={(value) =>
              filters.setSearch(
                value.slice(0, 100)
              )
            }
          />

          <AdminFilter
            label="Enquiry status"

            value={filters.filters.status}

            options={EVENT_INQUIRY_STATUSES}

            allLabel="All statuses"

            onChange={(value) =>
              filters.updateFilter(
                "status",
                value
              )
            }
          />

          <AdminFilter
            label="Event space"

            value={
              filters.filters.eventSpace
            }

            options={spaces.map(
              (space) => ({
                value: space._id,

                label: space.name,
              })
            )}

            allLabel="All event spaces"

            onChange={(value) =>
              filters.updateFilter(
                "eventSpace",
                value
              )
            }
          />

          <button
            type="button"

            className="ha-button ha-button--secondary"

            onClick={filters.resetFilters}
          >
            Clear filters
          </button>

        </AdminToolbar>

        {!hasActiveSpaces && (
          <AdminNotice
            type="warning"

            message="An active event space is required before recording a new enquiry."
          />
        )}

        {/* ENQUIRY RECORDS */}

        <AdminDataTable
          columns={columns}

          rows={inquiries.data || []}

          loading={
            inquiries.loading ||
            filters.isSearching
          }

          error={inquiries.error}

          onRetry={inquiries.refresh}

          emptyTitle="No event enquiries found"

          emptyDescription="Guest event enquiries will appear here when submitted or recorded by staff."
        />

        {/* PAGINATION */}

        <div className="ha-table-bottom">

          <AdminFilter
            label="Records per page"

            value={String(filters.limit)}

            allLabel="Select"

            options={[
              {
                value: "15",
                label: "15",
              },

              {
                value: "30",
                label: "30",
              },

              {
                value: "50",
                label: "50",
              },

              {
                value: "100",
                label: "100",
              },
            ]}

            onChange={(value) => {
              if (value) {
                filters.changeLimit(value);
              }
            }}
          />

          <AdminPagination
            pagination={inquiries.pagination}

            onChange={filters.setPage}

            disabled={
              inquiries.loading ||
              filters.isSearching
            }
          />

        </div>

      </AdminPanel>

      {/* OPERATIONAL GUIDANCE */}

      <p className="ha-muted ha-small-text">

        Event enquiries record prospective guest
        requirements. They do not reserve venue
        capacity. Confirmed bookings require
        an accepted quotation and validated
        venue availability.

      </p>

      {/* ===============================================
          ENQUIRY CREATION
          =============================================== */}

      {createOpen && (
        <EventInquiryCreateModal
          spaces={spaces}

          onClose={() =>
            setCreateOpen(false)
          }

          onCreated={created}
        />
      )}

      {/* ===============================================
          ENQUIRY MANAGEMENT
          =============================================== */}

      {selectedId && (
        <EventInquiryDetailModal
          key={selectedId}

          inquiryId={selectedId}

          onClose={() =>
            setSelectedId(null)
          }

          onSaved={saved}

          onViewQuotations={
            onViewQuotations
              ? openQuotations
              : undefined
          }
        />
      )}

    </div>
  );
}