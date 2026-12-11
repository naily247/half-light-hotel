import { useId, useState } from "react";

import {
  BedDouble,
  ClipboardCheck,
  Sparkles,
  UserRound,
  Clock3,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";

import { adminApi } from "../../api/adminApi.js";

import {
  useAdminQuery,
} from "../../hooks/useAdminQuery.js";

import {
  AdminModal,
  AdminLoading,
  AdminError,
  AdminNotice,
  AdminStatusBadge,
  AdminPagination,
} from "../../components/ui/AdminUI.jsx";

import {
  AdminField,
  AdminSubmit,
  AdminDetails,
} from "../../components/ui/AdminWorkspace.jsx";

import {
  formatDateTime,
  getRecordId,
} from "../../utils/adminFormatters.js";

// ---------------------------------------------------------
// CONFIGURATION
// ---------------------------------------------------------

const TASK_TYPES = [
  "Routine Cleaning",
  "Deep Cleaning",
  "Inspection",
];

const PRIORITIES = [
  "Low",
  "Normal",
  "High",
  "Urgent",
];

const OPEN_STATUSES = [
  "Pending",
  "In Progress",
  "Inspection Required",
];

const READINESS_ACTIONS = {
  Pending: [
    {
      label: "Start cleaning",
      readiness: "Cleaning",
      description:
        "Begin work on this room.",
      icon: Sparkles,
    },
  ],

  "In Progress": [
    {
      label: "Request inspection",
      readiness: "Inspection Required",
      description:
        "Cleaning is finished and the room requires verification.",
      icon: ClipboardCheck,
    },
  ],

  "Inspection Required": [
    {
      label: "Pass inspection",
      readiness: "Clean",
      description:
        "Confirm that the room has been inspected and is ready for allocation.",
      icon: CheckCircle2,
    },

    {
      label: "Return for cleaning",
      readiness: "Dirty",
      description:
        "Additional cleaning is required before the room can be approved.",
      icon: Sparkles,
    },
  ],
};

function PriorityBadge({ priority }) {
  return (
    <span
      className={[
        "ha-task-priority",
        `ha-task-priority--${String(
          priority || "Normal"
        ).toLowerCase()}`,
      ].join(" ")}
    >
      <span />
      {priority || "Normal"}
    </span>
  );
}

function TaskSection({
  title,
  icon: Icon,
  children,
}) {
  return (
    <section className="ha-dialog-section">
      <div className="ha-dialog-section-heading">
        <Icon size={19} strokeWidth={1.7} />
        <h3>{title}</h3>
      </div>

      {children}
    </section>
  );
}

// ---------------------------------------------------------
// CREATE HOUSEKEEPING TASK
// ---------------------------------------------------------

function CreateTaskForm({
  formId,
  busy,
  onBusyChange,
  onCreated,
}) {
  const [roomPage, setRoomPage] = useState(1);

  const rooms = useAdminQuery(
    "/rooms",
    {
      page: roomPage,
      limit: 100,
    }
  );

  const [form, setForm] = useState({
    room: "",
    type: "Routine Cleaning",
    priority: "Normal",
    assignedTo: "",
    notes: "",
  });

  const [selectedRoom, setSelectedRoom] =
    useState(null);

  const [error, setError] = useState("");

  const roomOptions = (rooms.data || []).filter(
    (room) => room.status !== "Inactive"
  );

  function update(key, value) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function field(key) {
    return {
      value: form[key],
      disabled: busy,

      onChange: (event) =>
        update(key, event.target.value),
    };
  }

  function selectRoom(value) {
    update("room", value);

    setSelectedRoom(
      roomOptions.find(
        (room) => room._id === value
      ) || null
    );
  }

  async function submit(event) {
    event.preventDefault();

    if (busy) return;

    setError("");

    if (!form.room) {
      setError("Select a physical room.");
      return;
    }

    onBusyChange(true);

    try {
      const response = await adminApi.post(
        "/housekeeping",
        {
          room: form.room,
          type: form.type,
          priority: form.priority,
          assignedTo: form.assignedTo.trim(),
          notes: form.notes.trim(),
        }
      );

      onCreated(response.data);
    } catch (failure) {
      setError(
        failure.message ||
          "Unable to create housekeeping task."
      );
    } finally {
      onBusyChange(false);
    }
  }

  const selectableRooms = [
    ...roomOptions,

    ...(selectedRoom &&
      !roomOptions.some(
        (room) => room._id === selectedRoom._id
      )
      ? [selectedRoom]
      : []),
  ];

  return (
    <form
      id={formId}
      className="ha-dialog-form"
      onSubmit={submit}
    >
      <AdminNotice
        type="error"
        message={error}
      />

      <div className="ha-dialog-columns">

        {/* TASK DETAILS */}

        <TaskSection
          title="Task information"
          icon={ClipboardCheck}
        >
          <div className="ha-form-grid">
            <AdminField
              label="Physical room"
              full
            >
              <select
                value={form.room}
                disabled={busy || rooms.loading}
                required
                onChange={(event) =>
                  selectRoom(event.target.value)
                }
              >
                <option value="">
                  Select room
                </option>

                {selectableRooms.map((room) => (
                  <option
                    key={room._id}
                    value={room._id}
                  >
                    Room {room.roomNumber}
                    {" · "}
                    {room.roomType?.name ||
                      "Accommodation"}
                  </option>
                ))}
              </select>
            </AdminField>

            {rooms.error && (
              <div className="ha-field--full">
                <AdminError
                  message={rooms.error}
                  onRetry={rooms.refresh}
                />
              </div>
            )}

            {rooms.pagination &&
              rooms.pagination.totalPages > 1 && (
                <div className="ha-field--full">
                  <AdminPagination
                    pagination={rooms.pagination}
                    onChange={setRoomPage}
                    disabled={busy || rooms.loading}
                  />
                </div>
              )}

            <AdminField label="Task type" full>
              <select {...field("type")}>
                {TASK_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </AdminField>

            <AdminField label="Priority">
              <select {...field("priority")}>
                {PRIORITIES.map((priority) => (
                  <option
                    key={priority}
                    value={priority}
                  >
                    {priority}
                  </option>
                ))}
              </select>
            </AdminField>

            <AdminField label="Assigned staff">
              <input
                {...field("assignedTo")}
                maxLength={100}
                placeholder="Unassigned"
              />
            </AdminField>
          </div>
        </TaskSection>

        {/* INSTRUCTIONS */}

        <TaskSection
          title="Task instructions"
          icon={UserRound}
        >
          <div className="ha-dialog-column">
            <AdminField
              label="Instructions / notes"
              full
            >
              <textarea
                {...field("notes")}
                rows={5}
                maxLength={1000}
                placeholder="Cleaning requirements or inspection instructions"
              />
            </AdminField>

            {selectedRoom ? (
              <AdminDetails
                items={[
                  {
                    label: "Selected room",
                    value: selectedRoom.roomNumber,
                  },
                  {
                    label: "Current readiness",
                    value: (
                      <AdminStatusBadge
                        status={
                          selectedRoom.housekeepingStatus
                        }
                      />
                    ),
                  },
                ]}
              />
            ) : (
              <p className="ha-muted ha-small-text">
                Select a room to review its current
                housekeeping condition.
              </p>
            )}
          </div>
        </TaskSection>
      </div>

      {/* INITIAL TASK STATE */}

      <div className="ha-dialog-summary">
        <div className="ha-dialog-summary-item">
          <span>Initial task status</span>
          <AdminStatusBadge
            status={
              form.type === "Inspection"
                ? "Inspection Required"
                : "Pending"
            }
          />
        </div>

        <div className="ha-dialog-summary-item">
          <span>Priority</span>
          <PriorityBadge priority={form.priority} />
        </div>

        <div className="ha-dialog-summary-item">
          <span>Assignment</span>
          <strong className="ha-task-assignment-summary">
            {form.assignedTo.trim() || "Unassigned"}
          </strong>
        </div>
      </div>

      <p className="ha-muted ha-small-text">
        Occupied rooms and rooms with an existing open
        housekeeping task cannot receive another manual task.
      </p>
    </form>
  );
}

// ---------------------------------------------------------
// EXISTING TASK EDITOR
// ---------------------------------------------------------

function ExistingTaskForm({
  task,
  formId,
  busy,
  onBusyChange,
  onUpdated,
}) {
  const [form, setForm] = useState({
    priority: task.priority || "Normal",
    assignedTo: task.assignedTo || "",
    notes: task.notes || "",
  });

  const [operation, setOperation] = useState(null);

  const [confirmed, setConfirmed] = useState(false);

  const [error, setError] = useState("");

  const isOpen = OPEN_STATUSES.includes(
    task.status
  );

  const roomId = getRecordId(task.room);

  const actions =
    READINESS_ACTIONS[task.status] || [];

  const dirty =
    form.priority !== task.priority ||
    form.assignedTo !== (task.assignedTo || "") ||
    form.notes !== (task.notes || "");

  function update(key, value) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function field(key) {
    return {
      value: form[key],

      disabled: busy || !isOpen || Boolean(operation),

      onChange: (event) =>
        update(key, event.target.value),
    };
  }

  // -------------------------------------------------------
  // UPDATE TASK METADATA
  // -------------------------------------------------------

  async function saveMetadata(event) {
    event.preventDefault();

    if (busy || !isOpen || operation) return;

    setError("");

    if (!dirty) {
      setError("No task information has changed.");
      return;
    }

    onBusyChange(true);

    try {
      await adminApi.patch(
        `/housekeeping/${task._id}`,
        {
          priority: form.priority,
          assignedTo: form.assignedTo.trim(),
          notes: form.notes.trim(),
        }
      );

      onUpdated("Task information updated.");
    } catch (failure) {
      setError(
        failure.message ||
          "Unable to update task information."
      );
    } finally {
      onBusyChange(false);
    }
  }

  // -------------------------------------------------------
  // UPDATE ROOM READINESS
  // -------------------------------------------------------

  async function applyOperation() {
    if (
      busy ||
      !operation ||
      !confirmed ||
      !roomId
    ) {
      return;
    }

    setError("");
    onBusyChange(true);

    try {
      // Confirm that this task has not changed while
      // the administrator was reviewing the dialog.

      const latest = await adminApi.get(
        `/housekeeping/${task._id}`
      );

      if (
        latest.data.status !== task.status ||
        getRecordId(latest.data.room) !== roomId
      ) {
        setOperation(null);
        setConfirmed(false);

        onUpdated(
          "Task status changed. The latest record has been loaded."
        );

        return;
      }

      await adminApi.patch(
        `/rooms/${roomId}/housekeeping`,
        {
          housekeepingStatus: operation.readiness,
        }
      );

      onUpdated(
        operation.readiness === "Clean"
          ? "Inspection completed. Room marked as clean."
          : "Room readiness and task status updated."
      );
    } catch (failure) {
      setError(
        failure.message ||
          "Unable to update room readiness."
      );
    } finally {
      onBusyChange(false);
    }
  }

  return (
    <div className="ha-dialog-form">
      <AdminNotice
        type="error"
        message={error}
      />

      {/* TASK SUMMARY */}

      <div className="ha-dialog-summary">
        <div className="ha-dialog-summary-item">
          <span>Task status</span>

          <AdminStatusBadge
            status={task.status}
          />
        </div>

        <div className="ha-dialog-summary-item">
          <span>Room readiness</span>

          <AdminStatusBadge
            status={
              task.room?.housekeepingStatus ||
              "Unknown"
            }
          />
        </div>

        <div className="ha-dialog-summary-item">
          <span>Priority</span>

          <PriorityBadge priority={task.priority} />
        </div>
      </div>

      <div className="ha-dialog-columns">

        {/* LEFT — STAFF ASSIGNMENT AND NOTES */}

        <TaskSection
          title="Assignment & instructions"
          icon={UserRound}
        >
          <form
            id={formId}
            className="ha-dialog-form"
            onSubmit={saveMetadata}
          >
            <div className="ha-form-grid">
              <AdminField label="Assigned staff">
                <input
                  {...field("assignedTo")}
                  maxLength={100}
                  placeholder="Unassigned"
                />
              </AdminField>

              <AdminField label="Priority">
                <select {...field("priority")}>
                  {PRIORITIES.map((priority) => (
                    <option
                      key={priority}
                      value={priority}
                    >
                      {priority}
                    </option>
                  ))}
                </select>
              </AdminField>

              <AdminField
                label="Task instructions / notes"
                full
              >
                <textarea
                  {...field("notes")}
                  rows={4}
                  maxLength={1000}
                  placeholder="Add relevant housekeeping information"
                />
              </AdminField>
            </div>

            <AdminDetails
              items={[
                {
                  label: "Created",
                  value: formatDateTime(
                    task.createdAt
                  ),
                },
                {
                  label: "Linked reservation",
                  value:
                    task.booking?.bookingReference,
                },
                {
                  label: "Started",
                  value: formatDateTime(
                    task.startedAt
                  ),
                },
                {
                  label: "Completed",
                  value: formatDateTime(
                    task.completedAt
                  ),
                },
              ]}
            />

            {isOpen && (
              <div className="ha-operation-actions">
                <AdminSubmit
                  busy={busy}
                  disabled={
                    !dirty || Boolean(operation)
                  }
                >
                  Save task information
                </AdminSubmit>
              </div>
            )}
          </form>
        </TaskSection>

        {/* RIGHT — READINESS OPERATIONS */}

        <TaskSection
          title="Room readiness"
          icon={BedDouble}
        >
          <div className="ha-assigned-room">
            <div className="ha-assigned-room-icon">
              <BedDouble
                size={27}
                strokeWidth={1.5}
              />
            </div>

            <div>
              <span>Physical room</span>
              <strong>
                Room {task.room?.roomNumber || "—"}
              </strong>
            </div>
          </div>

          {isOpen && !operation && (
            <>
              {dirty && (
                <AdminNotice
                  type="warning"
                  message="Save your task information before changing room readiness."
                />
              )}

              <div className="ha-reservation-action-list">
                {actions.map((action) => {
                  const Icon = action.icon;

                  return (
                    <button
                      key={action.readiness}
                      type="button"
                      className="ha-reservation-action"
                      disabled={busy || dirty || !roomId}
                      onClick={() => {
                        setError("");
                        setConfirmed(false);
                        setOperation(action);
                      }}
                    >
                      <span className="ha-reservation-action-icon">
                        <Icon size={20} />
                      </span>

                      <span className="ha-reservation-action-content">
                        <strong>{action.label}</strong>
                        <small>{action.description}</small>
                      </span>

                      <ArrowRight size={17} />
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {operation && (
            <div className="ha-task-operation-confirm">
              <h3>{operation.label}</h3>

              <p className="ha-muted ha-small-text">
                {operation.description}
              </p>

              <label className="ha-task-confirm-checkbox">
                <input
                  type="checkbox"
                  checked={confirmed}
                  disabled={busy}
                  onChange={(event) =>
                    setConfirmed(event.target.checked)
                  }
                />

                <span>
                  I confirm that this room's physical
                  condition matches the selected update.
                </span>
              </label>

              {operation.readiness === "Clean" && (
                <AdminNotice
                  type="warning"
                  message="Passing inspection marks the room clean and completes its open housekeeping tasks."
                />
              )}

              <div className="ha-operation-actions">
                <button
                  type="button"
                  className="ha-button ha-button--secondary"
                  disabled={busy}
                  onClick={() => {
                    setOperation(null);
                    setConfirmed(false);
                  }}
                >
                  Go back
                </button>

                <button
                  type="button"
                  className="ha-button"
                  disabled={busy || !confirmed}
                  onClick={applyOperation}
                >
                  {busy ? "Updating…" : "Confirm update"}
                </button>
              </div>
            </div>
          )}

          {!isOpen && (
            <div className="ha-no-operations">
              <Clock3 size={30} strokeWidth={1.5} />

              <strong>Historical task</strong>

              <p>
                This task is closed and its original
                information is retained.
              </p>
            </div>
          )}
        </TaskSection>
      </div>
    </div>
  );
}

// ---------------------------------------------------------
// EXISTING TASK RETRIEVAL
// ---------------------------------------------------------

function ExistingTaskContent({
  taskId,
  formId,
  busy,
  onBusyChange,
  onUpdated,
}) {
  const detail = useAdminQuery(
    `/housekeeping/${taskId}`
  );

  const [notice, setNotice] = useState("");

  const [revision, setRevision] = useState(0);

  function updated(message) {
    setNotice(message);

    setRevision(
      (previous) => previous + 1
    );

    detail.refresh();
    onUpdated(message);
  }

  if (detail.loading) {
    return (
      <AdminLoading text="Loading task details…" />
    );
  }

  if (detail.error) {
    return (
      <AdminError
        message={detail.error}
        onRetry={detail.refresh}
      />
    );
  }

  if (!detail.data) return null;

  return (
    <div className="ha-dialog-form">
      <AdminNotice message={notice} />

      <div className="ha-task-detail-heading">
        <strong>{detail.data.type}</strong>

        <span>
          Room {detail.data.room?.roomNumber || "—"}
        </span>
      </div>

      <ExistingTaskForm
        key={`${taskId}-${revision}`}
        task={detail.data}
        formId={formId}
        busy={busy}
        onBusyChange={onBusyChange}
        onUpdated={updated}
      />
    </div>
  );
}

// ---------------------------------------------------------
// MAIN TASK DIALOG
// ---------------------------------------------------------

export default function HousekeepingTaskModal({
  taskId,
  onClose,
  onSaved,
}) {
  const formId = useId();

  const [busy, setBusy] = useState(false);

  const isCreating = !taskId;

  function created() {
    onSaved("Housekeeping task created successfully.");
    onClose();
  }

  return (
    <AdminModal
      open
      size="wide"
      className="ha-housekeeping-modal"
      title={
        isCreating
          ? "New housekeeping task"
          : "Housekeeping task"
      }
      description={
        isCreating
          ? "Schedule cleaning or room inspection."
          : "Manage staff assignment and room readiness."
      }
      busy={busy}
      onClose={onClose}
      footer={
        <>
          <span className="ha-modal-footer-note">
            Half Light · Housekeeping operations
          </span>

          <button
            type="button"
            className="ha-button ha-button--secondary"
            disabled={busy}
            onClick={onClose}
          >
            {isCreating ? "Cancel" : "Close task"}
          </button>

          {isCreating && (
            <AdminSubmit
              busy={busy}
              form={formId}
            >
              Create task
            </AdminSubmit>
          )}
        </>
      }
    >
      {isCreating ? (
        <CreateTaskForm
          formId={formId}
          busy={busy}
          onBusyChange={setBusy}
          onCreated={created}
        />
      ) : (
        <ExistingTaskContent
          taskId={taskId}
          formId={formId}
          busy={busy}
          onBusyChange={setBusy}
          onUpdated={onSaved}
        />
      )}
    </AdminModal>
  );
}