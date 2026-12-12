import { useId, useState } from "react";

import {
  Utensils,
  Leaf,
  Settings2,
  Image,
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

import {
  formatMoney,
  getRecordId,
} from "../../utils/adminFormatters.js";

import {
  MENU_CATEGORIES,
  DIETARY_TAGS,
} from "./menuConstants.js";

const TABS = [
  {
    value: "general",
    label: "General information",
    icon: Utensils,
  },
  {
    value: "dietary",
    label: "Dietary & Allergens",
    icon: Leaf,
  },
  {
    value: "publishing",
    label: "Venues & Publishing",
    icon: Settings2,
  },
];

function initialForm(item) {
  return {
    name: item?.name || "",
    description: item?.description || "",
    category: item?.category || "Mains",
    cuisine: item?.cuisine || "",
    price: item?.price ?? "",
    image: item?.image || "",

    venues: (item?.venues || [])
      .map(getRecordId)
      .filter(Boolean),

    dietaryTags: item?.dietaryTags || [],

    allergens:
      (item?.allergens || []).join("\n"),

    isAvailable: item?.isAvailable ?? true,
    isFeatured: item?.isFeatured ?? false,
    displayOrder: item?.displayOrder ?? 0,
  };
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

function Section({
  icon: Icon,
  title,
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
// MENU ITEM EDITOR
// ---------------------------------------------------------

export default function MenuItemModal({
  item,
  venues = [],
  onClose,
  onSaved,
}) {
  const formId = useId();

  const editing = Boolean(item?._id);

  const [form, setForm] = useState(
    () => initialForm(item)
  );

  const [activeTab, setActiveTab] =
    useState("general");

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [confirmClose, setConfirmClose] =
    useState(false);

  const dirty =
    JSON.stringify(form) !==
    JSON.stringify(initialForm(item));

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

  function toggleList(key, value) {
    setForm((previous) => ({
      ...previous,

      [key]: previous[key].includes(value)
        ? previous[key].filter(
            (entry) => entry !== value
          )
        : [...previous[key], value],
    }));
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
  // SAVE MENU ITEM
  // -------------------------------------------------------

  async function submit(event) {
    event.preventDefault();

    if (busy || confirmClose) return;

    setError("");

    const price = Number(form.price);

    const displayOrder =
      Number(form.displayOrder);

    const allergens =
      listFromText(form.allergens);

    const body = {
      name: form.name.trim(),
      description: form.description.trim(),
      category: form.category,
      cuisine: form.cuisine.trim(),
      price,
      image: form.image.trim(),
      venues: [...new Set(form.venues)],
      dietaryTags: [...new Set(form.dietaryTags)],
      allergens,
      isAvailable: form.isAvailable,
      isFeatured: form.isFeatured,
      displayOrder,
    };

    if (
      !body.name ||
      body.name.length > 100
    ) {
      return fail(
        "Enter a valid menu item name.",
        "general"
      );
    }

    if (
      !body.description ||
      body.description.length > 500
    ) {
      return fail(
        "Enter a description of up to 500 characters.",
        "general"
      );
    }

    if (
      !MENU_CATEGORIES.includes(body.category)
    ) {
      return fail(
        "Select a valid menu category.",
        "general"
      );
    }

    if (body.cuisine.length > 100) {
      return fail(
        "Cuisine must not exceed 100 characters.",
        "general"
      );
    }

    if (
      String(form.price).trim() === "" ||
      !Number.isFinite(price) ||
      price < 0 ||
      price > 1000000000 ||
      Math.abs(
        price * 100 -
        Math.round(price * 100)
      ) > 0.0001
    ) {
      return fail(
        "Enter a valid non-negative price with up to two decimal places.",
        "general"
      );
    }

    if (
      !body.dietaryTags.every(
        (tag) => DIETARY_TAGS.includes(tag)
      )
    ) {
      return fail(
        "One or more dietary tags are invalid.",
        "dietary"
      );
    }

    if (
      allergens.length > 30 ||
      allergens.some(
        (allergen) => allergen.length > 100
      )
    ) {
      return fail(
        "Enter up to 30 allergens, with a maximum of 100 characters each.",
        "dietary"
      );
    }

    if (body.venues.length > 50) {
      return fail(
        "A menu item can be assigned to a maximum of 50 venues.",
        "publishing"
      );
    }

    if (
      body.isAvailable &&
      body.venues.length === 0
    ) {
      return fail(
        "Assign an available menu item to at least one dining venue.",
        "publishing"
      );
    }

    if (body.image.length > 2000) {
      return fail(
        "The image reference must not exceed 2000 characters.",
        "publishing"
      );
    }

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

    body.price =
      Math.round(price * 100) / 100;

    setBusy(true);

    try {
      if (editing) {
        await adminApi.put(
          `/dining/menu/${item._id}`,
          body
        );
      } else {
        await adminApi.post(
          "/dining/menu",
          body
        );
      }

      onSaved(
        editing
          ? "Menu item updated successfully."
          : "Menu item created successfully."
      );

      onClose();

    } catch (failure) {
      setError(
        failure.message ||
          "Unable to save menu item."
      );

    } finally {
      setBusy(false);
    }
  }

  // -------------------------------------------------------
  // EDITOR INTERFACE
  // -------------------------------------------------------

  return (
    <AdminModal
      open
      size="wide"
      className="ha-menu-item-modal"
      title={
        editing
          ? `Manage ${item.name}`
          : "Add menu item"
      }
      description="Food and beverage catalog management."
      busy={busy}
      onClose={requestClose}
      footer={
        <>
          <span className="ha-modal-footer-note">
            {dirty
              ? "You have unsaved menu changes."
              : "Half Light · Culinary operations"}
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
            busy={busy}
            form={formId}
            disabled={
              confirmClose ||
              (editing && !dirty)
            }
          >
            {editing
              ? "Save menu item"
              : "Create menu item"}
          </AdminSubmit>
        </>
      }
    >
      {/* UNSAVED CHANGES CONFIRMATION */}

      {confirmClose && (
        <div className="ha-guest-discard-confirm">
          <div>
            <strong>Discard unsaved changes?</strong>

            <p>
              Your unsaved menu changes will be lost.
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

          {/* MENU SUMMARY */}

          <div className="ha-dialog-summary">
            <div className="ha-dialog-summary-item">
              <span>Selling price</span>

              <strong>
                {String(form.price).trim() === ""
                  ? "—"
                  : formatMoney(Number(form.price))}
              </strong>
            </div>

            <div className="ha-dialog-summary-item">
              <span>Menu category</span>

              <strong>
                {form.category}
              </strong>
            </div>

            <div className="ha-dialog-summary-item">
              <span>Assigned venues</span>

              <strong>
                {form.venues.length}
              </strong>
            </div>
          </div>

          {/* INTERNAL NAVIGATION */}

          <div
            className="ha-dialog-tabs"
            role="group"
            aria-label="Menu item editor views"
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
              GENERAL INFORMATION
              =========================================== */}

          {activeTab === "general" && (
            <div className="ha-dialog-columns">
              <Section
                icon={Utensils}
                title="Menu item information"
              >
                <div className="ha-form-grid">
                  <AdminField
                    label="Menu item name"
                    full
                  >
                    <input
                      {...field("name")}
                      maxLength={100}
                      required
                      placeholder="Signature dish name"
                    />
                  </AdminField>

                  <AdminField label="Menu category">
                    <select {...field("category")}>
                      {MENU_CATEGORIES.map(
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

                  <AdminField label="Cuisine">
                    <input
                      {...field("cuisine")}
                      maxLength={100}
                      placeholder="Sri Lankan"
                    />
                  </AdminField>

                  <AdminField
                    label="Selling price (LKR)"
                    full
                  >
                    <input
                      {...field("price")}
                      type="number"
                      min={0}
                      max={1000000000}
                      step="0.01"
                      required
                      placeholder="0.00"
                    />
                  </AdminField>
                </div>
              </Section>

              <Section
                icon={Utensils}
                title="Menu description"
              >
                <AdminField
                  label="Description"
                  full
                >
                  <textarea
                    {...field("description")}
                    rows={8}
                    maxLength={500}
                    required
                    placeholder="Describe the dish, its ingredients and presentation."
                  />
                </AdminField>

                <div className="ha-character-count">
                  {form.description.length} / 500
                </div>
              </Section>
            </div>
          )}

          {/* ===========================================
              DIETARY INFORMATION
              =========================================== */}

          {activeTab === "dietary" && (
            <div className="ha-dialog-columns">
              <Section
                icon={Leaf}
                title="Dietary classifications"
              >
                <div className="ha-menu-choice-list">
                  {DIETARY_TAGS.map((tag) => (
                    <label
                      key={tag}
                      className="ha-menu-choice"
                    >
                      <input
                        type="checkbox"
                        checked={
                          form.dietaryTags.includes(tag)
                        }
                        disabled={busy}
                        onChange={() =>
                          toggleList(
                            "dietaryTags",
                            tag
                          )
                        }
                      />

                      <span>{tag}</span>
                    </label>
                  ))}
                </div>

                <p className="ha-muted ha-small-text">
                  Select only classifications verified
                  by the culinary team.
                </p>
              </Section>

              <Section
                icon={Leaf}
                title="Allergen information"
              >
                <AdminField
                  label="Known allergens"
                  help="Enter one allergen per line."
                  full
                >
                  <textarea
                    {...field("allergens")}
                    rows={7}
                    placeholder={
                      "Milk\nEggs\nWheat\nPeanuts"
                    }
                  />
                </AdminField>

                <div className="ha-character-count">
                  {listFromText(form.allergens).length}
                  {" / 30 allergens"}
                </div>

                <AdminNotice
                  type="warning"
                  message="An empty allergen list does not certify that a dish is allergen-free."
                />
              </Section>
            </div>
          )}

          {/* ===========================================
              VENUES AND PUBLISHING
              =========================================== */}

          {activeTab === "publishing" && (
            <div className="ha-dialog-columns">
              <Section
                icon={Utensils}
                title="Dining venue assignments"
              >
                {!venues.length ? (
                  <AdminNotice
                    type="warning"
                    message="No dining venues are available for assignment."
                  />
                ) : (
                  <div className="ha-menu-venue-choices">
                    {venues.map((venue) => (
                      <label
                        key={venue._id}
                        className="ha-menu-choice"
                      >
                        <input
                          type="checkbox"
                          checked={
                            form.venues.includes(
                              venue._id
                            )
                          }
                          disabled={busy}
                          onChange={() =>
                            toggleList(
                              "venues",
                              venue._id
                            )
                          }
                        />

                        <span>
                          <strong>{venue.name}</strong>

                          <small>
                            {venue.isActive
                              ? venue.category
                              : "Inactive venue"}
                          </small>
                        </span>
                      </label>
                    ))}
                  </div>
                )}

                <p className="ha-muted ha-small-text">
                  A menu item may be assigned to
                  more than one dining venue.
                </p>
              </Section>

              <div className="ha-dialog-column">
                <Section
                  icon={Settings2}
                  title="Publishing controls"
                >
                  <div className="ha-dialog-column">
                    <Toggle
                      label="Available menu item"
                      description="Include this item in the available menu catalog."
                      checked={form.isAvailable}
                      disabled={busy}
                      onChange={(value) =>
                        update("isAvailable", value)
                      }
                    />

                    <Toggle
                      label="Featured menu item"
                      description="Mark for featured culinary presentation."
                      checked={form.isFeatured}
                      disabled={busy}
                      onChange={(value) =>
                        update("isFeatured", value)
                      }
                    />

                    <AdminField label="Display order">
                      <input
                        {...field("displayOrder")}
                        type="number"
                        min={0}
                        max={10000}
                        step={1}
                        required
                      />
                    </AdminField>

                    <AdminField
                      label="Image reference"
                      full
                    >
                      <input
                        {...field("image")}
                        maxLength={2000}
                        placeholder="/images/menu/dish.png"
                      />
                    </AdminField>

                    <div className="ha-menu-image-note">
                      <Image size={16} />

                      <span>
                        Direct image upload is not
                        connected yet.
                      </span>
                    </div>
                  </div>
                </Section>
              </div>
            </div>
          )}
        </form>
      </div>
    </AdminModal>
  );
}