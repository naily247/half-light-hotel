import { useId, useState } from "react";

import {
  Utensils,
  Settings2,
} from "lucide-react";

import { adminApi } from "../../api/adminApi.js";

import {
  AdminModal,
  AdminNotice,
} from "../../components/ui/AdminUI.jsx";

import {
  AdminField,
  AdminSubmit,
} from "../../components/ui/AdminWorkspace.jsx";

function initialForm(table) {
  return {
    tableNumber: table?.tableNumber || "",
    capacity: table?.capacity ?? 4,
    location: table?.location || "",
    status: table?.status || "Available",
    notes: table?.notes || "",
  };
}

export default function DiningTableModal({
  venue,
  table,
  onClose,
  onSaved,
}) {
  const formId = useId();

  const editing = Boolean(table?._id);

  const [form, setForm] = useState(
    () => initialForm(table)
  );

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function field(key) {
    return {
      value: form[key],
      disabled: busy,

      onChange: (event) =>
        setForm((previous) => ({
          ...previous,
          [key]: event.target.value,
        })),
    };
  }

  async function submit(event) {
    event.preventDefault();

    if (busy) return;

    setError("");

    const body = {
      tableNumber: form.tableNumber.trim(),
      capacity: Number(form.capacity),
      location: form.location.trim(),
      status: form.status,
      notes: form.notes.trim(),
    };

    if (
      !body.tableNumber ||
      !Number.isInteger(body.capacity) ||
      body.capacity < 1 ||
      body.capacity > 12
    ) {
      setError(
        "Enter a table number and capacity between 1 and 12."
      );

      return;
    }

    const endpoint =
      `/dining/venues/${venue._id}/tables`;

    setBusy(true);

    try {
      if (editing) {
        const original = initialForm(table);

        const changes = Object.fromEntries(
          Object.entries(body).filter(
            ([key, value]) =>
              value !== original[key]
          )
        );

        if (!Object.keys(changes).length) {
          onClose();
          return;
        }

        await adminApi.put(
          `${endpoint}/${table._id}`,
          changes
        );
      } else {
        await adminApi.post(
          endpoint,
          body
        );
      }

      onSaved(
        editing
          ? "Dining table updated successfully."
          : "Dining table created successfully."
      );

      onClose();
    } catch (failure) {
      setError(
        failure.message ||
          "Unable to save dining table."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <AdminModal
      open
      size="wide"
      title={
        editing
          ? `Table ${table.tableNumber}`
          : "Add dining table"
      }
      description={venue.name}
      busy={busy}
      onClose={onClose}
      footer={
        <>
          <span className="ha-modal-footer-note">
            Existing reservations are protected by inventory validation.
          </span>

          <button
            type="button"
            className="ha-button ha-button--secondary"
            disabled={busy}
            onClick={onClose}
          >
            Cancel
          </button>

          <AdminSubmit
            busy={busy}
            form={formId}
          >
            {editing ? "Save table" : "Create table"}
          </AdminSubmit>
        </>
      }
    >
      <form
        id={formId}
        className="ha-dialog-form"
        onSubmit={submit}
      >
        <AdminNotice type="error" message={error} />

        <div className="ha-dialog-columns">
          <section className="ha-dialog-section">
            <div className="ha-dialog-section-heading">
              <Utensils size={19} />
              <h3>Table information</h3>
            </div>

            <div className="ha-form-grid">
              <AdminField label="Table number">
                <input
                  {...field("tableNumber")}
                  required
                  maxLength={30}
                />
              </AdminField>

              <AdminField label="Seating capacity">
                <input
                  {...field("capacity")}
                  type="number"
                  min={1}
                  max={12}
                  step={1}
                  required
                />
              </AdminField>

              <AdminField label="Location" full>
                <input
                  {...field("location")}
                  maxLength={100}
                  placeholder="Terrace, indoor, window-side"
                />
              </AdminField>

              <AdminField
                label="Operational status"
                full
              >
                <select {...field("status")}>
                  <option value="Available">
                    Operational
                  </option>

                  <option value="Maintenance">
                    Maintenance
                  </option>

                  <option value="Inactive">
                    Inactive
                  </option>
                </select>
              </AdminField>
            </div>
          </section>

          <section className="ha-dialog-section">
            <div className="ha-dialog-section-heading">
              <Settings2 size={19} />
              <h3>Operational notes</h3>
            </div>

            <AdminField label="Internal notes" full>
              <textarea
                {...field("notes")}
                rows={5}
                maxLength={500}
                placeholder="Table-specific information"
              />
            </AdminField>

            <div className="ha-character-count">
              {form.notes.length} / 500
            </div>

            {form.status !== "Available" && (
              <AdminNotice
                type="warning"
                message="This table will not be eligible for new reservations while unavailable."
              />
            )}
          </section>
        </div>
      </form>
    </AdminModal>
  );
}