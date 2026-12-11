import {
  useId,
  useState,
} from "react";

import {
  BedDouble,
  Wrench,
  Sparkles,
} from "lucide-react";

import {
  adminApi,
} from "../../api/adminApi.js";

import {
  AdminModal,
  AdminNotice,
  AdminStatusBadge,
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

const ROOM_STATUSES = [
  {
    value: "Available",
    label: "Operational",
  },
  {
    value: "Maintenance",
    label: "Under maintenance",
  },
  {
    value: "Inactive",
    label: "Inactive",
  },
];

const HOUSEKEEPING_STATUSES = [
  "Clean",
  "Dirty",
  "Cleaning",
  "Inspection Required",
];

function initialForm(room) {
  return {
    roomNumber:
      room?.roomNumber || "",

    roomType:
      getRecordId(room?.roomType),

    floor:
      room?.floor ?? 1,

    status:
      room?.status || "Available",

    maintenanceReason:
      room?.maintenanceReason || "",

    notes:
      room?.notes || "",
  };
}

// ---------------------------------------------------------
// HOUSEKEEPING CONTROLS
// ---------------------------------------------------------

function RoomHousekeeping({
  room,
  busy,
  onBusyChange,
  onUpdated,
}) {
  const formId = useId();

  const [status, setStatus] = useState(
    room.housekeepingStatus || "Inspection Required"
  );

  const [error, setError] =
    useState("");

  async function submit(event) {
    event.preventDefault();

    if (busy) return;

    setError("");

    onBusyChange(true);

    try {
      const response =
        await adminApi.patch(
          `/rooms/${room._id}/housekeeping`,
          {
            housekeepingStatus: status,
          }
        );

      onUpdated(
        response.data,
        "Housekeeping status updated."
      );

    } catch (failure) {
      setError(failure.message);

    } finally {
      onBusyChange(false);
    }
  }

  return (
    <form
      id={formId}

      className="ha-operation-form"

      onSubmit={submit}
    >
      <AdminNotice
        type="error"
        message={error}
      />

      <AdminDetails
        items={[
          {
            label: "Current readiness",
            value: (
              <AdminStatusBadge
                status={room.housekeepingStatus}
              />
            ),
          },

          {
            label: "Last cleaned",
            value: formatDateTime(
              room.lastCleanedAt
            ),
          },
        ]}
      />

      <AdminField
        label="Update housekeeping status"
        full
      >
        <select
          value={status}

          disabled={busy}

          onChange={(event) =>
            setStatus(event.target.value)
          }
        >
          {HOUSEKEEPING_STATUSES.map(
            (item) => (
              <option
                key={item}
                value={item}
              >
                {item}
              </option>
            )
          )}
        </select>
      </AdminField>

      {status === "Clean" && (
        <AdminNotice
          type="warning"
          message="Marking this room as clean completes its outstanding housekeeping tasks. Confirm that cleaning and inspection have actually been completed."
        />
      )}

      <div className="ha-operation-actions">
        <AdminSubmit
          busy={busy}

          disabled={
            status === room.housekeepingStatus
          }
        >
          Update readiness
        </AdminSubmit>
      </div>
    </form>
  );
}

// ---------------------------------------------------------
// ROOM EDITING DIALOG
// ---------------------------------------------------------

export default function RoomEditModal({
  room,
  roomTypes = [],
  onClose,
  onSaved,
}) {
  const formId = useId();

  const isEditing = Boolean(room?._id);

  const [currentRoom, setCurrentRoom] =
    useState(room || null);

  const [form, setForm] =
    useState(() => initialForm(room));

  const [busy, setBusy] =
    useState(false);

  const [error, setError] =
    useState("");

  const [notice, setNotice] =
    useState("");

  const availableCategories =
    roomTypes.filter(
      (item) =>
        item.isActive ||
        item._id === form.roomType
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
        update(
          key,
          event.target.value
        ),
    };
  }

  // -------------------------------------------------------
  // CREATE OR UPDATE PHYSICAL ROOM
  // -------------------------------------------------------

  async function submit(event) {
    event.preventDefault();

    if (busy) return;

    setError("");
    setNotice("");

    if (
      form.status === "Maintenance" &&
      !form.maintenanceReason.trim()
    ) {
      setError(
        "Enter the reason this room requires maintenance."
      );

      return;
    }

    const floor = Number(form.floor);

    if (
      !Number.isInteger(floor) ||
      floor < 0 ||
      floor > 100
    ) {
      setError(
        "Enter a valid floor number."
      );

      return;
    }

    const body = {
      roomNumber:
        form.roomNumber.trim(),

      roomType:
        form.roomType,

      floor,

      status:
        form.status,

      notes:
        form.notes.trim(),

      maintenanceReason:
        form.status === "Available"

          ? ""

          : form.maintenanceReason.trim(),
    };

    setBusy(true);

    try {
      if (isEditing) {
        // Only submit changed fields.
        const original =
          initialForm(currentRoom);

        const changes =
          Object.fromEntries(
            Object.entries(body).filter(
              ([key, value]) =>
                value !== original[key]
            )
          );

        if (!Object.keys(changes).length) {
          setNotice(
            "No room information has changed."
          );

          return;
        }

        await adminApi.put(
          `/rooms/${room._id}`,
          changes
        );

      } else {
        await adminApi.post(
          "/rooms",
          body
        );
      }

      onSaved(
        isEditing
          ? "Room information updated."
          : "Physical room created."
      );

      onClose();

    } catch (failure) {
      setError(failure.message);

    } finally {
      setBusy(false);
    }
  }

  // -------------------------------------------------------
  // HOUSEKEEPING UPDATE
  // -------------------------------------------------------

  function housekeepingUpdated(
    updatedRoom,
    message
  ) {
    setCurrentRoom((previous) => ({
      ...previous,
      ...updatedRoom,
    }));

    setNotice(message);

    onSaved(message);
  }

  // -------------------------------------------------------
  // DIALOG INTERFACE
  // -------------------------------------------------------

  return (
    <AdminModal
      open

      size="wide"

      title={
        isEditing
          ? `Room ${currentRoom.roomNumber}`
          : "Add physical room"
      }

      description={
        isEditing
          ? "Manage room information and operational readiness."
          : "Register a room in the accommodation inventory."
      }

      busy={busy}

      onClose={onClose}

      footer={
        <>
          <span className="ha-modal-footer-note">
            Inventory changes are validated
            against active reservations.
          </span>

          <button
            type="button"

            className="ha-button ha-button--secondary"

            onClick={onClose}

            disabled={busy}
          >
            Close
          </button>

          <AdminSubmit
            form={formId}

            busy={busy}
          >
            {isEditing
              ? "Save room information"
              : "Create room"}
          </AdminSubmit>
        </>
      }
    >
      <div className="ha-dialog-form">

        <AdminNotice
          message={notice}
        />

        <AdminNotice
          type="error"

          message={error}
        />

        <div className="ha-dialog-columns">

          {/* ROOM INFORMATION */}

          <section className="ha-dialog-section">

            <div className="ha-dialog-section-heading">
              <BedDouble size={20} />

              <h3>
                Room information
              </h3>
            </div>

            <form
              id={formId}

              className="ha-dialog-form"

              onSubmit={submit}
            >
              <div className="ha-form-grid">

                <AdminField label="Room number">
                  <input
                    {...field("roomNumber")}

                    required

                    maxLength={20}

                    placeholder="101"
                  />
                </AdminField>

                <AdminField label="Floor">
                  <input
                    {...field("floor")}

                    type="number"

                    min={0}

                    max={100}

                    step={1}

                    required
                  />
                </AdminField>

                <AdminField
                  label="Room category"

                  full
                >
                  <select
                    {...field("roomType")}

                    required
                  >
                    <option value="">
                      Select category
                    </option>

                    {availableCategories.map(
                      (item) => (
                        <option
                          key={item._id}

                          value={item._id}
                        >
                          {item.name}

                          {!item.isActive
                            ? " (Inactive)"
                            : ""}
                        </option>
                      )
                    )}
                  </select>
                </AdminField>

                <AdminField
                  label="Operational status"

                  full
                >
                  <select
                    {...field("status")}
                  >
                    {ROOM_STATUSES.map(
                      (item) => (
                        <option
                          key={item.value}

                          value={item.value}
                        >
                          {item.label}
                        </option>
                      )
                    )}
                  </select>
                </AdminField>

                {form.status !== "Available" && (
                  <AdminField
                    label="Maintenance / inactivity reason"

                    full
                  >
                    <textarea
                      {...field("maintenanceReason")}

                      required={
                        form.status === "Maintenance"
                      }

                      maxLength={500}

                      rows={2}
                    />
                  </AdminField>
                )}

                <AdminField
                  label="Internal notes"

                  full
                >
                  <textarea
                    {...field("notes")}

                    maxLength={1000}

                    rows={3}

                    placeholder="Room-specific information"
                  />
                </AdminField>

              </div>
            </form>

          </section>

          {/* READINESS AND INVENTORY CONTROLS */}

          <div className="ha-dialog-column">

            {isEditing ? (
              <section className="ha-dialog-section">

                <div className="ha-dialog-section-heading">
                  <Sparkles size={19} />

                  <h3>
                    Housekeeping readiness
                  </h3>
                </div>

                <RoomHousekeeping
                  key={
                    `${currentRoom._id}-${currentRoom.housekeepingStatus}`
                  }

                  room={currentRoom}

                  busy={busy}

                  onBusyChange={setBusy}

                  onUpdated={housekeepingUpdated}
                />

              </section>

            ) : (
              <section className="ha-dialog-section">

                <div className="ha-dialog-section-heading">
                  <Sparkles size={19} />

                  <h3>
                    Initial readiness
                  </h3>
                </div>

                <AdminDetails
                  items={[
                    {
                      label: "Initial housekeeping status",

                      value: (
                        <AdminStatusBadge status="Clean" />
                      ),

                      full: true,
                    },
                  ]}
                />

                <p className="ha-muted ha-small-text">
                  The current backend initializes
                  newly registered rooms as clean.
                  Verify their physical readiness before
                  using them for guest stays.
                </p>

              </section>
            )}

            <section className="ha-dialog-section">

              <div className="ha-dialog-section-heading">
                <Wrench size={19} />

                <h3>
                  Inventory safeguards
                </h3>
              </div>

              <div className="ha-room-safeguards">
                <p>
                  <strong>Operational</strong>

                  <span>
                    Included in usable room inventory.
                    It may still have reservations.
                  </span>
                </p>

                <p>
                  <strong>Maintenance</strong>

                  <span>
                    Temporarily removed from
                    reservation inventory.
                  </span>
                </p>

                <p>
                  <strong>Inactive</strong>

                  <span>
                    Retained in the system but
                    unavailable for future allocation.
                  </span>
                </p>
              </div>

            </section>

          </div>

        </div>
      </div>
    </AdminModal>
  );
}