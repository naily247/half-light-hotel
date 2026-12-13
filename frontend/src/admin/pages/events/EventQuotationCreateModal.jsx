import { useId, useRef, useState } from "react";

import {
  FileText,
  CalendarDays,
  Plus,
  Trash2,
  Users,
  MapPin,
  Info,
} from "lucide-react";

import { adminApi } from "../../api/adminApi.js";

import {
  useAdminQuery,
} from "../../hooks/useAdminQuery.js";

import {
  AdminModal,
  AdminNotice,
  AdminLoading,
  AdminError,
} from "../../components/ui/AdminUI.jsx";

import {
  AdminField,
  AdminSubmit,
} from "../../components/ui/AdminWorkspace.jsx";

import {
  formatMoney,
  formatDate,
  formatNumber,
  getHotelDateKey,
} from "../../utils/adminFormatters.js";

import {
  CLOSED_INQUIRY_STATUSES,
} from "./eventConstants.js";

import {
  QUOTATION_LIMITS,
  QUOTATION_ITEM_SUGGESTIONS,
  calculateItemMinor,
  calculateQuotationTotals,
  addQuotationMonths,
  isQuotationDate,
} from "./quotationConstants.js";

// ---------------------------------------------------------
// SHARED CONFIGURATION
// ---------------------------------------------------------

const TABS = [
  {
    value: "items",
    label: "Quotation items",
    icon: FileText,
  },
  {
    value: "terms",
    label: "Validity & terms",
    icon: CalendarDays,
  },
];

function blankItem(id) {
  return {
    id,
    description: "",
    quantity: "1",
    unitPrice: "",
  };
}

function getInitialForm(previousQuotation) {
  const previousItems =
    previousQuotation?.items || [];

  return {
    items: previousItems.length
      ? previousItems.map((item, index) => ({
          id: index + 1,
          description: item.description || "",
          quantity: String(item.quantity),
          unitPrice: String(item.unitPrice),
        }))
      : [blankItem(1)],

    discount:
      String(previousQuotation?.discount ?? 0),

    terms:
      previousQuotation?.terms || "",

    validUntil: "",
  };
}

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
// QUOTATION EDITOR CONTENT
// ---------------------------------------------------------

function QuotationEditor({
  inquiry,
  previousQuotation,
  busy,
  onBusyChange,
  onCreated,
  onClose,
}) {
  const formId = useId();
  const suggestionsId = useId();

  const [form, setForm] = useState(
    () => getInitialForm(previousQuotation)
  );

  const nextItemId = useRef(
    form.items.length + 1
  );

  const [today] = useState(
    () => getHotelDateKey()
  );

  const [tab, setTab] =
    useState("items");

  const [error, setError] =
    useState("");

  const [confirmClose, setConfirmClose] =
    useState(false);

  const [revisionConfirmed, setRevisionConfirmed] =
    useState(false);

  const revising =
    Boolean(previousQuotation);

  const maximumDate =
    addQuotationMonths(
      today,
      QUOTATION_LIMITS.validityMonths
    );

  const totals =
    calculateQuotationTotals(
      form.items,
      form.discount
    );

  const dirty =
    JSON.stringify(form) !==
    JSON.stringify(
      getInitialForm(previousQuotation)
    );

  const closedInquiry =
    CLOSED_INQUIRY_STATUSES.includes(
      inquiry.status
    );

  const spaceUnavailable =
    !inquiry.eventSpace ||
    inquiry.eventSpace.isActive === false;

  const capacityExceeded =
    Boolean(inquiry.eventSpace) &&
    inquiry.expectedGuests >
      inquiry.eventSpace.capacity;

  const revisionBlocked =
    previousQuotation?.status === "Accepted";

  const blocked =
    closedInquiry ||
    spaceUnavailable ||
    capacityExceeded ||
    revisionBlocked;

  // -------------------------------------------------------
  // FORM OPERATIONS
  // -------------------------------------------------------

  function update(key, value) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function updateItem(id, key, value) {
    setForm((previous) => ({
      ...previous,

      items: previous.items.map((item) =>
        item.id === id
          ? { ...item, [key]: value }
          : item
      ),
    }));
  }

  function addItem() {
    if (
      busy ||
      form.items.length >= QUOTATION_LIMITS.maxItems
    ) {
      return;
    }

    const id =
      nextItemId.current++;

    setForm((previous) => ({
      ...previous,
      items: [
        ...previous.items,
        blankItem(id),
      ],
    }));
  }

  function removeItem(id) {
    if (busy || form.items.length <= 1) {
      return;
    }

    setForm((previous) => ({
      ...previous,

      items: previous.items.filter(
        (item) => item.id !== id
      ),
    }));
  }

  function requestClose() {
    if (busy) return;

    if (dirty) {
      setConfirmClose(true);
      return;
    }

    onClose();
  }

  function fail(message, destination = "items") {
    setError(message);
    setTab(destination);
  }

  // -------------------------------------------------------
  // SAVE QUOTATION
  // -------------------------------------------------------

  async function submit(event) {
    event.preventDefault();

    if (busy || blocked || confirmClose) {
      return;
    }

    setError("");

    if (
      !form.items.length ||
      form.items.length > QUOTATION_LIMITS.maxItems
    ) {
      return fail(
        "Provide between 1 and 100 quotation items."
      );
    }

    const items = [];

    for (const [index, item] of form.items.entries()) {
      const description =
        item.description.trim();

      if (
        !description ||
        description.length >
          QUOTATION_LIMITS.maxDescriptionLength
      ) {
        return fail(
          `Enter a valid description for item ${index + 1}.`
        );
      }

      if (calculateItemMinor(item) === null) {
        return fail(
          `Check the quantity and unit price for item ${index + 1}.`
        );
      }

      items.push({
        description,
        quantity: Number(item.quantity),
        unitPrice: Number(item.unitPrice),
      });
    }

    if (!totals.valid) {
      return fail(totals.error);
    }

    const currentDate =
      getHotelDateKey();

    const latestDate =
      addQuotationMonths(
        currentDate,
        QUOTATION_LIMITS.validityMonths
      );

    if (
      !isQuotationDate(form.validUntil) ||
      form.validUntil < currentDate ||
      form.validUntil > latestDate
    ) {
      return fail(
        "Select a validity date within the next 12 months.",
        "terms"
      );
    }

    if (
      form.terms.trim().length >
      QUOTATION_LIMITS.maxTermsLength
    ) {
      return fail(
        "Quotation terms must not exceed 3000 characters.",
        "terms"
      );
    }

    if (revising && !revisionConfirmed) {
      return fail(
        "Confirm that you intend to create a new quotation revision.",
        "terms"
      );
    }

    const body = {
      inquiry: inquiry._id,

      items,

      discount:
        totals.discountMinor / 100,

      validUntil:
        form.validUntil,

      terms:
        form.terms.trim(),
    };

    onBusyChange(true);

    try {
      const response =
        await adminApi.post(
          "/events/quotations",
          body
        );

      onCreated(response.data);

    } catch (failure) {
      setError(
        failure.message ||
          "Unable to create event quotation."
      );

    } finally {
      onBusyChange(false);
    }
  }

  // -------------------------------------------------------
  // EDITOR INTERFACE
  // -------------------------------------------------------

  return (
    <>
      <AdminNotice
        type="error"
        message={error}
      />

      {closedInquiry && (
        <AdminNotice
          type="warning"
          message="This enquiry is closed or cancelled. New quotations cannot be created."
        />
      )}

      {spaceUnavailable && (
        <AdminNotice
          type="warning"
          message="The associated event space is unavailable."
        />
      )}

      {capacityExceeded && (
        <AdminNotice
          type="warning"
          message="The expected guest count exceeds the current venue capacity."
        />
      )}

      {revisionBlocked && (
        <AdminNotice
          type="warning"
          message="An accepted quotation cannot be directly revised."
        />
      )}

      {/* UNSAVED CHANGES CONFIRMATION */}

      {confirmClose && (
        <div className="ha-guest-discard-confirm">
          <div>
            <strong>
              Discard quotation changes?
            </strong>

            <p>
              Unsaved quotation items and terms
              will be lost.
            </p>
          </div>

          <div className="ha-operation-actions">
            <button
              type="button"
              className="ha-button ha-button--secondary"
              onClick={() => setConfirmClose(false)}
            >
              Continue editing
            </button>

            <button
              type="button"
              className="ha-button ha-button--danger"
              onClick={onClose}
            >
              Discard quotation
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

          {/* ENQUIRY CONTEXT */}

          <div className="ha-quotation-context">

            <div className="ha-quotation-context-identity">
              <span>
                {revising
                  ? "Quotation revision"
                  : "Quotation for"}
              </span>

              <strong>
                {inquiry.contactName}
              </strong>

              <small>
                {inquiry.eventType}
              </small>
            </div>

            <div className="ha-event-space-preview-item">
              <MapPin size={19} />

              <div>
                <span>Event space</span>

                <strong>
                  {inquiry.eventSpace?.name ||
                    "Unavailable"}
                </strong>
              </div>
            </div>

            <div className="ha-event-space-preview-item">
              <Users size={19} />

              <div>
                <span>Expected guests</span>

                <strong>
                  {formatNumber(
                    inquiry.expectedGuests
                  )}
                </strong>
              </div>
            </div>

            <div className="ha-event-space-preview-item">
              <CalendarDays size={19} />

              <div>
                <span>Preferred date</span>

                <strong>
                  {formatDate(
                    inquiry.preferredDate
                  )}
                </strong>
              </div>
            </div>

          </div>

          {/* INTERNAL NAVIGATION */}

          <div
            className="ha-dialog-tabs"
            role="group"
            aria-label="Quotation editor views"
          >
            {TABS.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.value}
                  type="button"
                  disabled={busy}
                  aria-pressed={tab === item.value}

                  className={[
                    "ha-dialog-tab",

                    tab === item.value
                      ? "ha-dialog-tab--active"
                      : "",
                  ].join(" ")}

                  onClick={() => setTab(item.value)}
                >
                  <Icon size={17} />
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* ===========================================
              QUOTATION LINE ITEMS
              =========================================== */}

          {tab === "items" && (
            <Section
              title="Itemized event charges"
              icon={FileText}
            >

              <datalist id={suggestionsId}>
                {QUOTATION_ITEM_SUGGESTIONS.map(
                  (description) => (
                    <option
                      key={description}
                      value={description}
                    />
                  )
                )}
              </datalist>

              <div className="ha-quotation-items-scroll">

                <div className="ha-quotation-items-table">

                  <div className="ha-quotation-item-heading">
                    <span>Charge description</span>
                    <span>Quantity</span>
                    <span>Unit price (LKR)</span>
                    <span>Amount (LKR)</span>
                    <span />
                  </div>

                  {form.items.map((item, index) => {
                    const amount =
                      calculateItemMinor(item);

                    return (
                      <div
                        className="ha-quotation-item-row"
                        key={item.id}
                      >

                        <input
                          aria-label={`Item ${index + 1} description`}
                          value={item.description}
                          list={suggestionsId}
                          disabled={busy}
                          maxLength={200}
                          placeholder="Enter charge description"

                          onChange={(event) =>
                            updateItem(
                              item.id,
                              "description",
                              event.target.value
                            )
                          }
                        />

                        <input
                          aria-label={`Item ${index + 1} quantity`}
                          type="number"
                          min={1}
                          max={100000}
                          step={1}
                          disabled={busy}
                          value={item.quantity}

                          onChange={(event) =>
                            updateItem(
                              item.id,
                              "quantity",
                              event.target.value
                            )
                          }
                        />

                        <input
                          aria-label={`Item ${index + 1} unit price`}
                          type="number"
                          min={0}
                          max={1000000000}
                          step="0.01"
                          disabled={busy}
                          value={item.unitPrice}
                          placeholder="0.00"

                          onChange={(event) =>
                            updateItem(
                              item.id,
                              "unitPrice",
                              event.target.value
                            )
                          }
                        />

                        <strong className="ha-quotation-item-amount">
                          {amount === null
                            ? "—"
                            : formatMoney(amount / 100)}
                        </strong>

                        <button
                          type="button"
                          className="ha-icon-button ha-quotation-remove-item"
                          title="Remove item"
                          aria-label={`Remove item ${index + 1}`}
                          disabled={
                            busy ||
                            form.items.length <= 1
                          }

                          onClick={() =>
                            removeItem(item.id)
                          }
                        >
                          <Trash2 size={17} />
                        </button>

                      </div>
                    );
                  })}

                </div>
              </div>

              <div className="ha-quotation-item-controls">

                <button
                  type="button"
                  className="ha-button ha-button--secondary"
                  disabled={
                    busy ||
                    form.items.length >= 100
                  }
                  onClick={addItem}
                >
                  <Plus size={17} />
                  Add charge
                </button>

                <span className="ha-muted ha-small-text">
                  {form.items.length} of 100 items
                </span>

              </div>

              {/* PRICING CONTROLS */}

              <div className="ha-quotation-pricing">

                <div>
                  <AdminField
                    label="Fixed discount (LKR)"
                    full
                  >
                    <input
                      type="number"
                      min={0}
                      max={1000000000}
                      step="0.01"
                      value={form.discount}
                      disabled={busy}

                      onChange={(event) =>
                        update(
                          "discount",
                          event.target.value
                        )
                      }
                    />
                  </AdminField>

                  <p className="ha-muted ha-small-text">
                    The discount is deducted from
                    the complete quotation subtotal.
                  </p>
                </div>

                <div className="ha-quotation-price-breakdown">

                  <div>
                    <span>Subtotal</span>

                    <strong>
                      {totals.valid
                        ? formatMoney(
                            totals.subtotalMinor / 100
                          )
                        : "—"}
                    </strong>
                  </div>

                  <div>
                    <span>Discount</span>

                    <strong>
                      {totals.valid
                        ? formatMoney(
                            totals.discountMinor / 100
                          )
                        : "—"}
                    </strong>
                  </div>

                  <div className="ha-quotation-total">
                    <span>Quotation total</span>

                    <strong>
                      {totals.valid
                        ? formatMoney(
                            totals.totalMinor / 100
                          )
                        : "—"}
                    </strong>
                  </div>

                </div>

              </div>

              {!totals.valid && (
                <p className="ha-muted ha-small-text">
                  {totals.error}
                </p>
              )}

            </Section>
          )}

          {/* ===========================================
              VALIDITY AND TERMS
              =========================================== */}

          {tab === "terms" && (
            <div className="ha-dialog-columns">

              <Section
                title="Commercial conditions"
                icon={CalendarDays}
              >

                <div className="ha-dialog-column">

                  <AdminField
                    label="Valid until"
                    full
                  >
                    <input
                      type="date"
                      min={today}
                      max={maximumDate}
                      value={form.validUntil}
                      disabled={busy}
                      required

                      onChange={(event) =>
                        update(
                          "validUntil",
                          event.target.value
                        )
                      }
                    />
                  </AdminField>

                  <AdminField
                    label="Terms and conditions"
                    full
                  >
                    <textarea
                      rows={7}
                      maxLength={3000}
                      value={form.terms}
                      disabled={busy}
                      placeholder="Payment conditions, deposit requirements, cancellation terms and event arrangements."

                      onChange={(event) =>
                        update(
                          "terms",
                          event.target.value
                        )
                      }
                    />
                  </AdminField>

                  <div className="ha-character-count">
                    {form.terms.length} / 3000
                  </div>

                </div>

              </Section>

              <Section
                title="Quotation review"
                icon={FileText}
              >

                <div className="ha-quotation-review-summary">

                  <div>
                    <span>Contact</span>
                    <strong>
                      {inquiry.contactName}
                    </strong>
                  </div>

                  <div>
                    <span>Items</span>
                    <strong>
                      {form.items.length}
                    </strong>
                  </div>

                  <div>
                    <span>Currency</span>
                    <strong>LKR</strong>
                  </div>

                  <div>
                    <span>Initial status</span>
                    <strong>Draft</strong>
                  </div>

                  <div>
                    <span>Valid until</span>

                    <strong>
                      {form.validUntil
                        ? formatDate(form.validUntil)
                        : "Not selected"}
                    </strong>
                  </div>

                </div>

                <div className="ha-quotation-review-total">
                  <span>
                    Total quotation amount
                  </span>

                  <strong>
                    {totals.valid
                      ? formatMoney(
                          totals.totalMinor / 100
                        )
                      : "—"}
                  </strong>
                </div>

                {revising && (
                  <div className="ha-dialog-column">

                    <AdminNotice
                      type="warning"
                      message="A new revision will be created. The backend supersedes the previous quotation if it is Draft or Issued."
                    />

                    <label className="ha-quotation-confirmation">
                      <input
                        type="checkbox"
                        checked={revisionConfirmed}
                        disabled={busy}

                        onChange={(event) =>
                          setRevisionConfirmed(
                            event.target.checked
                          )
                        }
                      />

                      <span>
                        I confirm the creation
                        of a new quotation revision.
                      </span>
                    </label>

                  </div>
                )}

                <div className="ha-event-enquiry-note">
                  <Info size={17} />

                  <p>
                    Saving creates a draft quotation.
                    It does not send an email,
                    confirm the event or reserve
                    the venue.
                  </p>
                </div>

              </Section>

            </div>
          )}

          {/* ===========================================
              EDITOR FOOTER
              =========================================== */}

          <div className="ha-event-dialog-actions">

            <span className="ha-modal-footer-note">
              {dirty
                ? "You have unsaved quotation changes."
                : "Half Light · Event quotations"}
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

              {tab === "items" ? (
                <button
                  type="button"
                  className="ha-button"
                  disabled={busy || blocked}

                  onClick={() =>
                    setTab("terms")
                  }
                >
                  Review quotation
                </button>

              ) : (
                <AdminSubmit
                  busy={busy}
                  disabled={
                    blocked ||
                    confirmClose
                  }
                >
                  {revising
                    ? "Create revision"
                    : "Save draft"}
                </AdminSubmit>
              )}

            </div>

          </div>

        </form>

      </div>
    </>
  );
}

// ---------------------------------------------------------
// MAIN QUOTATION CREATION MODAL
// ---------------------------------------------------------

export default function EventQuotationCreateModal({
  inquiryId,
  previousQuotation = null,
  onClose,
  onCreated,
}) {
  const [busy, setBusy] =
    useState(false);

  const inquiry = useAdminQuery(
    `/events/inquiries/${inquiryId}`
  );

  function requestClose() {
    if (busy) return;

    if (!inquiry.data) {
      onClose();
      return;
    }

    if (
      window.confirm(
        "Close the quotation editor? Any unsaved changes will be lost."
      )
    ) {
      onClose();
    }
  }

  return (
    <AdminModal
      open
      size="wide"

      className="ha-event-quotation-create-modal"

      title={
        previousQuotation
          ? "Create quotation revision"
          : "Prepare event quotation"
      }

      description={
        previousQuotation
          ? `Revise quotation version ${previousQuotation.revision}.`
          : "Prepare itemized pricing and commercial terms for an event."
      }

      busy={busy}
      onClose={requestClose}
    >

      {inquiry.loading ? (
        <AdminLoading
          text="Loading event enquiry…"
        />

      ) : inquiry.error ? (
        <AdminError
          message={inquiry.error}
          onRetry={inquiry.refresh}
        />

      ) : inquiry.data ? (
        <QuotationEditor
          key={
            `${inquiryId}-${previousQuotation?._id || "new"}`
          }

          inquiry={inquiry.data}
          previousQuotation={previousQuotation}

          busy={busy}
          onBusyChange={setBusy}

          onCreated={onCreated}
          onClose={onClose}
        />

      ) : (
        <AdminNotice
          type="error"
          message="The associated event enquiry could not be retrieved."
        />
      )}

    </AdminModal>
  );
}