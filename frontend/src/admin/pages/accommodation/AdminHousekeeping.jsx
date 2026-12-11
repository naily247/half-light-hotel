import { useState } from "react";

import {
  Plus,
  ClipboardList,
  Sparkles,
  ClipboardCheck,
  AlertTriangle,
  ArrowUpRight,
} from "lucide-react";

import {
  useAdminQuery,
} from "../../hooks/useAdminQuery.js";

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
  AdminTabs,
  AdminFilter,
  AdminToolbar,
} from "../../components/ui/AdminWorkspace.jsx";

import {
  formatDateTime,
  formatNumber,
} from "../../utils/adminFormatters.js";

import HousekeepingTaskBoard from
  "./HousekeepingTaskBoard.jsx";

import HousekeepingTaskModal from
  "./HousekeepingTaskModal.jsx";

// ---------------------------------------------------------
// CONFIGURATION
// ---------------------------------------------------------

const PRIORITIES = [
  "Low",
  "Normal",
  "High",
  "Urgent",
];

const INITIAL_FILTERS = {
  priority: "",
  assignedTo: "",
  room: "",
};

// ---------------------------------------------------------
// COMPLETED AND CANCELLED TASK HISTORY
// ---------------------------------------------------------

function TaskHistory({
  filters,
  onOpen,
}) {
  const [status, setStatus] =
    useState("Completed");

  const [page, setPage] =
    useState(1);

  const history = useAdminQuery(
    "/housekeeping",
    {
      status,
      page,
      limit: 15,
      ...filters,
    }
  );

  const columns = [
    {
      key: "room",
      label: "Room",

      render: (row) => (
        <button
          type="button"
          className="ha-record-link"
          onClick={() => onOpen(row._id)}
        >
          Room {row.room?.roomNumber || "—"}
        </button>
      ),
    },

    {
      key: "type",
      label: "Task type",

      render: (row) => (
        <>
          <span className="ha-table-primary">
            {row.type}
          </span>

          <span className="ha-table-secondary">
            {row.booking?.bookingReference || "Manual task"}
          </span>
        </>
      ),
    },

    {
      key: "assignedTo",
      label: "Assigned staff",

      render: (row) =>
        row.assignedTo || "Unassigned",
    },

    {
      key: "priority",
      label: "Priority",

      render: (row) => (
        <span
          className={[
            "ha-task-priority",
            `ha-task-priority--${String(
              row.priority || "Normal"
            ).toLowerCase()}`,
          ].join(" ")}
        >
          <span />

          {row.priority || "Normal"}
        </span>
      ),
    },

    {
      key: "createdAt",
      label: "Created",

      render: (row) =>
        formatDateTime(row.createdAt),
    },

    {
      key: "completedAt",
      label: "Completed",

      render: (row) =>
        formatDateTime(row.completedAt),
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
          aria-label={`View task for room ${
            row.room?.roomNumber || "unknown"
          }`}
          title="View task details"
          onClick={() => onOpen(row._id)}
        >
          <ArrowUpRight size={17} />
        </button>
      ),
    },
  ];

  return (
    <div className="ha-task-history">
      <div className="ha-task-history-filter">
        <AdminFilter
          label="Historical status"
          value={status}
          options={[
            "Completed",
            "Cancelled",
          ]}
          allLabel="Select status"
          onChange={(value) => {
            setStatus(value || "Completed");
            setPage(1);
          }}
        />
      </div>

      <AdminDataTable
        columns={columns}
        rows={history.data || []}
        loading={history.loading}
        error={history.error}
        onRetry={history.refresh}
        emptyTitle="No historical tasks found"
        emptyDescription="Completed or cancelled tasks will appear here."
      />

      <AdminPagination
        pagination={history.pagination}
        disabled={history.loading}
        onChange={setPage}
      />
    </div>
  );
}

// ---------------------------------------------------------
// MAIN HOUSEKEEPING WORKSPACE
// ---------------------------------------------------------

export default function AdminHousekeeping() {
  const [activeTab, setActiveTab] =
    useState("active");

  const [selectedTask, setSelectedTask] =
    useState(null);

  const [createOpen, setCreateOpen] =
    useState(false);

  const [notice, setNotice] =
    useState("");

  const [revision, setRevision] =
    useState(0);

  const [draftFilters, setDraftFilters] =
    useState(INITIAL_FILTERS);

  const [appliedFilters, setAppliedFilters] =
    useState({});

  const summary = useAdminQuery(
    "/housekeeping/summary"
  );

  const rooms = useAdminQuery(
    "/rooms",
    {
      page: 1,
      limit: 100,
    }
  );

  const data = summary.data;

  const counts = data?.statusCounts;

  const openTasks = counts
    ? (
        (counts.Pending || 0) +
        (counts["In Progress"] || 0) +
        (counts["Inspection Required"] || 0)
      )
    : undefined;

  const historicalTasks = counts
    ? (
        (counts.Completed || 0) +
        (counts.Cancelled || 0)
      )
    : undefined;

  const tabs = [
    {
      value: "active",
      label: "Active tasks",
      count: openTasks,
    },
    {
      value: "history",
      label: "Task history",
      count: historicalTasks,
    },
  ];

  function refreshAll() {
    summary.refresh();

    rooms.refresh();

    setRevision(
      (previous) => previous + 1
    );
  }

  function saved(message) {
    setNotice(message);

    refreshAll();
  }

  function openTask(taskId) {
    setNotice("");

    setSelectedTask(taskId);
  }

  function closeModal() {
    setSelectedTask(null);

    setCreateOpen(false);
  }

  function updateFilter(key, value) {
    setDraftFilters((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function applyFilters(event) {
    event.preventDefault();

    const normalized = {
      ...draftFilters,

      assignedTo:
        draftFilters.assignedTo.trim(),
    };

    setAppliedFilters(
      Object.fromEntries(
        Object.entries(normalized).filter(
          ([, value]) => value !== ""
        )
      )
    );
  }

  function clearFilters() {
    setDraftFilters(INITIAL_FILTERS);

    setAppliedFilters({});
  }

  const filterKey =
    JSON.stringify(appliedFilters);

  return (
    <div className="ha-workspace ha-housekeeping">
      <AdminPageHeader
        eyebrow="Accommodation operations"

        title="Housekeeping"

        description="Coordinate room cleaning, staff assignments and readiness inspections."

        actions={
          <button
            type="button"
            className="ha-button"
            onClick={() => {
              setNotice("");
              setCreateOpen(true);
            }}
          >
            <Plus size={19} />
            New task
          </button>
        }
      />

      <AdminNotice message={notice} />

      {summary.error && (
        <AdminNotice
          type="warning"
          message={`Housekeeping statistics unavailable: ${summary.error}`}
        />
      )}

      {/* LIVE STATISTICS */}

      <div className="ha-stat-grid">
        <AdminStatCard
          label="Open housekeeping tasks"
          value={formatNumber(openTasks)}
          detail="Pending, cleaning and inspection"
          icon={ClipboardList}
          accent
        />

        <AdminStatCard
          label="Cleaning underway"
          value={formatNumber(
            data?.cleaningRooms
          )}
          detail="Physical rooms being cleaned"
          icon={Sparkles}
        />

        <AdminStatCard
          label="Inspections required"
          value={formatNumber(
            data?.inspectionRooms
          )}
          detail="Rooms awaiting verification"
          icon={ClipboardCheck}
        />

        <AdminStatCard
          label="Urgent tasks"
          value={formatNumber(
            data?.urgentTasks
          )}
          detail="Open tasks requiring priority attention"
          icon={AlertTriangle}
        />
      </div>

      {/* WORKSPACE NAVIGATION */}

      <AdminTabs
        tabs={tabs}
        value={activeTab}
        onChange={setActiveTab}
      />

      {/* TASK FILTERS AND BOARD */}

      <AdminPanel
        title={
          activeTab === "active"
            ? "Housekeeping task board"
            : "Housekeeping history"
        }

        description={
          activeTab === "active"
            ? "Monitor cleaning and inspection progress across the property."
            : "Review completed and cancelled housekeeping records."
        }
      >
        <form
          className="ha-housekeeping-filter-form"
          onSubmit={applyFilters}
        >
          <AdminToolbar
            onRefresh={refreshAll}

            loading={
              summary.loading ||
              rooms.loading
            }
          >
            <AdminFilter
              label="Priority"
              value={draftFilters.priority}
              options={PRIORITIES}
              allLabel="All priorities"
              onChange={(value) =>
                updateFilter("priority", value)
              }
            />

            <AdminFilter
              label="Physical room"
              value={draftFilters.room}
              options={
                (rooms.data || []).map(
                  (room) => ({
                    value: room._id,
                    label: `Room ${room.roomNumber}`,
                  })
                )
              }
              allLabel="All rooms"
              onChange={(value) =>
                updateFilter("room", value)
              }
            />

            <label className="ha-filter">
              <span>Assigned staff</span>

              <input
                type="text"
                value={draftFilters.assignedTo}
                maxLength={100}
                placeholder="Exact staff name"
                onChange={(event) =>
                  updateFilter(
                    "assignedTo",
                    event.target.value
                  )
                }
              />
            </label>

            <button
              type="submit"
              className="ha-button ha-button--secondary"
            >
              Apply filters
            </button>

            <button
              type="button"
              className="ha-button ha-button--secondary"
              onClick={clearFilters}
            >
              Clear
            </button>
          </AdminToolbar>
        </form>

        {rooms.error && (
          <AdminNotice
            type="warning"
            message="Room filter unavailable. Other task filters can still be used."
          />
        )}

        {/* ACTIVE TASKS */}

        {activeTab === "active" && (
          <HousekeepingTaskBoard
            filters={appliedFilters}
            revision={revision}
            onOpen={openTask}
          />
        )}

        {/* TASK HISTORY */}

        {activeTab === "history" && (
          <TaskHistory
            key={`${filterKey}-${revision}`}
            filters={appliedFilters}
            onOpen={openTask}
          />
        )}
      </AdminPanel>

      <p className="ha-muted ha-small-text">
        Housekeeping updates synchronize physical room
        readiness with open tasks. A clean room is not
        necessarily vacant or available for a particular
        reservation period.
      </p>

      {/* TASK MANAGEMENT DIALOG */}

      {(selectedTask || createOpen) && (
        <HousekeepingTaskModal
          key={selectedTask || "new-task"}
          taskId={selectedTask}
          onClose={closeModal}
          onSaved={saved}
        />
      )}
    </div>
  );
}