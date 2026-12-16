import { useState } from "react";
import {
  Gift, Tag, BedDouble, CalendarDays,
  Settings2, FileText, ListChecks,
  Info, Save, ShieldCheck, Check,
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

import {
  OFFER_FILTERS,
  OFFER_CATEGORIES,
  OFFER_PRICING_TYPES,
  OFFER_PRICING_DETAILS,
  OFFER_PRICE_UNITS,
  OFFER_LIMITS,
  createOfferSlug,
  getOfferPricingLabel,
  isAccommodationDiscountCandidate,
} from "./offerConstants.js";

import {
  getInitialOfferForm,
  buildOfferPayload,
  validateOfferForm,
  getOfferChanges,
  hasOfferChanges,
  readOfferLines,
} from "./offerValidation.js";

// ---------------------------------------------------------
// CONFIGURATION
// ---------------------------------------------------------

const TABS = [
  { value: "general", label: "Offer information", icon: Gift },
  { value: "pricing", label: "Pricing & eligibility", icon: Tag },
  { value: "publishing", label: "Inclusions & publishing", icon: Settings2 },
];

// ---------------------------------------------------------
// SHARED EDITOR ELEMENTS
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
  title, description, checked, disabled, onChange,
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

function Choice({
  label, description, selected, disabled, onClick,
}) {
  return (
    <button
      type="button"
      className={[
        "ha-offer-choice",
        selected ? "ha-offer-choice--selected" : "",
      ].join(" ")}
      aria-pressed={selected}
      disabled={disabled}
      onClick={onClick}
    >
      <span className="ha-offer-choice-indicator">
        {selected && <Check size={13} strokeWidth={2.5} />}
      </span>

      <span className="ha-offer-choice-content">
        <strong>{label}</strong>
        {description && <small>{description}</small>}
      </span>
    </button>
  );
}

function Hint({ children }) {
  return (
    <div className="ha-event-enquiry-note">
      <Info size={17} />
      <p>{children}</p>
    </div>
  );
}

// ---------------------------------------------------------
// MAIN OFFER EDITOR
// ---------------------------------------------------------

export default function OfferEditModal({
  offer = null,
  roomTypes = [],
  roomTypesError = "",
  roomTypesLoading = false,
  onClose,
  onSaved,
}) {
  const editing = Boolean(offer?._id);

  const [initialForm] = useState(
    () => getInitialOfferForm(offer)
  );

  const [form, setForm] = useState(initialForm);
  const [activeTab, setActiveTab] = useState("general");
  const [autoSlug, setAutoSlug] = useState(!editing);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [discardPending, setDiscardPending] = useState(false);
  const [saveConfirmation, setSaveConfirmation] = useState(false);

  // -------------------------------------------------------
  // DERIVED FORM STATE
  // -------------------------------------------------------

  const payload = buildOfferPayload(form);

  const dirty =
    JSON.stringify(form) !== JSON.stringify(initialForm);

  const meaningfulChanges =
    hasOfferChanges(initialForm, form);

  const isFixedPrice = form.pricingType === "Fixed Price";

  const isPercentage =
    form.pricingType === "Percentage Discount";

  const isDiscount =
    isPercentage || form.pricingType === "Fixed Discount";

  const accommodationCandidate =
    isAccommodationDiscountCandidate(payload);

  const pricingDetails =
    OFFER_PRICING_DETAILS[form.pricingType];

  const inclusions = readOfferLines(form.inclusions);

  const activating =
    form.bookingEnabled && !initialForm.bookingEnabled;

  const publishing =
    form.isPublished && !initialForm.isPublished;

  const unpublishing =
    initialForm.isPublished && !form.isPublished;

  const disablingRedemption =
    initialForm.bookingEnabled && !form.bookingEnabled;

  const changingSlug =
    editing && payload.slug !== initialForm.slug;

  const pricingChanged =
    editing &&
    (
      payload.pricingType !== initialForm.pricingType ||
      payload.price !== buildOfferPayload(initialForm).price ||
      payload.discountValue !==
        buildOfferPayload(initialForm).discountValue
    );

  const eligibilityChanged =
    editing &&
    [
      "filters",
      "validFrom",
      "validUntil",
      "eligibleRoomTypes",
      "minimumNights",
      "minimumGuests",
      "maximumGuests",
    ].some(
      (key) =>
        JSON.stringify(payload[key]) !==
        JSON.stringify(buildOfferPayload(initialForm)[key])
    );

  const commercialChange =
    activating ||
    publishing ||
    unpublishing ||
    disablingRedemption ||
    changingSlug ||
    (
      initialForm.bookingEnabled &&
      (pricingChanged || eligibilityChanged)
    );

  // -------------------------------------------------------
  // ROOM CATEGORY OPTIONS
  // -------------------------------------------------------

  const availableRoomTypes = Array.isArray(roomTypes)
    ? roomTypes
    : [];

  const missingRoomTypes = form.eligibleRoomTypes.filter(
    (id) =>
      !availableRoomTypes.some((room) => room._id === id)
  );

  const roomSelectionAvailable =
    !roomTypesLoading && !roomTypesError;

  // -------------------------------------------------------
  // FORM CONTROLS
  // -------------------------------------------------------

  function update(key, value) {
    setForm((previous) => {
      const next = {
        ...previous,
        [key]: value,
      };

      if (key === "name" && autoSlug) {
        next.slug = createOfferSlug(value);
      }

      // Unpublished offers cannot accept redemption.

      if (key === "isPublished" && !value) {
        next.bookingEnabled = false;
      }

      // Unsupported pricing or catalog configurations
      // must not retain automated redemption.

      if (
        ["pricingType", "filters"].includes(key) &&
        !isAccommodationDiscountCandidate(next)
      ) {
        next.bookingEnabled = false;
      }

      return next;
    });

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

  function toggleSelection(key, value) {
    const selected = form[key].includes(value);

    update(
      key,
      selected
        ? form[key].filter((item) => item !== value)
        : [...form[key], value]
    );
  }

  function changePricingType(value) {
    setForm((previous) => ({
      ...previous,
      pricingType: value,

      // Do not transfer an old monetary amount into
      // an unrelated pricing model.

      price: "",
      discountValue: "",

      bookingEnabled: false,
    }));

    setError("");
    setSaveConfirmation(false);
  }

  function regenerateSlug() {
    setAutoSlug(true);

    update("slug", createOfferSlug(form.name));
  }

  function requestClose() {
    if (busy) return;

    if (dirty) {
      setDiscardPending(true);
      return;
    }

    onClose();
  }

  // -------------------------------------------------------
  // SAVE VALIDATION
  // -------------------------------------------------------

  function validate() {
    const validation = validateOfferForm(form);

    if (validation) {
      setActiveTab(validation.tab);
      setError(validation.message);
      setSaveConfirmation(false);
      return false;
    }

    if (editing && !meaningfulChanges) {
      setError("There are no offer changes to save.");
      setSaveConfirmation(false);
      return false;
    }

    return true;
  }

  // -------------------------------------------------------
  // CREATE OR UPDATE OFFER
  // -------------------------------------------------------

  async function saveOffer() {
    if (busy || !validate()) return;

    const body = editing
      ? getOfferChanges(initialForm, form)
      : buildOfferPayload(form);

    setBusy(true);
    setError("");

    let savedOffer;

    try {
      const response = editing
        ? await adminApi.put(`/offers/${offer._id}`, body)
        : await adminApi.post("/offers", body);

      savedOffer = response.data;

    } catch (failure) {
      setError(
        failure.message || "Unable to save offer configuration."
      );

      setSaveConfirmation(false);
      return;

    } finally {
      setBusy(false);
    }

    onSaved?.(savedOffer);
    onClose();
  }

  function submit(event) {
    event.preventDefault();

    if (
      busy ||
      discardPending ||
      saveConfirmation ||
      !validate()
    ) {
      return;
    }

    if (commercialChange) {
      setSaveConfirmation(true);
      return;
    }

    saveOffer();
  }

  // -------------------------------------------------------
  // EDITOR INTERFACE
  // -------------------------------------------------------

  return (
    <AdminModal
      open
      size="wide"
      className="ha-offer-edit-modal"
      title={editing ? "Edit offer" : "Create offer"}
      description={
        editing
          ? `Manage commercial arrangements for ${offer.name}.`
          : "Configure a new Half Light experience, package or accommodation promotion."
      }
      busy={busy}
      onClose={requestClose}
    >
      <AdminNotice type="error" message={error} />

      {/* UNSAVED CHANGES */}

      {discardPending && (
        <div className="ha-guest-discard-confirm">
          <div>
            <strong>Discard offer changes?</strong>
            <p>Unsaved offer configuration will be lost.</p>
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

      {/* COMMERCIAL CHANGE CONFIRMATION */}

      {saveConfirmation && !discardPending && (
        <Section
          title="Review commercial changes"
          icon={ShieldCheck}
        >
          <AdminNotice
            type="warning"
            message="These changes may affect offer visibility or the pricing available to future eligible reservations."
          />

          <AdminDetails
            items={[
              {
                label: "Offer",
                value: payload.name,
                full: true,
              },
              {
                label: "Publication",
                value: payload.isPublished
                  ? "Published"
                  : "Unpublished",
              },
              {
                label: "Accommodation redemption",
                value: payload.bookingEnabled
                  ? "Enabled"
                  : "Disabled",
              },
              {
                label: "Pricing",
                value: getOfferPricingLabel(
                  payload, formatMoney
                ),
                full: true,
              },
              {
                label: "Valid from",
                value: payload.validFrom || "Not configured",
              },
              {
                label: "Valid through",
                value: payload.validUntil || "Not configured",
              },
              ...(changingSlug
                ? [{
                    label: "Public slug",
                    value: `${initialForm.slug} → ${payload.slug}`,
                    full: true,
                  }]
                : []),
            ]}
          />

          {changingSlug && (
            <Hint>
              Changing the public slug may invalidate links
              associated with the previous slug.
            </Hint>
          )}

          {activating && (
            <Hint>
              Enabling redemption allows the backend to evaluate
              this promotion for eligible accommodation reservations.
              It does not enable online payments.
            </Hint>
          )}

          {unpublishing && (
            <Hint>
              Unpublishing removes the offer from the backend public
              catalog and disables new discount redemption.
            </Hint>
          )}

          <Hint>
            Existing reservation pricing snapshots remain unchanged.
            Commercial updates apply to future pricing evaluations.
          </Hint>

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
                unpublishing
                  ? "ha-button ha-button--danger"
                  : "ha-button"
              }
              disabled={busy}
              onClick={saveOffer}
            >
              {busy ? "Saving…" : "Confirm changes"}
            </button>
          </div>
        </Section>
      )}

      {/* MAIN EDITOR */}

      <div hidden={discardPending || saveConfirmation}>
        <form
          className="ha-dialog-form"
          noValidate
          onSubmit={submit}
        >
          {/* OFFER SUMMARY */}

          <div className="ha-dialog-summary">
            <div className="ha-dialog-summary-item">
              <span>Offer name</span>
              <strong>
                {form.name.trim() || "New offer"}
              </strong>
            </div>

            <div className="ha-dialog-summary-item">
              <span>Pricing arrangement</span>
              <strong>
                {getOfferPricingLabel(payload, formatMoney)}
              </strong>
            </div>

            <div className="ha-dialog-summary-item">
              <span>Publication status</span>
              <AdminStatusBadge
                status={
                  form.isPublished
                    ? "Published"
                    : "Unpublished"
                }
              />
            </div>
          </div>

          {/* EDITOR NAVIGATION */}

          <div
            className="ha-dialog-tabs"
            role="group"
            aria-label="Offer editor sections"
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

              <Section title="Offer identity" icon={Gift}>
                <div className="ha-form-grid">

                  <AdminField label="Offer name" full>
                    <input
                      {...field("name")}
                      maxLength={OFFER_LIMITS.name}
                      placeholder="e.g. A Day by the Sea"
                      required
                    />
                  </AdminField>

                  <AdminField label="Public slug" full>
                    <input
                      value={form.slug}
                      disabled={busy}
                      placeholder="a-day-by-the-sea"
                      onChange={(event) => {
                        setAutoSlug(false);
                        update("slug", event.target.value);
                      }}
                      required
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

                  <AdminField label="Offer category" full>
                    <input
                      {...field("category")}
                      list="ha-offer-category-suggestions"
                      maxLength={OFFER_LIMITS.category}
                      placeholder="Select or enter a category"
                      required
                    />

                    <datalist id="ha-offer-category-suggestions">
                      {OFFER_CATEGORIES.map((category) => (
                        <option
                          key={category}
                          value={category}
                        />
                      ))}
                    </datalist>
                  </AdminField>

                </div>

                <Hint>
                  The offer name and category describe its
                  guest-facing identity. Catalog filters determine
                  how it is grouped.
                </Hint>
              </Section>

              <Section title="Offer presentation" icon={FileText}>
                <AdminField label="Offer description" full>
                  <textarea
                    {...field("description")}
                    rows={5}
                    maxLength={OFFER_LIMITS.description}
                    placeholder="Describe the experience, its highlights and what makes this offer special."
                    required
                  />
                </AdminField>

                <div className="ha-character-count">
                  {form.description.length} / 2000
                </div>

                <div className="ha-offer-selection-section">
                  <div className="ha-offer-selection-heading">
                    <strong>Catalog filters</strong>
                    <span>{form.filters.length} selected</span>
                  </div>

                  <div className="ha-offer-choice-grid">
                    {OFFER_FILTERS.map((filter) => (
                      <Choice
                        key={filter.value}
                        label={filter.label}
                        selected={form.filters.includes(
                          filter.value
                        )}
                        disabled={busy}
                        onClick={() =>
                          toggleSelection(
                            "filters", filter.value
                          )
                        }
                      />
                    ))}
                  </div>
                </div>
              </Section>

            </div>
          )}

          {/* ===========================================
              PRICING AND ELIGIBILITY
              =========================================== */}

          {activeTab === "pricing" && (
            <div className="ha-dialog-columns">

              <div className="ha-dialog-column">

                <Section title="Pricing configuration" icon={Tag}>
                  <div className="ha-form-grid">

                    <AdminField label="Pricing model" full>
                      <select
                        value={form.pricingType}
                        disabled={busy}
                        onChange={(event) =>
                          changePricingType(event.target.value)
                        }
                      >
                        {OFFER_PRICING_TYPES.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                    </AdminField>

                    {(isFixedPrice || isDiscount) && (
                      <AdminField
                        label={pricingDetails.amountLabel}
                        full
                      >
                        <input
                          {...field(
                            isFixedPrice
                              ? "price"
                              : "discountValue"
                          )}
                          type="number"
                          min={isDiscount ? 0.01 : 0}
                          max={
                            isPercentage
                              ? 100
                              : OFFER_LIMITS.maximumAmount
                          }
                          step="0.01"
                          placeholder="0.00"
                        />
                      </AdminField>
                    )}

                    <AdminField label="Pricing unit" full>
                      <input
                        {...field("priceUnit")}
                        list="ha-offer-price-units"
                        maxLength={OFFER_LIMITS.priceUnit}
                        placeholder="per package"
                      />

                      <datalist id="ha-offer-price-units">
                        {OFFER_PRICE_UNITS.map((unit) => (
                          <option key={unit} value={unit} />
                        ))}
                      </datalist>
                    </AdminField>

                  </div>

                  <div className="ha-quotation-review-total">
                    <span>Offer pricing preview</span>
                    <strong>
                      {getOfferPricingLabel(
                        payload, formatMoney
                      )}
                    </strong>
                  </div>

                  <Hint>{pricingDetails?.description}</Hint>

                  {isDiscount && (
                    <Hint>
                      Accommodation discounts apply to eligible
                      stay pricing. The backend calculates the
                      final discount and payable amount.
                    </Hint>
                  )}
                </Section>

                <Section
                  title="Validity period"
                  icon={CalendarDays}
                >
                  <div className="ha-form-grid">

                    <AdminField label="Valid from">
                      <input
                        {...field("validFrom")}
                        type="date"
                        max={form.validUntil || undefined}
                      />
                    </AdminField>

                    <AdminField label="Valid through">
                      <input
                        {...field("validUntil")}
                        type="date"
                        min={form.validFrom || undefined}
                      />
                    </AdminField>

                  </div>

                  <Hint>
                    Validity dates are inclusive and use Sri Lankan
                    hotel time. Both dates are required for automated
                    accommodation redemption.
                  </Hint>
                </Section>

              </div>

              <div className="ha-dialog-column">

                <Section
                  title="Eligible room categories"
                  icon={BedDouble}
                >
                  {roomTypesLoading ? (
                    <p className="ha-muted ha-small-text">
                      Loading room categories…
                    </p>
                  ) : roomTypesError ? (
                    <AdminNotice
                      type="warning"
                      message="Room categories could not be loaded. Existing eligibility selections will be preserved."
                    />
                  ) : availableRoomTypes.length ? (
                    <>
                      <Choice
                        label="All eligible room categories"
                        description="No specific room category restriction"
                        selected={
                          form.eligibleRoomTypes.length === 0
                        }
                        disabled={busy}
                        onClick={() =>
                          update("eligibleRoomTypes", [])
                        }
                      />

                      <div className="ha-offer-room-grid">
                        {availableRoomTypes.map((room) => (
                          <Choice
                            key={room._id}
                            label={room.name || room.slug}
                            description={
                              room.isActive === false
                                ? "Inactive room category"
                                : undefined
                            }
                            selected={
                              form.eligibleRoomTypes.includes(
                                room._id
                              )
                            }
                            disabled={
                              busy ||
                              (
                                room.isActive === false &&
                                !form.eligibleRoomTypes.includes(
                                  room._id
                                )
                              )
                            }
                            onClick={() =>
                              toggleSelection(
                                "eligibleRoomTypes",
                                room._id
                              )
                            }
                          />
                        ))}
                      </div>
                    </>
                  ) : (
                    <p className="ha-muted ha-small-text">
                      No room categories are currently available.
                    </p>
                  )}

                  {roomSelectionAvailable &&
                    missingRoomTypes.length > 0 && (
                    <div className="ha-offer-selection-section">
                      <AdminNotice
                        type="warning"
                        message="Some previously selected room categories are not present in the loaded catalog."
                      />

                      {missingRoomTypes.map((id) => (
                        <Choice
                          key={id}
                          label="Unavailable room category"
                          description={id}
                          selected
                          disabled={busy}
                          onClick={() =>
                            toggleSelection(
                              "eligibleRoomTypes", id
                            )
                          }
                        />
                      ))}
                    </div>
                  )}

                  <div className="ha-offer-selection-heading">
                    <span>Room eligibility</span>
                    <strong>
                      {form.eligibleRoomTypes.length
                        ? `${form.eligibleRoomTypes.length} selected`
                        : "All eligible categories"}
                    </strong>
                  </div>

                  <Hint>
                    An empty room selection means no specific room
                    category restriction. Individual room availability
                    and capacity requirements still apply.
                  </Hint>
                </Section>

                <Section title="Stay & guest requirements" icon={Settings2}>
                  <div className="ha-form-grid">

                    <AdminField label="Minimum stay (nights)" full>
                      <input
                        {...field("minimumNights")}
                        type="number"
                        min={1}
                        max={14}
                        step={1}
                      />
                    </AdminField>

                    <AdminField label="Minimum guests">
                      <input
                        {...field("minimumGuests")}
                        type="number"
                        min={1}
                        max={100}
                        step={1}
                      />
                    </AdminField>

                    <AdminField label="Maximum guests">
                      <input
                        {...field("maximumGuests")}
                        type="number"
                        min={Number(form.minimumGuests) || 1}
                        max={100}
                        step={1}
                        placeholder="No maximum"
                      />
                    </AdminField>

                  </div>

                  <Hint>
                    These restrictions are evaluated when an
                    accommodation promotion is redeemed.
                  </Hint>
                </Section>

              </div>

            </div>
          )}

          {/* ===========================================
              INCLUSIONS AND PUBLISHING
              =========================================== */}

          {activeTab === "publishing" && (
            <div className="ha-dialog-columns">

              <Section title="Package details" icon={ListChecks}>
                <AdminField label="Offer inclusions" full>
                  <textarea
                    {...field("inclusions")}
                    rows={5}
                    placeholder={
                      "Welcome refreshments\nAccess to the infinity pool\nSelected dining experience"
                    }
                  />
                </AdminField>

                <div className="ha-event-space-list-meta">
                  <span>One inclusion per line</span>
                  <span>
                    {formatNumber(inclusions.length)} / 50
                  </span>
                </div>

                <AdminField label="Terms & conditions" full>
                  <textarea
                    {...field("terms")}
                    rows={6}
                    maxLength={OFFER_LIMITS.terms}
                    placeholder="Specify availability conditions, redemption restrictions and package terms."
                  />
                </AdminField>

                <div className="ha-character-count">
                  {form.terms.length} / 3000
                </div>
              </Section>

              <div className="ha-dialog-column">

                <Section title="Publication settings" icon={Settings2}>
                  <Toggle
                    title="Publish offer"
                    description="Include this offer in the backend public catalog."
                    checked={form.isPublished}
                    disabled={busy}
                    onChange={(value) =>
                      update("isPublished", value)
                    }
                  />

                  <Toggle
                    title="Enable accommodation redemption"
                    description="Allow eligible accommodation discount calculations."
                    checked={form.bookingEnabled}
                    disabled={
                      busy ||
                      (
                        !form.bookingEnabled &&
                        (
                          !form.isPublished ||
                          !accommodationCandidate
                        )
                      )
                    }
                    onChange={(value) =>
                      update("bookingEnabled", value)
                    }
                  />

                  <AdminField label="Display order" full>
                    <input
                      {...field("displayOrder")}
                      type="number"
                      min={0}
                      max={10000}
                      step={1}
                    />
                  </AdminField>

                  {!accommodationCandidate && (
                    <Hint>
                      Automated redemption requires a supported
                      discount pricing model and the Accommodation
                      catalog filter.
                    </Hint>
                  )}

                  {!form.isPublished && (
                    <Hint>
                      Unpublished offers cannot be redeemed.
                      Their configuration remains saved.
                    </Hint>
                  )}
                </Section>

                <Section title="Commercial readiness" icon={ShieldCheck}>
                  <div className="ha-offer-readiness-list">

                    {[
                      {
                        label: "Offer published",
                        ready: form.isPublished,
                      },
                      {
                        label: "Supported accommodation discount",
                        ready: accommodationCandidate,
                      },
                      {
                        label: "Pricing amount configured",
                        ready:
                          isDiscount &&
                          Number(form.discountValue) > 0 &&
                          (
                            !isPercentage ||
                            Number(form.discountValue) <= 100
                          ),
                      },
                      {
                        label: "Validity dates configured",
                        ready: Boolean(
                          form.validFrom &&
                          form.validUntil &&
                          form.validUntil >= form.validFrom
                        ),
                      },
                      {
                        label: "Terms and conditions provided",
                        ready: Boolean(form.terms.trim()),
                      },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="ha-offer-readiness-item"
                      >
                        <span
                          className={[
                            "ha-offer-readiness-marker",
                            item.ready
                              ? "ha-offer-readiness-marker--ready"
                              : "",
                          ].join(" ")}
                        >
                          {item.ready && <Check size={13} />}
                        </span>

                        <span>{item.label}</span>
                      </div>
                    ))}

                  </div>

                  <Hint>
                    Commercial readiness is a configuration
                    checklist, not a guarantee of availability
                    or guest eligibility. Final validation is
                    performed by the backend.
                  </Hint>
                </Section>

              </div>

            </div>
          )}

          {/* EDITOR FOOTER */}

          <div className="ha-event-dialog-actions">
            <span className="ha-modal-footer-note">
              {dirty
                ? "You have unsaved offer changes."
                : "Half Light · Offer management"}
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
                disabled={editing && !meaningfulChanges}
              >
                <Save size={17} />
                {editing ? "Save offer" : "Create offer"}
              </AdminSubmit>
            </div>
          </div>

        </form>
      </div>
    </AdminModal>
  );
}