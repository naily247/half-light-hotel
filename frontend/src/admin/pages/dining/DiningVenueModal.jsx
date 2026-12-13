import { useId, useState } from "react";

import {
  Utensils,
  Clock3,
  CalendarDays,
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

const DAYS = [
  "Sun",
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
];

function makeSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function initialForm(venue) {
  return {
    name: venue?.name || "",
    slug: venue?.slug || "",
    category: venue?.category || "",
    description: venue?.description || "",
    openingTime: venue?.openingTime || "09:00",
    closingTime: venue?.closingTime || "22:00",
    operatingDays:
      venue?.operatingDays || [0, 1, 2, 3, 4, 5, 6],
    reservationDuration:
      venue?.reservationDuration ?? 90,
    acceptsReservations:
      venue?.acceptsReservations ?? true,
    isActive: venue?.isActive ?? true,
    displayOrder: venue?.displayOrder ?? 0,
  };
}

function Toggle({
  label,
  description,
  checked,
  disabled,
  onChange,
}) {
  return (
    <label className="ha-category-toggle">
      <span className="ha-category-toggle-text">
        <strong>{label}</strong>
        <small>{description}</small>
      </span>

      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) =>
          onChange(event.target.checked)
        }
      />

      <span
        className="ha-category-toggle-track"
        aria-hidden="true"
      >
        <span />
      </span>
    </label>
  );
}

export default function DiningVenueModal({
  venue,
  onClose,
  onSaved,
}) {
  const formId = useId();

  const editing = Boolean(venue?._id);

  const [form, setForm] = useState(
    () => initialForm(venue)
  );

  const [slugEdited, setSlugEdited] =
    useState(editing);

  const [activeTab, setActiveTab] =
    useState("general");

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function update(key, value) {
    setForm((previous) => ({
      ...previous,
      [key]: value,

      ...(key === "name" && !slugEdited
        ? { slug: makeSlug(value) }
        : {}),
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

  function toggleDay(day) {
    setForm((previous) => ({
      ...previous,

      operatingDays:
        previous.operatingDays.includes(day)
          ? previous.operatingDays.filter(
              (item) => item !== day
            )
          : [...previous.operatingDays, day].sort(
              (a, b) => a - b
            ),
    }));
  }

  function fail(message, tab) {
    setError(message);
    setActiveTab(tab);
  }

  async function submit(event) {
    event.preventDefault();

    if (busy) return;

    setError("");

    const body = {
      name: form.name.trim(),
      slug: form.slug.trim().toLowerCase(),
      category: form.category.trim(),
      description: form.description.trim(),
      openingTime: form.openingTime,
      closingTime: form.closingTime,
      operatingDays: [...form.operatingDays].sort(
        (a, b) => a - b
      ),
      reservationDuration:
        Number(form.reservationDuration),
      acceptsReservations: form.acceptsReservations,
      isActive: form.isActive,
      displayOrder: Number(form.displayOrder),
    };

    if (
      !body.name ||
      !body.category ||
      !body.description
    ) {
      return fail(
        "Name, category and description are required.",
        "general"
      );
    }

    if (
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(body.slug)
    ) {
      return fail(
        "Enter a valid lowercase venue slug.",
        "general"
      );
    }

    if (
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(
        body.openingTime
      ) ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(
        body.closingTime
      ) ||
      body.closingTime <= body.openingTime
    ) {
      return fail(
        "Closing time must be after opening time on the same day.",
        "schedule"
      );
    }

    if (!body.operatingDays.length) {
      return fail(
        "Select at least one operating day.",
        "schedule"
      );
    }

    if (
      !Number.isInteger(body.reservationDuration) ||
      body.reservationDuration < 30 ||
      body.reservationDuration > 360
    ) {
      return fail(
        "Reservation duration must be between 30 and 360 minutes.",
        "schedule"
      );
    }

    const toMinutes = (time) => {
      const [hours, minutes] =
        time.split(":").map(Number);

      return hours * 60 + minutes;
    };

    const operatingMinutes =
      toMinutes(body.closingTime) -
      toMinutes(body.openingTime);

    if (
      body.reservationDuration > operatingMinutes
    ) {
      return fail(
        "Reservation duration cannot exceed the venue's operating hours.",
        "schedule"
      );
    }

    if (
      !Number.isInteger(body.displayOrder) ||
      body.displayOrder < 0 ||
      body.displayOrder > 10000
    ) {
      return fail(
        "Enter a valid display order between 0 and 10000.",
        "general"
      );
    }

    setBusy(true);

    try {
      if (editing) {
        const original = initialForm(venue);

        const changes = Object.fromEntries(
          Object.entries(body).filter(
            ([key, value]) =>
              JSON.stringify(value) !==
              JSON.stringify(original[key])
          )
        );

        if (!Object.keys(changes).length) {
          onClose();
          return;
        }

        await adminApi.put(
          `/dining/venues/${venue._id}`,
          changes
        );
      } else {
        await adminApi.post(
          "/dining/venues",
          body
        );
      }

      onSaved(
        editing
          ? "Dining venue updated successfully."
          : "Dining venue created successfully."
      );

      onClose();
    } catch (failure) {
      setError(
        failure.message ||
          "Unable to save dining venue."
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
          ? `Manage ${venue.name}`
          : "Add dining venue"
      }
      description="Manage venue information and reservation settings."
      busy={busy}
      onClose={onClose}
      footer={
        <>
          <span className="ha-modal-footer-note">
            Existing reservations are protected by server validation.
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
            form={formId}
            busy={busy}
          >
            {editing
              ? "Save venue"
              : "Create venue"}
          </AdminSubmit>
        </>
      }
    >
      <form
        id={formId}
        className="ha-dialog-form"
        noValidate
        onSubmit={submit}
      >
        <AdminNotice type="error" message={error} />

        {/* INTERNAL NAVIGATION */}

        <div
          className="ha-dialog-tabs"
          role="group"
          aria-label="Dining venue editor views"
        >
          {[
            {
              value: "general",
              label: "Venue information",
              icon: Utensils,
            },
            {
              value: "schedule",
              label: "Schedule & reservations",
              icon: Clock3,
            },
          ].map((tab) => {
            const Icon = tab.icon;

            return (
              <button
                key={tab.value}
                type="button"
                disabled={busy}
                aria-pressed={activeTab === tab.value}
                className={[
                  "ha-dialog-tab",
                  activeTab === tab.value
                    ? "ha-dialog-tab--active"
                    : "",
                ].join(" ")}
                onClick={() =>
                  setActiveTab(tab.value)
                }
              >
                <Icon size={17} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* GENERAL INFORMATION */}

        {activeTab === "general" && (
          <div className="ha-dialog-columns">
            <section className="ha-dialog-section">
              <div className="ha-dialog-section-heading">
                <Utensils size={19} />
                <h3>Venue identity</h3>
              </div>

              <div className="ha-form-grid">
                <AdminField label="Venue name" full>
                  <input
                    {...field("name")}
                    maxLength={100}
                    placeholder="Ember Dining"
                  />
                </AdminField>

                <AdminField label="Venue slug" full>
                  <input
                    value={form.slug}
                    disabled={busy}
                    maxLength={100}
                    onChange={(event) => {
                      setSlugEdited(true);

                      update(
                        "slug",
                        event.target.value
                      );
                    }}
                  />
                </AdminField>

                <AdminField label="Category">
                  <input
                    {...field("category")}
                    maxLength={100}
                    placeholder="Restaurant"
                  />
                </AdminField>

                <AdminField label="Display order">
                  <input
                    {...field("displayOrder")}
                    type="number"
                    min={0}
                    max={10000}
                    step={1}
                  />
                </AdminField>
              </div>
            </section>

            <section className="ha-dialog-section">
              <div className="ha-dialog-section-heading">
                <Utensils size={19} />
                <h3>Venue description</h3>
              </div>

              <AdminField label="Description" full>
                <textarea
                  {...field("description")}
                  rows={9}
                  maxLength={2000}
                  placeholder="Describe the dining experience."
                />
              </AdminField>

              <div className="ha-character-count">
                {form.description.length} / 2000
              </div>
            </section>
          </div>
        )}

        {/* OPERATING SCHEDULE */}

        {activeTab === "schedule" && (
          <div className="ha-dialog-columns">
            <section className="ha-dialog-section">
              <div className="ha-dialog-section-heading">
                <CalendarDays size={19} />
                <h3>Operating schedule</h3>
              </div>

              <div className="ha-form-grid">
                <AdminField label="Opening time">
                  <input
                    {...field("openingTime")}
                    type="time"
                  />
                </AdminField>

                <AdminField label="Closing time">
                  <input
                    {...field("closingTime")}
                    type="time"
                  />
                </AdminField>

                <div className="ha-field--full">
                  <span className="ha-dining-field-label">
                    Operating days
                  </span>

                  <div
                    className="ha-dining-day-picker"
                    role="group"
                    aria-label="Operating days"
                  >
                    {DAYS.map((day, index) => (
                      <button
                        key={day}
                        type="button"
                        disabled={busy}
                        aria-pressed={
                          form.operatingDays.includes(index)
                        }
                        className={[
                          "ha-dining-day",
                          form.operatingDays.includes(index)
                            ? "ha-dining-day--selected"
                            : "",
                        ].join(" ")}
                        onClick={() => toggleDay(index)}
                      >
                        {day}
                      </button>
                    ))}
                  </div>
                </div>

                <AdminField
                  label="Reservation duration (minutes)"
                  full
                >
                  <input
                    {...field("reservationDuration")}
                    type="number"
                    min={30}
                    max={360}
                    step={1}
                  />
                </AdminField>
              </div>
            </section>

            <section className="ha-dialog-section">
              <div className="ha-dialog-section-heading">
                <Clock3 size={19} />
                <h3>Reservation controls</h3>
              </div>

              <div className="ha-dialog-column">
                <Toggle
                  label="Active venue"
                  description="Venue is operational within the hotel."
                  checked={form.isActive}
                  disabled={busy}
                  onChange={(value) =>
                    update("isActive", value)
                  }
                />

                <Toggle
                  label="Accept reservations"
                  description="Allow new dining reservation requests."
                  checked={form.acceptsReservations}
                  disabled={busy}
                  onChange={(value) =>
                    update(
                      "acceptsReservations",
                      value
                    )
                  }
                />

                {!form.isActive && (
                  <AdminNotice
                    type="warning"
                    message="This venue will be inactive. Existing reservation safeguards remain in effect."
                  />
                )}

                <p className="ha-muted ha-small-text">
                  Overnight operating schedules are not
                  supported by the current reservation system.
                </p>
              </div>
            </section>
          </div>
        )}
      </form>
    </AdminModal>
  );
}