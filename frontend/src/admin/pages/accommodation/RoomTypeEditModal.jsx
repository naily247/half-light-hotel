import {
  useId,
  useState,
} from "react";

import {
  BedDouble,
  Sparkles,
  Settings2,
  Image,
  Check,
} from "lucide-react";

import {
  adminApi,
} from "../../api/adminApi.js";

import {
  AdminModal,
  AdminNotice,
} from "../../components/ui/AdminUI.jsx";

import {
  AdminField,
  AdminSubmit,
} from "../../components/ui/AdminWorkspace.jsx";

import {
  formatMoney,
} from "../../utils/adminFormatters.js";

// ---------------------------------------------------------
// CONFIGURATION
// ---------------------------------------------------------

const TABS = [
  {
    value: "general",
    label: "General",
    icon: BedDouble,
  },
  {
    value: "features",
    label: "Features",
    icon: Sparkles,
  },
  {
    value: "publishing",
    label: "Publishing",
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

function listFromText(value) {
  return [
    ...new Set(
      value
        .split(/\r?\n/)
        .map((item) => item.trim())
        .filter(Boolean)
    ),
  ];
}

function initialForm(roomType) {
  return {
    name: roomType?.name || "",

    slug: roomType?.slug || "",

    description:
      roomType?.description || "",

    capacity:
      roomType?.capacity ?? 2,

    pricePerNight:
      roomType?.pricePerNight ?? "",

    roomSize:
      roomType?.roomSize ?? "",

    bedType:
      roomType?.bedType || "",

    view:
      roomType?.view || "",

    hasBalcony:
      roomType?.hasBalcony ?? false,

    amenities:
      (roomType?.amenities || []).join("\n"),

    images:
      (roomType?.images || []).join("\n"),

    featured:
      roomType?.featured ?? false,

    isActive:
      roomType?.isActive ?? true,

    displayOrder:
      roomType?.displayOrder ?? 0,
  };
}

// ---------------------------------------------------------
// TOGGLE FIELD
// ---------------------------------------------------------

function CategoryToggle({
  label,
  description,
  checked,
  onChange,
  disabled,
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
// ROOM CATEGORY EDITOR
// ---------------------------------------------------------

export default function RoomTypeEditModal({
  roomType,
  onClose,
  onSaved,
}) {
  const formId = useId();

  const isEditing =
    Boolean(roomType?._id);

  const [form, setForm] =
    useState(() => initialForm(roomType));

  const [activeTab, setActiveTab] =
    useState("general");

  const [busy, setBusy] =
    useState(false);

  const [error, setError] =
    useState("");

  const [slugEdited, setSlugEdited] =
    useState(isEditing);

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

    if (tab) {
      setActiveTab(tab);
    }
  }

  // -------------------------------------------------------
  // SAVE CATEGORY
  // -------------------------------------------------------

  async function submit(event) {
    event.preventDefault();

    if (busy) return;

    setError("");

    const name =
      form.name.trim();

    const slug =
      form.slug.trim().toLowerCase();

    const description =
      form.description.trim();

    const capacity =
      Number(form.capacity);

    const price =
      Number(form.pricePerNight);

    const roomSize =
      Number(form.roomSize);

    const displayOrder =
      Number(form.displayOrder);

    const amenities =
      listFromText(form.amenities);

    const images =
      listFromText(form.images);

    // GENERAL VALIDATION

    if (!name || name.length > 100) {
      return fail(
        "Enter a valid category name.",
        "general"
      );
    }

    if (
      slug.length > 100 ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
    ) {
      return fail(
        "Use a valid lowercase category slug.",
        "general"
      );
    }

    if (
      !description ||
      description.length > 5000
    ) {
      return fail(
        "Enter a category description.",
        "general"
      );
    }

    if (
      !Number.isInteger(capacity) ||
      capacity < 1 ||
      capacity > 20
    ) {
      return fail(
        "Capacity must be between 1 and 20 guests.",
        "general"
      );
    }

    if (
      String(form.pricePerNight).trim() === "" ||
      !Number.isFinite(price) ||
      price < 0 ||
      price > 1000000000 ||
      Math.abs(
        price * 100 -
        Math.round(price * 100)
      ) > 0.0001
    ) {
      return fail(
        "Enter a valid nightly rate with no more than two decimal places.",
        "general"
      );
    }

    // FEATURES VALIDATION

    if (
      !form.bedType.trim() ||
      form.bedType.trim().length > 100
    ) {
      return fail(
        "Enter the bed configuration.",
        "features"
      );
    }

    if (
      !Number.isFinite(roomSize) ||
      roomSize < 1
    ) {
      return fail(
        "Enter a valid room size.",
        "features"
      );
    }

    if (
      form.view.trim().length > 100
    ) {
      return fail(
        "Room view must not exceed 100 characters.",
        "features"
      );
    }

    if (
      amenities.length > 50 ||
      amenities.some(
        (item) => item.length > 100
      )
    ) {
      return fail(
        "Provide up to 50 amenities, with a maximum of 100 characters each.",
        "features"
      );
    }

    // PUBLISHING VALIDATION

    if (
      !Number.isInteger(displayOrder) ||
      displayOrder < 0 ||
      displayOrder > 10000
    ) {
      return fail(
        "Display order must be between 0 and 10000.",
        "publishing"
      );
    }

    if (
      images.length > 50 ||
      images.some(
        (item) => item.length > 2000
      )
    ) {
      return fail(
        "Provide up to 50 valid image references.",
        "publishing"
      );
    }

    const body = {
      name,

      slug,

      description,

      capacity,

      pricePerNight:
        Math.round(price * 100) / 100,

      roomSize,

      bedType:
        form.bedType.trim(),

      view:
        form.view.trim(),

      hasBalcony:
        form.hasBalcony,

      amenities,

      images,

      featured:
        form.featured,

      isActive:
        form.isActive,

      displayOrder,
    };

    setBusy(true);

    try {
      if (isEditing) {
        await adminApi.put(
          `/rooms/types/${roomType._id}`,
          body
        );

      } else {
        await adminApi.post(
          "/rooms/types",
          body
        );
      }

      onSaved(
        isEditing

          ? "Room category updated successfully."

          : "Room category created successfully."
      );

      onClose();

    } catch (failure) {
      setError(
        failure.message ||
        "Unable to save the room category."
      );

    } finally {
      setBusy(false);
    }
  }

  // -------------------------------------------------------
  // CATEGORY INTERFACE
  // -------------------------------------------------------

  return (
    <AdminModal
      open

      size="wide"

      className="ha-category-edit-modal"

      title={
        isEditing
          ? `Manage ${roomType.name}`
          : "Add room category"
      }

      description="Accommodation specifications, pricing and publishing."

      busy={busy}

      onClose={onClose}

      footer={
        <>
          <span className="ha-modal-footer-note">
            Rate changes apply to future reservations.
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
            {isEditing
              ? "Save category"
              : "Create category"}
          </AdminSubmit>
        </>
      }
    >
      <form
        id={formId}

        className="ha-dialog-form"

        onSubmit={submit}

        noValidate
      >

        <AdminNotice
          type="error"

          message={error}
        />

        {/* CATEGORY SUMMARY */}

        <div className="ha-dialog-summary">

          <div className="ha-dialog-summary-item">
            <span>Nightly rate</span>

            <strong>
              {String(form.pricePerNight).trim() === ""

                ? "—"

                : formatMoney(
                    Number(form.pricePerNight)
                  )}
            </strong>
          </div>

          <div className="ha-dialog-summary-item">
            <span>Maximum capacity</span>

            <strong>
              {form.capacity || "—"}

              {" guests"}
            </strong>
          </div>

          <div className="ha-dialog-summary-item">
            <span>Room size</span>

            <strong>
              {form.roomSize
                ? `${form.roomSize} m²`
                : "—"}
            </strong>
          </div>

        </div>

        {/* INTERNAL NAVIGATION */}

        <div
          className="ha-dialog-tabs"

          role="group"

          aria-label="Room category editor views"
        >
          {TABS.map((tab) => {
            const Icon =
              tab.icon;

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

        {/* ===============================================
            GENERAL VIEW
            =============================================== */}

        {activeTab === "general" && (

          <div className="ha-dialog-columns">

            <section className="ha-dialog-section">

              <div className="ha-dialog-section-heading">
                <BedDouble size={19} />

                <h3>Category identity</h3>
              </div>

              <div className="ha-form-grid">

                <AdminField
                  label="Category name"

                  full
                >
                  <input
                    {...field("name")}

                    required

                    maxLength={100}

                    placeholder="The Horizon"
                  />
                </AdminField>

                <AdminField
                  label="Category slug"

                  full

                  help="Changing an existing slug may affect public page links."
                >
                  <input
                    value={form.slug}

                    disabled={busy}

                    required

                    maxLength={100}

                    onChange={(event) => {
                      setSlugEdited(true);

                      update(
                        "slug",
                        event.target.value
                      );
                    }}

                    placeholder="the-horizon"
                  />
                </AdminField>

                <AdminField
                  label="Nightly rate (LKR)"
                >
                  <input
                    {...field("pricePerNight")}

                    type="number"

                    min={0}

                    max={1000000000}

                    step="0.01"

                    required
                  />
                </AdminField>

                <AdminField
                  label="Guest capacity"
                >
                  <input
                    {...field("capacity")}

                    type="number"

                    min={1}

                    max={20}

                    step={1}

                    required
                  />
                </AdminField>

              </div>
            </section>

            <section className="ha-dialog-section">

              <div className="ha-dialog-section-heading">
                <Settings2 size={19} />

                <h3>Accommodation description</h3>
              </div>

              <AdminField
                label="Category description"

                full
              >
                <textarea
                  {...field("description")}

                  rows={9}

                  maxLength={5000}

                  required

                  placeholder="Describe the accommodation experience."
                />
              </AdminField>

              <div className="ha-character-count">
                {form.description.length}

                {" / 5000"}
              </div>

            </section>

          </div>

        )}

        {/* ===============================================
            FEATURES VIEW
            =============================================== */}

        {activeTab === "features" && (

          <div className="ha-dialog-columns">

            <section className="ha-dialog-section">

              <div className="ha-dialog-section-heading">
                <BedDouble size={19} />

                <h3>Physical specifications</h3>
              </div>

              <div className="ha-form-grid">

                <AdminField
                  label="Bed configuration"

                  full
                >
                  <input
                    {...field("bedType")}

                    maxLength={100}

                    required

                    placeholder="King-size bed"
                  />
                </AdminField>

                <AdminField label="Room size (m²)">
                  <input
                    {...field("roomSize")}

                    type="number"

                    min={1}

                    step="any"

                    required
                  />
                </AdminField>

                <AdminField label="Room view">
                  <input
                    {...field("view")}

                    maxLength={100}

                    placeholder="Ocean view"
                  />
                </AdminField>

                <div className="ha-field--full">

                  <CategoryToggle
                    label="Private balcony"

                    description="This category includes a balcony or private terrace."

                    checked={form.hasBalcony}

                    disabled={busy}

                    onChange={(value) =>
                      update(
                        "hasBalcony",
                        value
                      )
                    }
                  />

                </div>

              </div>
            </section>

            <section className="ha-dialog-section">

              <div className="ha-dialog-section-heading">
                <Sparkles size={19} />

                <h3>Amenities</h3>
              </div>

              <AdminField
                label="Included amenities"

                help="Enter one amenity per line."

                full
              >
                <textarea
                  {...field("amenities")}

                  rows={9}

                  placeholder={
                    "Air conditioning\nWi-Fi\nPrivate bathroom\nHousekeeping"
                  }
                />
              </AdminField>

              <div className="ha-character-count">
                {listFromText(form.amenities).length}

                {" / 50 amenities"}
              </div>

            </section>

          </div>

        )}

        {/* ===============================================
            PUBLISHING VIEW
            =============================================== */}

        {activeTab === "publishing" && (

          <div className="ha-dialog-columns">

            <section className="ha-dialog-section">

              <div className="ha-dialog-section-heading">
                <Settings2 size={19} />

                <h3>Publishing controls</h3>
              </div>

              <div className="ha-dialog-column">

                <CategoryToggle
                  label="Active category"

                  description="Eligible for future accommodation reservations."

                  checked={form.isActive}

                  disabled={busy}

                  onChange={(value) =>
                    update(
                      "isActive",
                      value
                    )
                  }
                />

                <CategoryToggle
                  label="Featured category"

                  description="Mark this category for featured presentation."

                  checked={form.featured}

                  disabled={busy}

                  onChange={(value) =>
                    update(
                      "featured",
                      value
                    )
                  }
                />

                <AdminField
                  label="Display order"
                >
                  <input
                    {...field("displayOrder")}

                    type="number"

                    min={0}

                    max={10000}

                    step={1}
                  />
                </AdminField>

                {!form.isActive && (
                  <AdminNotice
                    type="warning"

                    message="Inactive categories cannot accept new reservations. Existing reservation history is retained."
                  />
                )}

              </div>
            </section>

            <section className="ha-dialog-section">

              <div className="ha-dialog-section-heading">
                <Image size={19} />

                <h3>Image references</h3>
              </div>

              <AdminField
                label="Image paths or URLs"

                help="One reference per line. Existing references are preserved unless edited."

                full
              >
                <textarea
                  {...field("images")}

                  rows={7}

                  placeholder="/images/rooms/example.png"
                />
              </AdminField>

              <div className="ha-character-count">
                {listFromText(form.images).length}

                {" / 50 images"}
              </div>

              <p className="ha-muted ha-small-text">
                This editor manages stored image references.
                Direct image upload is not connected yet.
              </p>

            </section>

          </div>

        )}

        <div className="ha-category-editor-note">

          <Check size={16} />

          <span>
            Changes across all three views
            are saved together.
          </span>

        </div>

      </form>
    </AdminModal>
  );
}