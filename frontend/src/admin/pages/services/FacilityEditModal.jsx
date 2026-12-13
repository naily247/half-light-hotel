import { useId, useState } from "react";

import {
  Waves,
  Settings2,
  Clock3,
  Info,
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

// ---------------------------------------------------------
// FACILITY CONFIGURATION
// ---------------------------------------------------------

import {
  FACILITY_CATEGORIES,
} from "./serviceConstants.js";

const TABS = [
  {
    value: "general",
    label: "Facility information",
    icon: Waves,
  },
  {
    value: "operations",
    label: "Operations & Access",
    icon: Settings2,
  },
];

function makeSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function initialForm(facility) {
  return {
    name: facility?.name || "",
    slug: facility?.slug || "",
    category: facility?.category || "Recreation",
    description: facility?.description || "",

    operatingHours:
      facility?.operatingHours || "",

    accessInformation:
      facility?.accessInformation || "",

    acceptsRequests:
      facility?.acceptsRequests ?? false,

    isActive:
      facility?.isActive ?? true,

    displayOrder:
      facility?.displayOrder ?? 0,
  };
}

// ---------------------------------------------------------
// SHARED SECTION
// ---------------------------------------------------------

function Section({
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
// TOGGLE CONTROL
// ---------------------------------------------------------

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

// ---------------------------------------------------------
// FACILITY EDITOR
// ---------------------------------------------------------

export default function FacilityEditModal({
  facility,
  onClose,
  onSaved,
}) {
  const formId = useId();

  const editing =
    Boolean(facility?._id);

  const [form, setForm] = useState(
    () => initialForm(facility)
  );

  const [activeTab, setActiveTab] =
    useState("general");

  const [slugEdited, setSlugEdited] =
    useState(editing);

  const [busy, setBusy] =
    useState(false);

  const [error, setError] =
    useState("");

  const [confirmClose, setConfirmClose] =
    useState(false);

  const dirty =
    JSON.stringify(form) !==
    JSON.stringify(initialForm(facility));

  // -------------------------------------------------------
  // FORM CONTROLS
  // -------------------------------------------------------

  function update(key, value) {
    setForm((previous) => ({
      ...previous,

      [key]: value,

      ...(key === "name" && !slugEdited
        ? {
            slug: makeSlug(value),
          }
        : {}),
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

  function fail(message, tab) {
    setError(message);
    setActiveTab(tab);
  }

  function requestClose() {
    if (busy) return;

    if (dirty) {
      setConfirmClose(true);
      return;
    }

    onClose();
  }

  // -------------------------------------------------------
  // CREATE OR UPDATE FACILITY
  // -------------------------------------------------------

  async function submit(event) {
    event.preventDefault();

    if (busy || confirmClose) return;

    setError("");

    const body = {
      name: form.name.trim(),

      slug:
        form.slug.trim().toLowerCase(),

      category: form.category,

      description:
        form.description.trim(),

      operatingHours:
        form.operatingHours.trim(),

      accessInformation:
        form.accessInformation.trim(),

      acceptsRequests:
        form.acceptsRequests,

      isActive:
        form.isActive,

      displayOrder:
        Number(form.displayOrder),
    };

    // GENERAL INFORMATION VALIDATION

    if (
      !body.name ||
      body.name.length > 100
    ) {
      return fail(
        "Enter a valid facility name.",
        "general"
      );
    }

    if (
      body.slug.length > 100 ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(
        body.slug
      )
    ) {
      return fail(
        "Enter a valid lowercase facility slug.",
        "general"
      );
    }

    if (
      !FACILITY_CATEGORIES.includes(
        body.category
      )
    ) {
      return fail(
        "Select a valid facility category.",
        "general"
      );
    }

    if (
      !body.description ||
      body.description.length > 2000
    ) {
      return fail(
        "Enter a facility description of up to 2000 characters.",
        "general"
      );
    }

    if (
      String(form.displayOrder).trim() === "" ||
      !Number.isInteger(body.displayOrder) ||
      body.displayOrder < 0 ||
      body.displayOrder > 10000
    ) {
      return fail(
        "Display order must be between 0 and 10000.",
        "general"
      );
    }

    // OPERATIONS VALIDATION

    if (
      body.operatingHours.length > 200
    ) {
      return fail(
        "Operating hours must not exceed 200 characters.",
        "operations"
      );
    }

    if (
      body.accessInformation.length > 500
    ) {
      return fail(
        "Access information must not exceed 500 characters.",
        "operations"
      );
    }

    setBusy(true);

    try {
      if (editing) {
        const original =
          initialForm(facility);

        const changes =
          Object.fromEntries(
            Object.entries(body).filter(
              ([key, value]) =>
                value !== original[key]
            )
          );

        if (
          !Object.keys(changes).length
        ) {
          onClose();
          return;
        }

        await adminApi.put(
          `/facilities/${facility._id}`,
          changes
        );

      } else {
        await adminApi.post(
          "/facilities",
          body
        );
      }

      onSaved(
        editing
          ? "Facility updated successfully."
          : "Facility created successfully."
      );

      onClose();

    } catch (failure) {
      setError(
        failure.message ||
          "Unable to save facility information."
      );

    } finally {
      setBusy(false);
    }
  }

  // -------------------------------------------------------
  // FACILITY EDITOR INTERFACE
  // -------------------------------------------------------

  return (
    <AdminModal
      open
      size="wide"

      className="ha-facility-edit-modal"

      title={
        editing
          ? `Manage ${facility.name}`
          : "Add facility"
      }

      description="Facility information, access arrangements and operational settings."

      busy={busy}
      onClose={requestClose}

      footer={
        <>
          <span className="ha-modal-footer-note">
            {dirty
              ? "You have unsaved facility changes."
              : "Half Light · Facilities management"}
          </span>

          <button
            type="button"

            className="ha-button ha-button--secondary"

            disabled={busy}

            onClick={requestClose}
          >
            Cancel
          </button>

          <AdminSubmit
            form={formId}

            busy={busy}

            disabled={
              confirmClose ||
              (editing && !dirty)
            }
          >
            {editing
              ? "Save facility"
              : "Create facility"}
          </AdminSubmit>
        </>
      }
    >

      {/* UNSAVED CHANGES CONFIRMATION */}

      {confirmClose && (
        <div className="ha-guest-discard-confirm">

          <div>
            <strong>
              Discard unsaved changes?
            </strong>

            <p>
              Your unsaved facility information
              will be lost.
            </p>
          </div>

          <div className="ha-operation-actions">

            <button
              type="button"

              className="ha-button ha-button--secondary"

              onClick={() =>
                setConfirmClose(false)
              }
            >
              Continue editing
            </button>

            <button
              type="button"

              className="ha-button ha-button--danger"

              onClick={onClose}
            >
              Discard changes
            </button>

          </div>
        </div>
      )}

      <div hidden={confirmClose}>

        <form
          id={formId}

          className="ha-dialog-form"

          noValidate

          onSubmit={submit}
        >

          <AdminNotice
            type="error"
            message={error}
          />

          {/* FACILITY SUMMARY */}

          <div className="ha-dialog-summary">

            <div className="ha-dialog-summary-item">
              <span>Facility category</span>

              <strong>
                {form.category}
              </strong>
            </div>

            <div className="ha-dialog-summary-item">
              <span>Operational status</span>

              <strong>
                {form.isActive
                  ? "Active"
                  : "Inactive"}
              </strong>
            </div>

            <div className="ha-dialog-summary-item">
              <span>Guest requests</span>

              <strong>
                {form.isActive &&
                form.acceptsRequests
                  ? "Enabled"
                  : "Disabled"}
              </strong>
            </div>

          </div>

          {/* INTERNAL NAVIGATION */}

          <div
            className="ha-dialog-tabs"

            role="group"

            aria-label="Facility editor views"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;

              return (
                <button
                  key={tab.value}

                  type="button"

                  disabled={busy}

                  aria-pressed={
                    activeTab === tab.value
                  }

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

          {/* ===========================================
              FACILITY INFORMATION
              =========================================== */}

          {activeTab === "general" && (
            <div className="ha-dialog-columns">

              <Section
                title="Facility identity"

                icon={Waves}
              >

                <div className="ha-form-grid">

                  <AdminField
                    label="Facility name"

                    full
                  >
                    <input
                      {...field("name")}

                      required

                      maxLength={100}

                      placeholder="Wellness Sanctuary"
                    />
                  </AdminField>

                  <AdminField
                    label="Facility slug"

                    full
                  >
                    <input
                      value={form.slug}

                      disabled={busy}

                      required

                      maxLength={100}

                      placeholder="wellness-sanctuary"

                      onChange={(event) => {
                        setSlugEdited(true);

                        update(
                          "slug",
                          event.target.value
                        );
                      }}
                    />
                  </AdminField>

                  <AdminField
                    label="Category"
                  >
                    <select
                      {...field("category")}
                    >
                      {FACILITY_CATEGORIES.map(
                        (category) => (
                          <option
                            key={category}

                            value={category}
                          >
                            {category}
                          </option>
                        )
                      )}
                    </select>
                  </AdminField>

                  <AdminField
                    label="Display order"
                  >
                    <input
                      {...field("displayOrder")}

                      type="number"

                      min={0}

                      max={10000}

                      step={1}

                      required
                    />
                  </AdminField>

                </div>

              </Section>

              <Section
                title="Facility description"

                icon={Info}
              >
                <AdminField
                  label="Description"

                  full
                >
                  <textarea
                    {...field("description")}

                    required

                    rows={8}

                    maxLength={2000}

                    placeholder="Describe the experience, facilities and amenities available to guests."
                  />
                </AdminField>

                <div className="ha-character-count">
                  {form.description.length}
                  {" / 2000"}
                </div>
              </Section>

            </div>
          )}

          {/* ===========================================
              OPERATIONS AND ACCESS
              =========================================== */}

          {activeTab === "operations" && (
            <div className="ha-dialog-columns">

              <Section
                title="Operating hours & access"

                icon={Clock3}
              >

                <div className="ha-dialog-column">

                  <AdminField
                    label="Operating hours"

                    full
                  >
                    <input
                      {...field("operatingHours")}

                      maxLength={200}

                      placeholder="Daily, 07:00 – 20:00"
                    />
                  </AdminField>

                  <AdminField
                    label="Guest access information"

                    full
                  >
                    <textarea
                      {...field("accessInformation")}

                      rows={5}

                      maxLength={500}

                      placeholder="Access requirements, age restrictions or advance arrangements."
                    />
                  </AdminField>

                  <div className="ha-character-count">
                    {form.accessInformation.length}
                    {" / 500"}
                  </div>

                </div>

              </Section>

              <Section
                title="Operational controls"

                icon={Settings2}
              >

                <div className="ha-dialog-column">

                  <Toggle
                    label="Active facility"

                    description="Include this facility in the active hotel catalog."

                    checked={form.isActive}

                    disabled={busy}

                    onChange={(value) =>
                      update(
                        "isActive",
                        value
                      )
                    }
                  />

                  <Toggle
                    label="Accept service requests"

                    description="Allow guests to submit requests for this facility."

                    checked={form.acceptsRequests}

                    disabled={
                      busy || !form.isActive
                    }

                    onChange={(value) =>
                      update(
                        "acceptsRequests",
                        value
                      )
                    }
                  />

                  {!form.isActive && (
                    <AdminNotice
                      type="warning"

                      message="Inactive facilities are excluded from the public facility catalog and cannot accept new facility requests."
                    />
                  )}

                  {form.isActive &&
                    !form.acceptsRequests && (
                      <AdminNotice
                        message="This facility remains active but does not accept advance service requests."
                      />
                    )}

                  <p className="ha-muted ha-small-text">
                    Operating hours and access
                    information are descriptive.
                    They do not automatically reserve
                    facility capacity or confirm
                    appointment times.
                  </p>

                </div>

              </Section>

            </div>
          )}

        </form>

      </div>

    </AdminModal>
  );
}