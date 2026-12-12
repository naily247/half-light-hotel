import { useState } from "react";

import {
  Plus,
  Eye,
  Clock3,
  CheckCircle2,
  ConciergeBell,
  XCircle,
  CircleCheck,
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

import {
  SERVICE_TYPES,
  SERVICE_PRIORITIES,
  ACTIVE_SERVICE_STATUSES,
  CLOSED_SERVICE_STATUSES,
} from "./serviceConstants.js";

import ServiceCreateModal from
  "./ServiceCreateModal.jsx";

import ServiceRequestModal from
  "./ServiceRequestModal.jsx";

// ---------------------------------------------------------
// CONFIGURATION
// ---------------------------------------------------------

const INITIAL_FILTERS = {
  serviceType: "",
  priority: "",
};

const STAGE_CONFIG = {
  Pending: {
    icon: Clock3,
    key: "pending",
    description: "Awaiting staff review",
  },

  Accepted: {
    icon: CheckCircle2,
    key: "progress",
    description: "Ready for arrangement",
  },

  "In Progress": {
    icon: ConciergeBell,
    key: "progress",
    description: "Fulfillment underway",
  },

  Completed: {
    icon: CircleCheck,
    key: "progress",
    description: "Successfully fulfilled",
  },

  Cancelled: {
    icon: XCircle,
    key: "inspection",
    description: "Cancelled requests",
  },

  Rejected: {
    icon: XCircle,
    key: "inspection",
    description: "Declined requests",
  },
};

// ---------------------------------------------------------
// REQUEST LIFECYCLE SELECTORS
// ---------------------------------------------------------

function StageSelector({
  status,
  count,
  selected,
  onSelect,
}) {
  const config = STAGE_CONFIG[status];

  const Icon = config.icon;

  return (
    <button
      type="button"
      aria-pressed={selected}

      className={[
        "ha-task-stage-selector",

        `ha-task-stage-selector--${config.key}`,

        selected
          ? "ha-task-stage-selector--active"
          : "",
      ].filter(Boolean).join(" ")}

      onClick={onSelect}
    >
      <div className="ha-task-stage-top">
        <div className="ha-task-stage-icon">
          <Icon
            size={21}
            strokeWidth={1.7}
          />
        </div>

        <strong className="ha-task-stage-count">
          {count ?? "—"}
        </strong>
      </div>

      <div className="ha-task-stage-description">
        <strong>{status}</strong>

        <span>{config.description}</span>
      </div>
    </button>
  );
}

// ---------------------------------------------------------
// REQUEST REGISTER
// ---------------------------------------------------------

function RequestTable({
  stage,
  revision,
  onOpen,
  onChanged,
}) {
  const filters = useAdminFilters({
    initialFilters: INITIAL_FILTERS,
    initialLimit: 15,
  });

  const requests = useAdminQuery(
    "/services/requests",
    {
      ...filters.query,
      status: stage,
    }
  );

  function refreshAll() {
    requests.refresh();
    onChanged?.();
  }

  const columns = [
    {
      key: "requestReference",
      label: "Request",

      render: (row) => (
        <>
          <button
            type="button"
            className="ha-record-link ha-service-reference"
            title={row.requestReference}
            onClick={() => onOpen(row._id)}
          >
            {row.requestReference}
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
      key: "serviceType",
      label: "Service",

      render: (row) => (
        <>
          <span className="ha-table-primary">
            {row.serviceType}
          </span>

          <span className="ha-table-secondary">
            {row.facility?.name ||
              row.booking?.bookingReference ||
              "General service"}
          </span>
        </>
      ),
    },

    {
      key: "preferredDate",
      label: "Preferred schedule",

      render: (row) => (
        <>
          <span className="ha-table-primary">
            {row.preferredDate
              ? formatDate(row.preferredDate)
              : "Flexible"}
          </span>

          <span className="ha-table-secondary">
            {row.preferredTime ||
              "Time not specified"}
          </span>
        </>
      ),
    },

    {
      key: "priority",
      label: "Priority",

      render: (row) => (
        <AdminStatusBadge
          status={row.priority}
        />
      ),
    },

    {
      key: "assignedTo",
      label: "Assigned staff",

      render: (row) =>
        row.assignedTo || "Unassigned",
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
        <button
          type="button"
          className="ha-icon-button"
          title="Manage service request"
          aria-label={
            `Manage request for ${row.guestName}`
          }

          onClick={() => onOpen(row._id)}
        >
          <Eye size={17} />
        </button>
      ),
    },
  ];

  return (
    <div
      className="ha-service-request-table"
      data-revision={revision}
    >
      <AdminToolbar
        onRefresh={refreshAll}
        loading={requests.loading}
      >
        <AdminSearch
          value={filters.search}
          placeholder="Search guest, request, description…"

          onChange={(value) =>
            filters.setSearch(
              value.slice(0, 100)
            )
          }
        />

        <AdminFilter
          label="Service type"
          value={filters.filters.serviceType}
          options={SERVICE_TYPES}
          allLabel="All service types"

          onChange={(value) =>
            filters.updateFilter(
              "serviceType",
              value
            )
          }
        />

        <AdminFilter
          label="Priority"
          value={filters.filters.priority}
          options={SERVICE_PRIORITIES}
          allLabel="All priorities"

          onChange={(value) =>
            filters.updateFilter(
              "priority",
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

      <AdminDataTable
        columns={columns}
        rows={requests.data || []}

        loading={
          requests.loading ||
          filters.isSearching
        }

        error={requests.error}
        onRetry={requests.refresh}

        emptyTitle={
          `No ${stage.toLowerCase()} service requests`
        }

        emptyDescription="Matching guest service requests will appear here."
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
            if (value) {
              filters.changeLimit(value);
            }
          }}
        />

        <AdminPagination
          pagination={requests.pagination}
          onChange={filters.setPage}

          disabled={
            requests.loading ||
            filters.isSearching
          }
        />
      </div>
    </div>
  );
}

// ---------------------------------------------------------
// MAIN SERVICE REQUEST WORKSPACE
// ---------------------------------------------------------

export default function ServiceRequestRegister({
  facilities = [],
  summary,
  history = false,
  onChanged,
}) {
  const stages = history
    ? CLOSED_SERVICE_STATUSES
    : ACTIVE_SERVICE_STATUSES;

  const counts =
    summary?.statusCounts || {};

  const [selectedStage, setSelectedStage] =
    useState(null);

  const [selectedId, setSelectedId] =
    useState(null);

  const [createOpen, setCreateOpen] =
    useState(false);

  const [notice, setNotice] =
    useState("");

  const [revision, setRevision] =
    useState(0);

  const automaticStage =
    stages.find(
      (status) =>
        Number(counts[status] || 0) > 0
    ) || stages[0];

  const activeStage =
    stages.includes(selectedStage)
      ? selectedStage
      : automaticStage;

  function refreshAll() {
    setRevision(
      (previous) => previous + 1
    );

    onChanged?.();
  }

  function saved(message) {
    setNotice(message);
    refreshAll();
  }

  function created(request) {
    setCreateOpen(false);

    setSelectedStage("Pending");

    setNotice(
      "Service request created successfully."
    );

    refreshAll();

    if (request?._id) {
      setSelectedId(request._id);
    }
  }

  function openRequest(id) {
    setNotice("");
    setSelectedId(id);
  }

  return (
    <div className="ha-dining-register ha-service-register">
      <AdminNotice message={notice} />

      <AdminPanel
        title={
          history
            ? "Service request history"
            : "Guest service requests"
        }

        description={
          history
            ? "Review completed, cancelled and rejected service requests."
            : "Coordinate staff assignments and guest service fulfillment."
        }

        actions={
          !history ? (
            <button
              type="button"
              className="ha-button"

              onClick={() => {
                setNotice("");
                setCreateOpen(true);
              }}
            >
              <Plus size={18} />
              New request
            </button>
          ) : null
        }
      >
        {/* LIFECYCLE SELECTORS */}

        <div
          className="ha-task-stage-navigation"
          role="group"
          aria-label="Service request status"
        >
          {stages.map((status) => (
            <StageSelector
              key={status}
              status={status}
              count={counts[status]}

              selected={
                activeStage === status
              }

              onSelect={() =>
                setSelectedStage(status)
              }
            />
          ))}
        </div>

        {/* SELECTED REQUEST REGISTER */}

        <div className="ha-service-register-content">
          <div className="ha-task-stage-heading">
            <div>
              <h3>
                {activeStage} requests
              </h3>

              <p>
                {
                  STAGE_CONFIG[activeStage]
                    .description
                }
              </p>
            </div>

            <span>
              {counts[activeStage] ?? "—"}
              {" total"}
            </span>
          </div>

          <RequestTable
            key={`${activeStage}-${revision}`}
            stage={activeStage}
            revision={revision}
            onOpen={openRequest}
            onChanged={onChanged}
          />
        </div>
      </AdminPanel>

      <p className="ha-muted ha-small-text">
        Preferred schedules are guest requests,
        not confirmed facility appointments.
        Completed services may be linked to
        accommodation billing where applicable.
      </p>

      {createOpen && (
        <ServiceCreateModal
          facilities={facilities}
          onClose={() => setCreateOpen(false)}
          onCreated={created}
        />
      )}

      {selectedId && (
        <ServiceRequestModal
          key={selectedId}
          requestId={selectedId}
          onClose={() => setSelectedId(null)}
          onSaved={saved}
        />
      )}
    </div>
  );
}