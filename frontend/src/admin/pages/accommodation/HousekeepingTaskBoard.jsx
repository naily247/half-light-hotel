import { useState } from "react";

import {
  BedDouble,
  Clock3,
  Sparkles,
  ClipboardCheck,
  ArrowUpRight,
  UserRound,
  CalendarDays,
} from "lucide-react";

import {
  useAdminQuery,
} from "../../hooks/useAdminQuery.js";

import {
  AdminLoading,
  AdminError,
  AdminPagination,
} from "../../components/ui/AdminUI.jsx";

import {
  formatDate,
} from "../../utils/adminFormatters.js";

// ---------------------------------------------------------
// HOUSEKEEPING STAGES
// ---------------------------------------------------------

const STAGES = [
  {
    status: "Pending",
    label: "Pending",
    heading: "Pending cleaning tasks",
    description: "Awaiting cleaning",
    key: "pending",
    icon: Clock3,
  },
  {
    status: "In Progress",
    label: "In progress",
    heading: "Cleaning in progress",
    description: "Cleaning underway",
    key: "progress",
    icon: Sparkles,
  },
  {
    status: "Inspection Required",
    label: "Inspection required",
    heading: "Inspection tasks",
    description: "Awaiting verification",
    key: "inspection",
    icon: ClipboardCheck,
  },
];

// ---------------------------------------------------------
// PAGINATION COUNT
// ---------------------------------------------------------

function getTaskCount(query) {
  if (query.loading || query.error) {
    return null;
  }

  return (
    query.pagination?.total ??
    query.pagination?.totalItems ??
    query.data?.length ??
    0
  );
}

// ---------------------------------------------------------
// COMPACT HOUSEKEEPING TASK CARD
// ---------------------------------------------------------

function TaskCard({ task, onOpen }) {
  const priority = task.priority || "Normal";

  return (
    <button
      type="button"
      className="ha-housekeeping-card ha-task-grid-card"
      onClick={() => onOpen(task._id)}
      aria-label={`Manage ${task.type} for room ${
        task.room?.roomNumber || "unknown"
      }`}
    >
      {/* ROOM AND PRIORITY */}

      <div className="ha-task-card-header">
        <div className="ha-task-room-icon">
          <BedDouble
            size={21}
            strokeWidth={1.6}
          />
        </div>

        <span
          className={[
            "ha-task-priority",
            `ha-task-priority--${priority.toLowerCase()}`,
          ].join(" ")}
        >
          <span />
          {priority}
        </span>

        <ArrowUpRight
          size={17}
          className="ha-task-card-arrow"
        />
      </div>

      {/* TASK IDENTITY */}

      <div className="ha-task-card-identity">
        <span>Room</span>

        <strong>
          {task.room?.roomNumber || "—"}
        </strong>

        <p>{task.type}</p>
      </div>

      {/* ASSIGNMENT AND CREATION DATE */}

      <div className="ha-task-card-meta">
        <div>
          <UserRound size={15} />

          <span>
            {task.assignedTo || "Unassigned"}
          </span>
        </div>

        <div>
          <CalendarDays size={15} />

          <span>
            {formatDate(task.createdAt)}
          </span>
        </div>
      </div>

      {/* TASK NOTES */}

      {task.notes && (
        <p className="ha-task-card-notes">
          {task.notes}
        </p>
      )}

      {/* LINKED RESERVATION */}

      {task.booking?.bookingReference && (
        <div className="ha-task-booking-reference">
          {task.booking.bookingReference}
        </div>
      )}
    </button>
  );
}

// ---------------------------------------------------------
// SELECTABLE LIFECYCLE STAGE
// ---------------------------------------------------------

function StageSelector({
  stage,
  count,
  selected,
  onSelect,
}) {
  const Icon = stage.icon;

  return (
    <button
      type="button"
      className={[
        "ha-task-stage-selector",
        `ha-task-stage-selector--${stage.key}`,
        selected
          ? "ha-task-stage-selector--active"
          : "",
      ].filter(Boolean).join(" ")}
      aria-pressed={selected}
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
        <strong>{stage.label}</strong>

        <span>{stage.description}</span>
      </div>
    </button>
  );
}

// ---------------------------------------------------------
// TASK GRID EMPTY STATE
// ---------------------------------------------------------

function EmptyStage({ stage }) {
  const Icon = stage.icon;

  return (
    <div className="ha-task-stage-empty">
      <div className="ha-task-empty-icon">
        <Icon
          size={36}
          strokeWidth={1.4}
        />
      </div>

      <strong>
        No tasks in this stage
      </strong>

      <p>
        Matching housekeeping tasks will appear here
        when they reach this stage.
      </p>
    </div>
  );
}

// ---------------------------------------------------------
// HOUSEKEEPING TASK BOARD CONTENT
// ---------------------------------------------------------

function TaskBoardContent({
  filters,
  onOpen,
  selectedStage,
  onSelectStage,
}) {
  // Independent page state for each lifecycle stage.

  const [pendingPage, setPendingPage] =
    useState(1);

  const [progressPage, setProgressPage] =
    useState(1);

  const [inspectionPage, setInspectionPage] =
    useState(1);

  // Retrieve all three stage counts using our
  // existing paginated API.

  const pending = useAdminQuery(
    "/housekeeping",
    {
      ...filters,
      status: "Pending",
      page: pendingPage,
      limit: 6,
    }
  );

  const progress = useAdminQuery(
    "/housekeeping",
    {
      ...filters,
      status: "In Progress",
      page: progressPage,
      limit: 6,
    }
  );

  const inspection = useAdminQuery(
    "/housekeeping",
    {
      ...filters,
      status: "Inspection Required",
      page: inspectionPage,
      limit: 6,
    }
  );

  const queries = {
    pending,
    progress,
    inspection,
  };

  const pageHandlers = {
    pending: setPendingPage,
    progress: setProgressPage,
    inspection: setInspectionPage,
  };

  const counts = {
    pending: getTaskCount(pending),
    progress: getTaskCount(progress),
    inspection: getTaskCount(inspection),
  };

  // Wait for the initial stage requests before
  // choosing a default stage.

  const initialLoading =
    selectedStage === null &&
    (
      pending.loading ||
      progress.loading ||
      inspection.loading
    );

  // Automatically choose the first non-empty stage
  // until the administrator explicitly selects one.

  const automaticStage =
    STAGES.find(
      (stage) => (counts[stage.key] ?? 0) > 0
    ) ||

    STAGES.find(
      (stage) => queries[stage.key].error
    ) ||

    STAGES[0];

  const activeStage =
    STAGES.find(
      (stage) => stage.key === selectedStage
    ) || automaticStage;

  const activeQuery =
    queries[activeStage.key];

  const activeCount =
    counts[activeStage.key];

  const tasks =
    activeQuery.data || [];

  return (
    <div className="ha-task-stage-board">

      {/* ===============================================
          LIFECYCLE STAGE SELECTORS
          =============================================== */}

      <div
        className="ha-task-stage-navigation"
        role="group"
        aria-label="Housekeeping task stages"
      >
        {STAGES.map((stage) => (
          <StageSelector
            key={stage.key}

            stage={stage}

            count={counts[stage.key]}

            selected={
              !initialLoading &&
              activeStage.key === stage.key
            }

            onSelect={() =>
              onSelectStage(stage.key)
            }
          />
        ))}
      </div>

      {/* ===============================================
          SELECTED STAGE
          =============================================== */}

      {initialLoading ? (
        <AdminLoading
          text="Loading housekeeping tasks…"
        />
      ) : (
        <section className="ha-task-stage-content">

          {/* GRID HEADING */}

          <div className="ha-task-stage-heading">
            <div>
              <h3>{activeStage.heading}</h3>

              <p>{activeStage.description}</p>
            </div>

            <span>
              {activeCount === null
                ? "—"
                : `${activeCount} task${
                    activeCount === 1 ? "" : "s"
                  }`}
            </span>
          </div>

          {/* GRID CONTENT */}

          {activeQuery.loading ? (
            <AdminLoading
              text="Loading tasks…"
            />
          ) : activeQuery.error ? (
            <AdminError
              message={activeQuery.error}

              onRetry={activeQuery.refresh}
            />
          ) : !tasks.length ? (
            <EmptyStage
              stage={activeStage}
            />
          ) : (
            <div className="ha-task-full-grid">
              {tasks.map((task) => (
                <TaskCard
                  key={task._id}

                  task={task}

                  onOpen={onOpen}
                />
              ))}
            </div>
          )}

          {/* INDEPENDENT STAGE PAGINATION */}

          {activeQuery.pagination &&
            !activeQuery.error && (
              <div className="ha-task-stage-pagination">
                <AdminPagination
                  pagination={
                    activeQuery.pagination
                  }

                  disabled={
                    activeQuery.loading
                  }

                  onChange={
                    pageHandlers[activeStage.key]
                  }
                />
              </div>
            )}

        </section>
      )}

    </div>
  );
}

// ---------------------------------------------------------
// MAIN BOARD
// ---------------------------------------------------------

export default function HousekeepingTaskBoard({
  filters,
  revision,
  onOpen,
}) {
  const [selectedStage, setSelectedStage] =
    useState(null);

  const filterKey =
    JSON.stringify(filters);

  return (
    <TaskBoardContent
      key={`${filterKey}-${revision}`}

      filters={filters}

      onOpen={onOpen}

      selectedStage={selectedStage}

      onSelectStage={setSelectedStage}
    />
  );
}