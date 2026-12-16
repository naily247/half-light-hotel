import { useState } from "react";
import {
  Building2, Users, Settings2, MapPin,
  FileText, Image, Info, Save,
} from "lucide-react";

import { adminApi } from "../../api/adminApi.js";

import {
  AdminModal, AdminNotice, AdminStatusBadge,
} from "../../components/ui/AdminUI.jsx";

import {
  AdminField, AdminSubmit, AdminDetails,
} from "../../components/ui/AdminWorkspace.jsx";

import {
  formatMoney, formatNumber,
} from "../../utils/adminFormatters.js";

// ---------------------------------------------------------
// CONFIGURATION
// ---------------------------------------------------------

const TABS = [
  { value: "general", label: "General information", icon: Building2 },
  { value: "facilities", label: "Capacity & facilities", icon: Users },
  { value: "visibility", label: "Pricing & visibility", icon: Settings2 },
];

const LIMITS = {
  name: 100,
  description: 2000,
  shortDescription: 250,
  location: 150,
  arrayItems: 30,
  arrayItemLength: 500,
};

function createSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function toLines(value) {
  return Array.isArray(value) ? value.join("\n") : "";
}

function readLines(value) {
  return [
    ...new Set(
      value.split(/\r?\n/)
        .map((item) => item.trim())
        .filter(Boolean)
    ),
  ];
}

function getInitialForm(space) {
  return {
    name: space?.name || "",
    slug: space?.slug || "",
    description: space?.description || "",
    shortDescription: space?.shortDescription || "",
    capacity: String(space?.capacity ?? ""),
    area: String(space?.area ?? 0),
    location: space?.location || "",
    amenities: toLines(space?.amenities),
    eventTypes: toLines(space?.eventTypes),
    images: toLines(space?.images),
    startingPrice: String(space?.startingPrice ?? 0),
    isFeatured: space?.isFeatured ?? false,
    isActive: space?.isActive ?? true,
    displayOrder: String(space?.displayOrder ?? 0),
  };
}

function parseNumber(value) {
  const text = String(value).trim();

  if (!text) return null;

  const number = Number(text);

  return Number.isFinite(number) ? number : null;
}

function getPayload(form) {
  return {
    name: form.name.trim(),
    slug: form.slug.trim().toLowerCase(),
    description: form.description.trim(),
    shortDescription: form.shortDescription.trim(),
    capacity: parseNumber(form.capacity),
    area: parseNumber(form.area),
    location: form.location.trim(),
    amenities: readLines(form.amenities),
    eventTypes: readLines(form.eventTypes),
    images: readLines(form.images),
    startingPrice: parseNumber(form.startingPrice),
    isFeatured: form.isFeatured,
    isActive: form.isActive,
    displayOrder: parseNumber(form.displayOrder),
  };
}

function getChangedFields(initial, current) {
  return Object.fromEntries(
    Object.entries(current).filter(
      ([key, value]) =>
        JSON.stringify(value) !== JSON.stringify(initial[key])
    )
  );
}

// ---------------------------------------------------------
// VALIDATION
// ---------------------------------------------------------

function validateForm(form) {
  const data = getPayload(form);

  if (!data.name || data.name.length > LIMITS.name) {
    return {
      tab: "general",
      message: "Enter a valid event space name of up to 100 characters.",
    };
  }

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.slug)) {
    return {
      tab: "general",
      message: "Enter a valid slug containing lowercase letters, numbers and hyphens.",
    };
  }

  if (
    !data.description ||
    data.description.length > LIMITS.description
  ) {
    return {
      tab: "general",
      message: "Enter an event space description of up to 2000 characters.",
    };
  }

  if (data.shortDescription.length > LIMITS.shortDescription) {
    return {
      tab: "general",
      message: "Short description must not exceed 250 characters.",
    };
  }

  if (data.location.length > LIMITS.location) {
    return {
      tab: "general",
      message: "Location must not exceed 150 characters.",
    };
  }

  if (
    !Number.isSafeInteger(data.capacity) ||
    data.capacity < 1
  ) {
    return {
      tab: "facilities",
      message: "Guest capacity must be a positive whole number.",
    };
  }

  if (data.area === null || data.area < 0) {
    return {
      tab: "facilities",
      message: "Venue area must be a non-negative number.",
    };
  }

  for (const field of ["amenities", "eventTypes", "images"]) {
    if (
      data[field].length > LIMITS.arrayItems ||
      data[field].some(
        (item) => item.length > LIMITS.arrayItemLength
      )
    ) {
      const labels = {
        amenities: "Amenities",
        eventTypes: "Supported event types",
        images: "Image references",
      };

      return {
        tab: field === "images" ? "visibility" : "facilities",
        message: `${labels[field]} must contain no more than 30 entries, with a maximum of 500 characters per entry.`,
      };
    }
  }

  if (
    data.startingPrice === null ||
    data.startingPrice < 0
  ) {
    return {
      tab: "visibility",
      message: "Starting price must be a non-negative number.",
    };
  }

  if (
    !Number.isSafeInteger(data.displayOrder) ||
    data.displayOrder < 0
  ) {
    return {
      tab: "visibility",
      message: "Display order must be a non-negative whole number.",
    };
  }

  return null;
}

// ---------------------------------------------------------
// REUSABLE EDITOR ELEMENTS
// ---------------------------------------------------------

function Section({ title, icon: Icon, children }) {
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

function Toggle({
  title,
  description,
  checked,
  disabled,
  onChange,
}) {
  return (
    <label className="ha-category-toggle">
      <span className="ha-category-toggle-text">
        <strong>{title}</strong>
        <small>{description}</small>
      </span>

      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
      />

      <span className="ha-category-toggle-track" />
    </label>
  );
}

function ListEditor({
  label,
  value,
  disabled,
  placeholder,
  onChange,
}) {
  const entries = readLines(value);

  return (
    <div className="ha-event-space-list-editor">
      <AdminField label={label} full>
        <textarea
          value={value}
          disabled={disabled}
          rows={6}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
        />
      </AdminField>

      <div className="ha-event-space-list-meta">
        <span>One entry per line</span>
        <span>{entries.length} / 30 entries</span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------
// MAIN EVENT SPACE EDITOR
// ---------------------------------------------------------

export default function EventSpaceEditModal({
  space = null,
  onClose,
  onSaved,
}) {
  const editing = Boolean(space?._id);

  const [initialForm] = useState(() => getInitialForm(space));
  const [form, setForm] = useState(initialForm);

  const [activeTab, setActiveTab] = useState("general");
  const [autoSlug, setAutoSlug] = useState(!editing);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [discardPending, setDiscardPending] = useState(false);
  const [saveConfirmation, setSaveConfirmation] = useState(false);

  const dirty =
    JSON.stringify(form) !== JSON.stringify(initialForm);

  const deactivating =
    editing &&
    initialForm.isActive &&
    !form.isActive;

  const reducingCapacity =
    editing &&
    parseNumber(form.capacity) !== null &&
    Number(form.capacity) < Number(initialForm.capacity);

  const changingSlug =
    editing &&
    form.slug.trim() !== initialForm.slug;

  const operationalChange =
    deactivating || reducingCapacity || changingSlug;

  // -------------------------------------------------------
  // FORM MANAGEMENT
  // -------------------------------------------------------

  function update(key, value) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
      ...(key === "name" && autoSlug
        ? { slug: createSlug(value) }
        : {}),
    }));

    setError("");
    setSaveConfirmation(false);
  }

  function field(key) {
    return {
      value: form[key],
      disabled: busy,
      onChange: (event) => update(key, event.target.value),
    };
  }

  function requestClose() {
    if (busy) return;

    if (dirty) {
      setDiscardPending(true);
      return;
    }

    onClose();
  }

  function regenerateSlug() {
    setAutoSlug(true);

    setForm((previous) => ({
      ...previous,
      slug: createSlug(previous.name),
    }));

    setError("");
    setSaveConfirmation(false);
  }

  // -------------------------------------------------------
  // SAVE EVENT SPACE
  // -------------------------------------------------------

  async function saveSpace() {
    if (busy) return;

    const validation = validateForm(form);

    if (validation) {
      setActiveTab(validation.tab);
      setError(validation.message);
      setSaveConfirmation(false);
      return;
    }

    const current = getPayload(form);

    const payload = editing
      ? getChangedFields(getPayload(initialForm), current)
      : current;

    if (editing && !Object.keys(payload).length) {
      setError("There are no changes to save.");
      return;
    }

    setBusy(true);
    setError("");

    let savedSpace;

    try {
      const response = editing
        ? await adminApi.put(
            `/events/spaces/${space._id}`,
            payload
          )
        : await adminApi.post(
            "/events/spaces",
            payload
          );

      savedSpace = response.data;

    } catch (failure) {
      setError(
        failure.message ||
          "Unable to save event space."
      );

      setSaveConfirmation(false);
      return;

    } finally {
      setBusy(false);
    }

    onSaved?.(savedSpace);
    onClose();
  }

  function submit(event) {
    event.preventDefault();

    if (busy || discardPending || saveConfirmation) return;

    const validation = validateForm(form);

    if (validation) {
      setActiveTab(validation.tab);
      setError(validation.message);
      return;
    }

    if (operationalChange) {
      setSaveConfirmation(true);
      return;
    }

    saveSpace();
  }

  // -------------------------------------------------------
  // EDITOR INTERFACE
  // -------------------------------------------------------

  return (
    <AdminModal
      open
      size="wide"
      className="ha-event-space-edit-modal"
      title={editing ? "Edit event space" : "Add event space"}
      description={
        editing
          ? `Manage ${space.name} and its operational configuration.`
          : "Configure a new venue for private celebrations and corporate events."
      }
      busy={busy}
      onClose={requestClose}
    >

      <AdminNotice type="error" message={error} />

      {/* UNSAVED CHANGES CONFIRMATION */}

      {discardPending && (
        <div className="ha-guest-discard-confirm">
          <div>
            <strong>Discard unsaved changes?</strong>
            <p>
              Changes to this event space will not be saved.
            </p>
          </div>

          <div className="ha-operation-actions">
            <button
              type="button"
              className="ha-button ha-button--secondary"
              onClick={() => setDiscardPending(false)}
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

      {/* OPERATIONAL CHANGE CONFIRMATION */}

      {saveConfirmation && !discardPending && (
        <div className="ha-dialog-column">

          <Section
            title="Review operational changes"
            icon={Info}
          >
            <AdminNotice
              type="warning"
              message="Some changes may affect venue availability, existing arrangements or future guest enquiries."
            />

            <AdminDetails
              items={[
                ...(reducingCapacity
                  ? [{
                      label: "Guest capacity",
                      value: `${initialForm.capacity} → ${form.capacity}`,
                      full: true,
                    }]
                  : []),

                ...(deactivating
                  ? [{
                      label: "Venue status",
                      value: "Active → Inactive",
                      full: true,
                    }]
                  : []),

                ...(changingSlug
                  ? [{
                      label: "Public venue slug",
                      value: `${initialForm.slug} → ${form.slug}`,
                      full: true,
                    }]
                  : []),
              ]}
            />

            {changingSlug && (
              <p className="ha-muted ha-small-text">
                Changing an existing slug may invalidate
                guest-facing links that use its previous value.
              </p>
            )}

            <div className="ha-event-enquiry-note">
              <Info size={17} />
              <p>
                The backend protects active event bookings
                against incompatible capacity reductions and
                venue deactivation.
              </p>
            </div>

            <div className="ha-operation-actions">
              <button
                type="button"
                className="ha-button ha-button--secondary"
                disabled={busy}
                onClick={() => setSaveConfirmation(false)}
              >
                Go back
              </button>

              <button
                type="button"
                className={
                  deactivating
                    ? "ha-button ha-button--danger"
                    : "ha-button"
                }
                disabled={busy}
                onClick={saveSpace}
              >
                {busy ? "Saving…" : "Confirm changes"}
              </button>
            </div>
          </Section>

        </div>
      )}

      {/* MAIN FORM */}

      <div hidden={discardPending || saveConfirmation}>
        <form
          className="ha-dialog-form"
          noValidate
          onSubmit={submit}
        >

          {/* VENUE SUMMARY */}

          <div className="ha-dialog-summary">

            <div className="ha-dialog-summary-item">
              <span>Event space</span>
              <strong>
                {form.name.trim() || "New event space"}
              </strong>
            </div>

            <div className="ha-dialog-summary-item">
              <span>Guest capacity</span>
              <strong>
                {form.capacity
                  ? formatNumber(Number(form.capacity))
                  : "—"}
              </strong>
            </div>

            <div className="ha-dialog-summary-item">
              <span>Venue status</span>
              <AdminStatusBadge
                status={form.isActive ? "Active" : "Inactive"}
              />
            </div>

          </div>

          {/* INTERNAL NAVIGATION */}

          <div
            className="ha-dialog-tabs"
            role="group"
            aria-label="Event space editor sections"
          >
            {TABS.map((tab) => {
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
                  onClick={() => setActiveTab(tab.value)}
                >
                  <Icon size={17} />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* ===========================================
              GENERAL INFORMATION
              =========================================== */}

          {activeTab === "general" && (
            <div className="ha-dialog-columns">

              <Section title="Venue identity" icon={Building2}>
                <div className="ha-form-grid">

                  <AdminField label="Event space name" full>
                    <input
                      {...field("name")}
                      maxLength={100}
                      placeholder="e.g. Grand Ballroom"
                      required
                    />
                  </AdminField>

                  <AdminField label="Public slug" full>
                    <input
                      value={form.slug}
                      disabled={busy}
                      placeholder="grand-ballroom"
                      required
                      onChange={(event) => {
                        setAutoSlug(false);
                        update("slug", event.target.value);
                      }}
                    />
                  </AdminField>

                  <div className="ha-field--full">
                    <button
                      type="button"
                      className="ha-button ha-button--secondary"
                      disabled={busy || !form.name.trim()}
                      onClick={regenerateSlug}
                    >
                      Generate slug from name
                    </button>
                  </div>

                  <AdminField label="Venue location" full>
                    <input
                      {...field("location")}
                      maxLength={150}
                      placeholder="e.g. Main hotel building, ground floor"
                    />
                  </AdminField>

                </div>

                <div className="ha-event-enquiry-note">
                  <MapPin size={17} />
                  <p>
                    Location describes where the venue is
                    situated within the Half Light property.
                  </p>
                </div>
              </Section>

              <Section title="Venue presentation" icon={FileText}>
                <div className="ha-form-grid">

                  <AdminField label="Short description" full>
                    <textarea
                      {...field("shortDescription")}
                      rows={3}
                      maxLength={250}
                      placeholder="A concise introduction to the event space."
                    />
                  </AdminField>

                  <div className="ha-character-count ha-field--full">
                    {form.shortDescription.length} / 250
                  </div>

                  <AdminField label="Full description" full>
                    <textarea
                      {...field("description")}
                      rows={6}
                      maxLength={2000}
                      placeholder="Describe the venue, its atmosphere, configuration and intended event experiences."
                      required
                    />
                  </AdminField>

                  <div className="ha-character-count ha-field--full">
                    {form.description.length} / 2000
                  </div>

                </div>
              </Section>

            </div>
          )}

          {/* ===========================================
              CAPACITY AND FACILITIES
              =========================================== */}

          {activeTab === "facilities" && (
            <div className="ha-dialog-columns">

              <Section title="Venue configuration" icon={Users}>
                <div className="ha-form-grid">

                  <AdminField label="Maximum guest capacity">
                    <input
                      {...field("capacity")}
                      type="number"
                      min={1}
                      step={1}
                      placeholder="120"
                      required
                    />
                  </AdminField>

                  <AdminField label="Venue area">
                    <input
                      {...field("area")}
                      type="number"
                      min={0}
                      step="any"
                      placeholder="0"
                    />
                  </AdminField>

                </div>

                <ListEditor
                  label="Supported event types"
                  value={form.eventTypes}
                  disabled={busy}
                  placeholder={
                    "Wedding\nCorporate event\nPrivate celebration"
                  }
                  onChange={(value) =>
                    update("eventTypes", value)
                  }
                />

                {reducingCapacity && (
                  <AdminNotice
                    type="warning"
                    message="Reducing venue capacity may be rejected if an existing active event exceeds the proposed capacity."
                  />
                )}
              </Section>

              <Section title="Facilities & amenities" icon={Settings2}>
                <ListEditor
                  label="Available venue amenities"
                  value={form.amenities}
                  disabled={busy}
                  placeholder={
                    "Air conditioning\nAudio system\nFlexible seating\nCatering facilities"
                  }
                  onChange={(value) =>
                    update("amenities", value)
                  }
                />

                <div className="ha-event-enquiry-note">
                  <Info size={17} />
                  <p>
                    Record only amenities actually available
                    for this venue. Supported event types
                    and amenities are descriptive catalog
                    information.
                  </p>
                </div>

                <AdminDetails
                  items={[
                    {
                      label: "Supported event types",
                      value: formatNumber(
                        readLines(form.eventTypes).length
                      ),
                    },
                    {
                      label: "Listed amenities",
                      value: formatNumber(
                        readLines(form.amenities).length
                      ),
                    },
                  ]}
                />
              </Section>

            </div>
          )}

          {/* ===========================================
              PRICING AND VISIBILITY
              =========================================== */}

          {activeTab === "visibility" && (
            <div className="ha-dialog-columns">

              <div className="ha-dialog-column">

                <Section title="Commercial settings" icon={Settings2}>
                  <div className="ha-form-grid">

                    <AdminField label="Starting price (LKR)">
                      <input
                        {...field("startingPrice")}
                        type="number"
                        min={0}
                        step="0.01"
                      />
                    </AdminField>

                    <AdminField label="Display order">
                      <input
                        {...field("displayOrder")}
                        type="number"
                        min={0}
                        step={1}
                      />
                    </AdminField>

                  </div>

                  <div className="ha-quotation-review-total">
                    <span>Indicative starting price</span>
                    <strong>
                      {Number(form.startingPrice) > 0
                        ? formatMoney(Number(form.startingPrice))
                        : "Price on enquiry"}
                    </strong>
                  </div>

                  <p className="ha-muted ha-small-text">
                    Starting price is indicative only.
                    Individual event quotations determine
                    the final agreed amount.
                  </p>
                </Section>

                <Section title="Visibility & availability" icon={Building2}>
                  <Toggle
                    title="Active event space"
                    description="Make this venue available for new event arrangements."
                    checked={form.isActive}
                    disabled={busy}
                    onChange={(value) => update("isActive", value)}
                  />

                  <Toggle
                    title="Featured event space"
                    description="Mark this venue as featured in the event catalog."
                    checked={form.isFeatured}
                    disabled={busy}
                    onChange={(value) => update("isFeatured", value)}
                  />

                  {deactivating && (
                    <AdminNotice
                      type="warning"
                      message="Venue deactivation is subject to existing active booking restrictions."
                    />
                  )}
                </Section>

              </div>

              <Section title="Venue imagery" icon={Image}>
                <ListEditor
                  label="Image references"
                  value={form.images}
                  disabled={busy}
                  placeholder="Enter an existing image URL or supported asset reference."
                  onChange={(value) => update("images", value)}
                />

                <div className="ha-event-space-image-summary">
                  <Image size={28} strokeWidth={1.4} />

                  <div>
                    <strong>
                      {readLines(form.images).length} image references
                    </strong>
                    <p>
                      Existing references are preserved unless edited.
                    </p>
                  </div>
                </div>

                <div className="ha-event-enquiry-note">
                  <Info size={17} />
                  <p>
                    This editor manages image references,
                    not image uploads. Use references supported
                    by the guest-facing website.
                  </p>
                </div>
              </Section>

            </div>
          )}

          {/* EDITOR FOOTER */}

          <div className="ha-event-dialog-actions">

            <span className="ha-modal-footer-note">
              {dirty
                ? "You have unsaved venue changes."
                : "Half Light · Event space management"}
            </span>

            <div className="ha-operation-actions">

              <button
                type="button"
                className="ha-button ha-button--secondary"
                disabled={busy}
                onClick={requestClose}
              >
                Cancel
              </button>

              <AdminSubmit
                busy={busy}
                disabled={editing && !dirty}
              >
                <Save size={17} />
                {editing ? "Save event space" : "Create event space"}
              </AdminSubmit>

            </div>

          </div>

        </form>
      </div>

    </AdminModal>
  );
}