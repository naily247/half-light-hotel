import { useEffect, useState } from "react";

import {
  FileText,
  Settings2,
  History,
  Send,
  CheckCircle2,
  XCircle,
  Ban,
  CopyPlus,
  CalendarCheck,
  ArrowUpRight,
  Clock3,
  ShieldCheck,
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
  AdminStatusBadge,
} from "../../components/ui/AdminUI.jsx";

import {
  AdminField,
  AdminDetails,
} from "../../components/ui/AdminWorkspace.jsx";

import {
  formatMoney,
  formatDate,
  formatDateTime,
  formatNumber,
} from "../../utils/adminFormatters.js";

import {
  CLOSED_INQUIRY_STATUSES,
} from "./eventConstants.js";

import {
  QUOTATION_TRANSITIONS,
  QUOTATION_ACTIONS,
  getQuotationValidityDate,
} from "./quotationConstants.js";

// ---------------------------------------------------------
// CONFIGURATION
// ---------------------------------------------------------

const TABS = [
  {
    value: "pricing",
    label: "Pricing & terms",
    icon: FileText,
  },
  {
    value: "operations",
    label: "Operations",
    icon: Settings2,
  },
  {
    value: "history",
    label: "History & revisions",
    icon: History,
  },
];

const ACTION_ICONS = {
  Issued: Send,
  Accepted: CheckCircle2,
  Rejected: XCircle,
  Cancelled: Ban,
};

// ---------------------------------------------------------
// SHARED COMPONENTS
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

function QuotationReference({ value }) {
  return (
    <span
      className="ha-quotation-reference"
      title={value}
    >
      {value || "—"}
    </span>
  );
}

function getInquiryId(quotation) {
  return typeof quotation.inquiry === "object"
    ? quotation.inquiry?._id
    : quotation.inquiry;
}

// ---------------------------------------------------------
// QUOTATION PRICING BREAKDOWN
// ---------------------------------------------------------

function PricingView({ quotation }) {
  return (
    <div className="ha-dialog-form">

      <Section
        title="Itemized quotation"
        icon={FileText}
      >
        <div className="ha-quotation-breakdown-scroll">

          <table className="ha-quotation-breakdown-table">
            <thead>
              <tr>
                <th>Charge description</th>
                <th>Quantity</th>
                <th>Unit price</th>
                <th>Amount</th>
              </tr>
            </thead>

            <tbody>
              {(quotation.items || []).map(
                (item, index) => (
                  <tr key={item._id || index}>
                    <td>{item.description}</td>

                    <td>
                      {formatNumber(item.quantity)}
                    </td>

                    <td>
                      {formatMoney(item.unitPrice)}
                    </td>

                    <td>
                      <strong>
                        {formatMoney(item.amount)}
                      </strong>
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>

        </div>
      </Section>

      <div className="ha-dialog-columns">

        <Section
          title="Commercial terms"
          icon={ShieldCheck}
        >
          <div className="ha-quotation-terms-text">
            {quotation.terms ||
              "No additional commercial terms recorded."}
          </div>
        </Section>

        <Section
          title="Financial summary"
          icon={FileText}
        >
          <div className="ha-quotation-price-breakdown">

            <div>
              <span>Subtotal</span>
              <strong>
                {formatMoney(quotation.subtotal)}
              </strong>
            </div>

            <div>
              <span>Discount</span>
              <strong>
                {formatMoney(quotation.discount)}
              </strong>
            </div>

            <div className="ha-quotation-total">
              <span>Quotation total</span>
              <strong>
                {formatMoney(quotation.totalAmount)}
              </strong>
            </div>

          </div>
        </Section>

      </div>

    </div>
  );
}

// ---------------------------------------------------------
// REVISION HISTORY
// ---------------------------------------------------------

function RevisionHistory({
  inquiryId,
  currentId,
  onSelectRevision,
  busy,
}) {
  const [page, setPage] = useState(1);

  const revisions = useAdminQuery(
    "/events/quotations",
    {
      inquiry: inquiryId,
      page,
      limit: 5,
    }
  );

  const records = revisions.data || [];

  const totalPages = Math.max(
    1,
    Number(revisions.pagination?.totalPages || 1)
  );

  if (revisions.loading) {
    return (
      <AdminLoading text="Loading quotation revisions…" />
    );
  }

  if (revisions.error) {
    return (
      <AdminError
        message={revisions.error}
        onRetry={revisions.refresh}
      />
    );
  }

  return (
    <div className="ha-quotation-revisions">

      {!records.length && (
        <p className="ha-muted ha-small-text">
          No quotation revisions found.
        </p>
      )}

      {records.map((revision) => {
        const selected =
          revision._id === currentId;

        return (
          <div
            key={revision._id}
            className={[
              "ha-quotation-revision-card",
              selected
                ? "ha-quotation-revision-card--current"
                : "",
            ].filter(Boolean).join(" ")}
          >
            <div className="ha-quotation-revision-top">
              <div>
                <strong>
                  Revision {String(revision.revision).padStart(2, "0")}
                </strong>

                <span>
                  {selected
                    ? "Currently viewing"
                    : formatDateTime(revision.createdAt)}
                </span>
              </div>

              <AdminStatusBadge
                status={revision.status}
              />
            </div>

            <div className="ha-quotation-revision-bottom">
              <strong>
                {formatMoney(revision.totalAmount)}
              </strong>

              {!selected && (
                <button
                  type="button"
                  className="ha-icon-button"
                  title="View quotation revision"
                  aria-label={`View revision ${revision.revision}`}
                  disabled={busy || !onSelectRevision}
                  onClick={() =>
                    onSelectRevision(revision._id)
                  }
                >
                  <ArrowUpRight size={17} />
                </button>
              )}
            </div>
          </div>
        );
      })}

      {totalPages > 1 && (
        <div className="ha-quotation-revision-pagination">

          <button
            type="button"
            className="ha-button ha-button--secondary"
            disabled={page <= 1 || busy}
            onClick={() =>
              setPage((previous) => previous - 1)
            }
          >
            Previous
          </button>

          <span className="ha-muted ha-small-text">
            {page} / {totalPages}
          </span>

          <button
            type="button"
            className="ha-button ha-button--secondary"
            disabled={page >= totalPages || busy}
            onClick={() =>
              setPage((previous) => previous + 1)
            }
          >
            Next
          </button>

        </div>
      )}

    </div>
  );
}

// ---------------------------------------------------------
// HISTORY VIEW
// ---------------------------------------------------------

function HistoryView({
  quotation,
  onSelectRevision,
  busy,
}) {
  const inquiryId =
    getInquiryId(quotation);

  return (
    <div className="ha-dialog-columns">

      <div className="ha-dialog-column">

        <Section
          title="Quotation timeline"
          icon={Clock3}
        >
          <AdminDetails
            items={[
              {
                label: "Created",
                value: formatDateTime(
                  quotation.createdAt
                ),
              },
              {
                label: "Issued",
                value: quotation.issuedAt
                  ? formatDateTime(quotation.issuedAt)
                  : "Not issued",
              },
              {
                label: "Accepted",
                value: quotation.acceptedAt
                  ? formatDateTime(quotation.acceptedAt)
                  : "Not accepted",
              },
              {
                label: "Last updated",
                value: formatDateTime(
                  quotation.updatedAt
                ),
              },
              {
                label: "Valid through",
                value: formatDate(
                  getQuotationValidityDate(
                    quotation.validUntil
                  )
                ),
              },
              {
                label: "Revision",
                value: String(
                  quotation.revision
                ).padStart(2, "0"),
              },
            ]}
          />
        </Section>

        <Section
          title="Acceptance evidence"
          icon={ShieldCheck}
        >
          <div className="ha-quotation-terms-text">
            {quotation.acceptanceEvidence ||
              "No guest acceptance evidence recorded."}
          </div>
        </Section>

      </div>

      <Section
        title="Quotation revisions"
        icon={History}
      >
        {inquiryId ? (
          <RevisionHistory
            inquiryId={inquiryId}
            currentId={quotation._id}
            onSelectRevision={onSelectRevision}
            busy={busy}
          />
        ) : (
          <p className="ha-muted ha-small-text">
            Associated enquiry unavailable.
          </p>
        )}
      </Section>

    </div>
  );
}

// ---------------------------------------------------------
// QUOTATION MANAGEMENT CONTENT
// ---------------------------------------------------------

function QuotationContent({
  quotation,
  busy,
  onBusyChange,
  onSaved,
  onClose,
  onSelectRevision,
  onRevise,
  onCreateBooking,
}) {
  const [record, setRecord] =
    useState(quotation);

  const [activeTab, setActiveTab] =
    useState("pricing");

  const [operation, setOperation] =
    useState("");

  const [evidence, setEvidence] =
    useState("");

  const [operationConfirmed, setOperationConfirmed] =
    useState(false);

  const [error, setError] =
    useState("");

  const [notice, setNotice] =
    useState("");

  const [now, setNow] =
    useState(() => Date.now());

  // Update time-dependent controls without
  // calling Date.now() directly during render.

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  // -------------------------------------------------------
  // DERIVED OPERATIONAL STATE
  // -------------------------------------------------------

  const inquiryId =
    getInquiryId(record);

  const inquiryClosed =
    CLOSED_INQUIRY_STATUSES.includes(
      record.inquiry?.status
    );

  const expiryTimestamp =
    new Date(record.validUntil).getTime();

  const expired =
    !Number.isFinite(expiryTimestamp) ||
    expiryTimestamp <= now;

  const actions =
    QUOTATION_TRANSITIONS[record.status] || [];

  const selectedAction =
    QUOTATION_ACTIONS[operation];

  const canRevise =
    Boolean(inquiryId) &&
    !inquiryClosed &&
    ["Draft", "Issued", "Rejected", "Cancelled"]
      .includes(record.status);

  const canCreateBooking =
    record.status === "Accepted" &&
    !expired &&
    !inquiryClosed &&
    Boolean(inquiryId);

  function isActionBlocked(status) {
    return (
      ["Issued", "Accepted"].includes(status) &&
      (expired || inquiryClosed)
    );
  }

  // -------------------------------------------------------
  // STATUS OPERATIONS
  // -------------------------------------------------------

  function selectOperation(status) {
    setOperation(status);
    setEvidence("");
    setOperationConfirmed(false);
    setError("");
    setNotice("");
  }

  function cancelOperation() {
    setOperation("");
    setEvidence("");
    setOperationConfirmed(false);
    setError("");
  }

  async function confirmOperation() {
    if (
      busy ||
      !actions.includes(operation) ||
      isActionBlocked(operation)
    ) {
      return;
    }

    if (!operationConfirmed) {
      setError(
        "Confirm that you intend to perform this quotation operation."
      );
      return;
    }

    const acceptanceEvidence =
      evidence.trim();

    if (
      operation === "Accepted" &&
      (
        !acceptanceEvidence ||
        acceptanceEvidence.length > 1000
      )
    ) {
      setError(
        "Provide guest acceptance evidence of up to 1000 characters."
      );
      return;
    }

    const body = {
      status: operation,

      ...(operation === "Accepted"
        ? { acceptanceEvidence }
        : {}),
    };

    setError("");
    setNotice("");
    onBusyChange(true);

    try {
      const response = await adminApi.patch(
        `/events/quotations/${record._id}/status`,
        body
      );

      // The mutation response returns references
      // as IDs rather than populated objects.
      // Preserve the populated enquiry and venue.

      setRecord((previous) => ({
        ...previous,
        ...response.data,

        inquiry: previous.inquiry,
        eventSpace: previous.eventSpace,
      }));

      const message =
        `Quotation status updated to ${operation}.`;

      setNotice(message);

      cancelOperation();

      onSaved?.(message);

    } catch (failure) {
      setError(
        failure.message ||
          "Unable to update quotation status."
      );

    } finally {
      onBusyChange(false);
    }
  }

  // -------------------------------------------------------
  // SAFE NAVIGATION
  // -------------------------------------------------------

  function confirmNavigation(callback) {
    if (busy) return;

    if (
      (evidence.trim() || operationConfirmed) &&
      !window.confirm(
        "Discard the pending quotation operation?"
      )
    ) {
      return;
    }

    callback?.();
  }

  // -------------------------------------------------------
  // MAIN INTERFACE
  // -------------------------------------------------------

  return (
    <div className="ha-dialog-form">

      <AdminNotice
        type="error"
        message={error}
      />

      <AdminNotice message={notice} />

      {/* QUOTATION SUMMARY */}

      <div className="ha-dialog-summary">

        <div className="ha-dialog-summary-item">
          <span>Quotation status</span>

          <AdminStatusBadge
            status={record.status}
          />
        </div>

        <div className="ha-dialog-summary-item">
          <span>Total quotation</span>

          <strong>
            {formatMoney(record.totalAmount)}
          </strong>
        </div>

        <div className="ha-dialog-summary-item">
          <span>Valid through</span>

          <strong>
            {formatDate(
              getQuotationValidityDate(
                record.validUntil
              )
            )}
          </strong>
        </div>

      </div>

      {/* ENQUIRY AND QUOTATION IDENTITY */}

      <div className="ha-quotation-detail-context">

        <div>
          <span>Quotation reference</span>

          <QuotationReference
            value={record.reference}
          />
        </div>

        <div>
          <span>Contact</span>

          <strong>
            {record.inquiry?.contactName ||
              "Unavailable"}
          </strong>
        </div>

        <div>
          <span>Event space</span>

          <strong>
            {record.eventSpace?.name ||
              "Unavailable"}
          </strong>
        </div>

        <div>
          <span>Expected guests</span>

          <strong>
            {formatNumber(
              record.inquiry?.expectedGuests
            )}
          </strong>
        </div>

      </div>

      {expired && (
        <AdminNotice
          type="warning"
          message="The quotation validity period has expired. Expired quotations cannot be issued, accepted or used to create new event bookings."
        />
      )}

      {/* INTERNAL NAVIGATION */}

      <div
        className="ha-dialog-tabs"
        role="group"
        aria-label="Quotation management views"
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

      {/* PRICING AND TERMS */}

      {activeTab === "pricing" && (
        <PricingView quotation={record} />
      )}

      {/* =============================================
          OPERATIONS
          ============================================= */}

      {activeTab === "operations" && (
        <div className="ha-dialog-columns">

          <Section
            title="Quotation operations"
            icon={Settings2}
          >

            {!operation && actions.length > 0 && (
              <div className="ha-reservation-action-list">

                {actions.map((status) => {
                  const action =
                    QUOTATION_ACTIONS[status];

                  const Icon =
                    ACTION_ICONS[status];

                  const blocked =
                    isActionBlocked(status);

                  return (
                    <button
                      key={status}
                      type="button"
                      className="ha-reservation-action"
                      disabled={busy || blocked}
                      onClick={() =>
                        selectOperation(status)
                      }
                    >
                      <span className="ha-reservation-action-icon">
                        <Icon size={20} />
                      </span>

                      <span className="ha-reservation-action-content">
                        <strong>
                          {action.label}
                        </strong>

                        <small>
                          {blocked
                            ? "Unavailable because the enquiry is closed or the quotation has expired."
                            : action.description}
                        </small>
                      </span>
                    </button>
                  );
                })}

              </div>
            )}

            {/* OPERATION CONFIRMATION */}

            {selectedAction && (
              <div className="ha-dialog-column">

                <div>
                  <h3>{selectedAction.label}?</h3>

                  <p className="ha-muted ha-small-text ha-service-section-note">
                    {selectedAction.description}
                  </p>
                </div>

                {operation === "Issued" && (
                  <AdminNotice
                    type="warning"
                    message="Issuing records the quotation status only. It does not automatically send the quotation to the guest."
                  />
                )}

                {operation === "Accepted" && (
                  <>
                    <AdminNotice
                      type="warning"
                      message="Accepted quotations cannot be directly revised. Confirm the guest has agreed to the complete pricing and commercial terms."
                    />

                    <AdminField
                      label="Guest acceptance evidence"
                      full
                    >
                      <textarea
                        value={evidence}
                        disabled={busy}
                        rows={4}
                        maxLength={1000}
                        placeholder="Record the signed quotation, email confirmation or other verifiable acceptance reference."

                        onChange={(event) =>
                          setEvidence(
                            event.target.value
                          )
                        }
                      />
                    </AdminField>

                    <div className="ha-character-count">
                      {evidence.length} / 1000
                    </div>
                  </>
                )}

                {["Cancelled", "Rejected"].includes(
                  operation
                ) && (
                  <AdminNotice
                    type="warning"
                    message="This quotation will no longer be available for acceptance. Its original pricing and history will be retained."
                  />
                )}

                <label className="ha-quotation-confirmation">
                  <input
                    type="checkbox"
                    checked={operationConfirmed}
                    disabled={busy}
                    onChange={(event) =>
                      setOperationConfirmed(
                        event.target.checked
                      )
                    }
                  />

                  <span>
                    I confirm this quotation operation.
                  </span>
                </label>

                <div className="ha-operation-actions">

                  <button
                    type="button"
                    className="ha-button ha-button--secondary"
                    disabled={busy}
                    onClick={cancelOperation}
                  >
                    Go back
                  </button>

                  <button
                    type="button"

                    className={
                      ["Cancelled", "Rejected"].includes(
                        operation
                      )
                        ? "ha-button ha-button--danger"
                        : "ha-button"
                    }

                    disabled={
                      busy ||
                      !operationConfirmed ||
                      isActionBlocked(operation) ||
                      (
                        operation === "Accepted" &&
                        !evidence.trim()
                      )
                    }

                    onClick={confirmOperation}
                  >
                    {busy
                      ? "Updating…"
                      : "Confirm operation"}
                  </button>

                </div>

              </div>
            )}

            {/* TERMINAL STATUS */}

            {!actions.length && (
              <div className="ha-service-closed-state">

                <ShieldCheck
                  size={32}
                  strokeWidth={1.4}
                />

                <strong>
                  {record.status === "Accepted"
                    ? "Quotation accepted"
                    : "Quotation finalized"}
                </strong>

                <p>
                  This quotation has no further
                  status transitions.
                </p>

              </div>
            )}

          </Section>

          {/* COMMERCIAL WORKFLOW */}

          <div className="ha-dialog-column">

            <Section
              title="Quotation revision"
              icon={CopyPlus}
            >

              <p className="ha-muted ha-small-text">
                Prepare revised commercial arrangements
                while retaining the original quotation
                and its financial history.
              </p>

              {!canRevise && (
                <p className="ha-muted ha-small-text ha-service-section-note">
                  This quotation cannot be directly
                  revised in its current state.
                </p>
              )}

              <button
                type="button"
                className="ha-button ha-button--secondary ha-event-quotation-link"

                disabled={
                  busy ||
                  !canRevise ||
                  !onRevise
                }

                onClick={() =>
                  confirmNavigation(
                    () => onRevise(record)
                  )
                }
              >
                <CopyPlus size={17} />

                Create revision

                <ArrowUpRight size={16} />
              </button>

            </Section>

            <Section
              title="Event booking"
              icon={CalendarCheck}
            >

              <p className="ha-muted ha-small-text">
                Convert accepted commercial arrangements
                into a confirmed event booking, subject
                to venue and schedule availability.
              </p>

              {record.status !== "Accepted" && (
                <p className="ha-muted ha-small-text ha-service-section-note">
                  Guest acceptance is required
                  before creating a booking.
                </p>
              )}

              {record.status === "Accepted" &&
                !canCreateBooking && (
                  <AdminNotice
                    type="warning"
                    message="This accepted quotation is not currently eligible for a new booking."
                  />
                )}

              <button
                type="button"
                className="ha-button ha-event-quotation-link"

                disabled={
                  busy ||
                  !canCreateBooking ||
                  !onCreateBooking
                }

                onClick={() =>
                  confirmNavigation(
                    () => onCreateBooking(record)
                  )
                }
              >
                <CalendarCheck size={17} />

                Create event booking

                <ArrowUpRight size={16} />
              </button>

            </Section>

          </div>

        </div>
      )}

      {/* HISTORY AND REVISIONS */}

      {activeTab === "history" && (
        <HistoryView
          quotation={record}
          busy={busy}

          onSelectRevision={
            onSelectRevision
              ? (id) =>
                  confirmNavigation(
                    () => onSelectRevision(id)
                  )
              : undefined
          }
        />
      )}

      {/* INTERNAL FOOTER */}

      <div className="ha-event-dialog-actions">

        <span className="ha-modal-footer-note">
          Half Light · Event quotations · Revision{" "}

          {String(record.revision).padStart(2, "0")}
        </span>

        <button
          type="button"
          className="ha-button ha-button--secondary"
          disabled={busy}
          onClick={() =>
            confirmNavigation(onClose)
          }
        >
          Close dialog
        </button>

      </div>

    </div>
  );
}

// ---------------------------------------------------------
// MAIN QUOTATION DETAIL MODAL
// ---------------------------------------------------------

export default function EventQuotationDetailModal({
  quotationId,
  onClose,
  onSaved,
  onSelectRevision,
  onRevise,
  onCreateBooking,
}) {
  const [busy, setBusy] =
    useState(false);

  const detail = useAdminQuery(
    `/events/quotations/${quotationId}`
  );

  function requestClose() {
    if (busy) return;

    if (!detail.data) {
      onClose();
      return;
    }

    if (
      window.confirm(
        "Close this quotation? Any pending operation will be discarded."
      )
    ) {
      onClose();
    }
  }

  return (
    <AdminModal
      open
      size="wide"

      className="ha-event-quotation-detail-modal"

      title="Event quotation"

      description={
        detail.data
          ? `${detail.data.inquiry?.contactName || "Event quotation"} · Revision ${detail.data.revision}`
          : "Quotation pricing and commercial operations."
      }

      busy={busy}
      onClose={requestClose}
    >

      {detail.loading ? (
        <AdminLoading
          text="Loading event quotation…"
        />

      ) : detail.error ? (
        <AdminError
          message={detail.error}
          onRetry={detail.refresh}
        />

      ) : detail.data ? (
        <QuotationContent
          key={quotationId}
          quotation={detail.data}

          busy={busy}
          onBusyChange={setBusy}

          onSaved={onSaved}
          onClose={onClose}
          onSelectRevision={onSelectRevision}
          onRevise={onRevise}
          onCreateBooking={onCreateBooking}
        />

      ) : (
        <AdminNotice
          type="error"
          message="The requested quotation could not be retrieved."
        />
      )}

    </AdminModal>
  );
}