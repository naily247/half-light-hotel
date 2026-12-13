import { useState } from "react";
import {
  Plus, Eye, FileText, ArrowLeft,
  Search, ArrowRight, CopyPlus,
} from "lucide-react";

import { adminApi } from "../../api/adminApi.js";
import { useAdminQuery } from "../../hooks/useAdminQuery.js";
import { useAdminFilters } from "../../hooks/useAdminFilters.js";

import {
  AdminPanel, AdminDataTable, AdminPagination,
  AdminStatusBadge, AdminNotice, AdminModal,
  AdminLoading, AdminError,
} from "../../components/ui/AdminUI.jsx";

import {
  AdminSearch, AdminFilter, AdminToolbar,
} from "../../components/ui/AdminWorkspace.jsx";

import {
  formatMoney, formatDate, formatDateTime,
} from "../../utils/adminFormatters.js";

import {
  CLOSED_INQUIRY_STATUSES,
} from "./eventConstants.js";

import {
  QUOTATION_STATUSES,
  getQuotationValidityDate,
} from "./quotationConstants.js";

import EventQuotationCreateModal from
  "./EventQuotationCreateModal.jsx";

import EventQuotationDetailModal from
  "./EventQuotationDetailModal.jsx";

// ---------------------------------------------------------
// ENQUIRY SELECTION MODAL
// ---------------------------------------------------------

function InquiryPickerModal({ onClose, onSelect }) {
  const filters = useAdminFilters({
    initialFilters: { status: "" },
    initialLimit: 10,
  });

  const inquiries = useAdminQuery(
    "/events/inquiries",
    filters.query
  );

  const records = inquiries.data || [];

  return (
    <AdminModal
      open
      size="wide"
      title="Select event enquiry"
      description="Choose an existing enquiry to prepare its quotation."
      className="ha-quotation-inquiry-picker"
      onClose={onClose}
      footer={
        <button
          type="button"
          className="ha-button ha-button--secondary"
          onClick={onClose}
        >
          Cancel
        </button>
      }
    >
      <div className="ha-dialog-form">

        <AdminToolbar
          loading={inquiries.loading}
          onRefresh={inquiries.refresh}
        >
          <AdminSearch
            value={filters.search}
            placeholder="Search contact or event type…"
            onChange={(value) =>
              filters.setSearch(value.slice(0, 100))
            }
          />

          <AdminFilter
            label="Enquiry status"
            value={filters.filters.status}
            options={["New", "Contacted", "In Discussion"]}
            allLabel="All statuses"
            onChange={(value) =>
              filters.updateFilter("status", value)
            }
          />
        </AdminToolbar>

        {inquiries.loading || filters.isSearching ? (
          <AdminLoading text="Loading event enquiries…" />
        ) : inquiries.error ? (
          <AdminError
            message={inquiries.error}
            onRetry={inquiries.refresh}
          />
        ) : records.length ? (
          <div className="ha-quotation-inquiry-list">

            {records.map((inquiry) => {
              const unavailable =
                CLOSED_INQUIRY_STATUSES.includes(inquiry.status) ||
                !inquiry.eventSpace ||
                inquiry.eventSpace.isActive === false ||
                inquiry.expectedGuests > inquiry.eventSpace.capacity;

              return (
                <button
                  key={inquiry._id}
                  type="button"
                  className="ha-quotation-inquiry-option"
                  disabled={unavailable}
                  onClick={() => onSelect(inquiry._id)}
                >
                  <div className="ha-quotation-inquiry-icon">
                    <FileText size={21} strokeWidth={1.6} />
                  </div>

                  <div className="ha-quotation-inquiry-identity">
                    <strong>{inquiry.contactName}</strong>
                    <span>
                      {inquiry.eventType}
                      {" · "}
                      {inquiry.eventSpace?.name || "Unavailable venue"}
                    </span>
                    <small>
                      {inquiry.email}
                    </small>
                  </div>

                  <div className="ha-quotation-inquiry-date">
                    <span>Preferred date</span>
                    <strong>{formatDate(inquiry.preferredDate)}</strong>
                  </div>

                  <div className="ha-quotation-inquiry-guests">
                    <span>Guests</span>
                    <strong>{inquiry.expectedGuests}</strong>
                  </div>

                  <AdminStatusBadge status={inquiry.status} />

                  <ArrowRight size={18} />
                </button>
              );
            })}

          </div>
        ) : (
          <div className="ha-quotation-empty">
            <Search size={30} strokeWidth={1.4} />
            <strong>No event enquiries found</strong>
            <p>Record an enquiry before preparing a quotation.</p>
          </div>
        )}

        <div className="ha-table-bottom">
          <span className="ha-muted ha-small-text">
            Closed or unavailable enquiries cannot be selected.
          </span>

          <AdminPagination
            pagination={inquiries.pagination}
            onChange={filters.setPage}
            disabled={inquiries.loading || filters.isSearching}
          />
        </div>

      </div>
    </AdminModal>
  );
}

// ---------------------------------------------------------
// ENQUIRY CONTEXT
// ---------------------------------------------------------

function InquiryContext({ inquiryId, onClearInquiry }) {
  const inquiry = useAdminQuery(
    `/events/inquiries/${inquiryId}`
  );

  const record = inquiry.data;

  return (
    <div className="ha-quotation-filter-context">
      <div className="ha-quotation-filter-icon">
        <FileText size={23} strokeWidth={1.6} />
      </div>

      <div className="ha-quotation-filter-identity">
        <span>Quotations for event enquiry</span>

        <strong>
          {inquiry.loading
            ? "Loading enquiry…"
            : record?.contactName || "Selected enquiry"}
        </strong>

        {record && (
          <small>
            {record.eventType}
            {" · "}
            {record.eventSpace?.name || "Unavailable venue"}
            {" · "}
            {record.expectedGuests} guests
          </small>
        )}

        {inquiry.error && (
          <small>{inquiry.error}</small>
        )}
      </div>

      {record && (
        <AdminStatusBadge status={record.status} />
      )}

      {onClearInquiry && (
        <button
          type="button"
          className="ha-button ha-button--secondary"
          onClick={onClearInquiry}
        >
          <ArrowLeft size={17} />
          All quotations
        </button>
      )}
    </div>
  );
}

// ---------------------------------------------------------
// QUOTATION REGISTER CONTENT
// ---------------------------------------------------------

function QuotationRegisterContent({
  inquiryId,
  onClearInquiry,
  onChanged,
  onCreateBooking,
}) {
  const [selectedId, setSelectedId] = useState(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [editor, setEditor] = useState(null);
  const [preparing, setPreparing] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const filters = useAdminFilters({
    initialFilters: { status: "" },
    initialLimit: 15,
  });

  const quotations = useAdminQuery(
    "/events/quotations",
    {
      ...filters.query,
      ...(inquiryId ? { inquiry: inquiryId } : {}),
    }
  );

  // -------------------------------------------------------
  // REFRESH OPERATIONS
  // -------------------------------------------------------

  function refreshAll() {
    quotations.refresh();
    onChanged?.();
  }

  function openQuotation(id) {
    setNotice("");
    setError("");
    setSelectedId(id);
  }

  function saved(message) {
    setNotice(message);
    refreshAll();
  }

  // -------------------------------------------------------
  // PREPARE FIRST QUOTATION OR NEW REVISION
  // -------------------------------------------------------

  async function prepareQuotation(
    targetInquiryId,
    requestedQuotationId = null
  ) {
    if (preparing || !targetInquiryId) return;

    setPreparing(true);
    setError("");
    setNotice("");

    // Close selection dialogs so validation errors
    // remain visible in the register.

    setPickerOpen(false);
    setSelectedId(null);

    try {
      const [inquiryResponse, quotationResponse] =
        await Promise.all([
          adminApi.get(
            `/events/inquiries/${targetInquiryId}`
          ),
          adminApi.get(
            "/events/quotations",
            {
              inquiry: targetInquiryId,
              page: 1,
              limit: 1,
            }
          ),
        ]);

      const inquiry = inquiryResponse.data;
      const latest = quotationResponse.data?.[0] || null;

      if (!inquiry) {
        throw new Error("Event enquiry not found.");
      }

      if (CLOSED_INQUIRY_STATUSES.includes(inquiry.status)) {
        throw new Error(
          "This enquiry is closed or cancelled."
        );
      }

      if (!inquiry.eventSpace || inquiry.eventSpace.isActive === false) {
        throw new Error(
          "The associated event space is unavailable."
        );
      }

      if (inquiry.expectedGuests > inquiry.eventSpace.capacity) {
        throw new Error(
          "The expected guest count exceeds the venue capacity."
        );
      }

      if (latest?.status === "Accepted") {
        setSelectedId(latest._id);
        setNotice(
          "An accepted quotation already exists for this enquiry."
        );
        return;
      }

      if (
        requestedQuotationId &&
        latest?._id !== requestedQuotationId
      ) {
        if (latest?._id) {
          setSelectedId(latest._id);
        }

        setNotice(
          "A newer quotation exists. Review the latest revision before continuing."
        );
        return;
      }

      // If an existing quotation was found, the new
      // editor is initialized from that revision.

      setEditor({
        inquiryId: targetInquiryId,
        previousQuotation: latest,
      });

    } catch (failure) {
      setError(
        failure.message ||
        "Unable to prepare the quotation editor."
      );
    } finally {
      setPreparing(false);
    }
  }

  function startNewQuotation() {
    if (preparing) return;

    setError("");
    setNotice("");

    if (inquiryId) {
      prepareQuotation(inquiryId);
    } else {
      setPickerOpen(true);
    }
  }

  function reviseQuotation(quotation) {
    const targetInquiryId =
      typeof quotation.inquiry === "object"
        ? quotation.inquiry?._id
        : quotation.inquiry;

    prepareQuotation(
      targetInquiryId,
      quotation._id
    );
  }

  function quotationCreated(quotation) {
    setEditor(null);
    filters.resetFilters();
    refreshAll();

    setNotice(
      `Quotation revision ${quotation.revision} created successfully.`
    );

    if (quotation._id) {
      setSelectedId(quotation._id);
    }
  }

  function proceedToBooking(quotation) {
    if (!onCreateBooking) return;

    setSelectedId(null);
    onCreateBooking(quotation);
  }

  // -------------------------------------------------------
  // TABLE CONFIGURATION
  // -------------------------------------------------------

  const columns = [
    {
      key: "reference",
      label: "Quotation",
      render: (row) => (
        <>
          <button
            type="button"
            className="ha-record-link"
            onClick={() => openQuotation(row._id)}
          >
            Revision {String(row.revision).padStart(2, "0")}
          </button>

          <span
            className="ha-table-secondary ha-quotation-short-reference"
            title={row.reference}
          >
            {row.reference?.length > 19
              ? `${row.reference.slice(0, 15)}…`
              : row.reference || "—"}
          </span>
        </>
      ),
    },
    {
      key: "inquiry",
      label: "Contact",
      render: (row) => (
        <>
          <span className="ha-table-primary">
            {row.inquiry?.contactName || "Unavailable"}
          </span>

          <span className="ha-table-secondary">
            {row.inquiry?.email || "—"}
          </span>
        </>
      ),
    },
    {
      key: "eventSpace",
      label: "Event",
      render: (row) => (
        <>
          <span className="ha-table-primary">
            {row.inquiry?.eventType || "Event"}
          </span>

          <span className="ha-table-secondary">
            {row.eventSpace?.name || "Unavailable venue"}
          </span>
        </>
      ),
    },
    {
      key: "totalAmount",
      label: "Quotation amount",
      render: (row) => (
        <>
          <strong className="ha-money-cell">
            {formatMoney(row.totalAmount)}
          </strong>

          <span className="ha-table-secondary">
            {(row.items || []).length} charge items
          </span>
        </>
      ),
    },
    {
      key: "validUntil",
      label: "Valid through",
      render: (row) => (
        <span className="ha-table-primary">
          {formatDate(
            getQuotationValidityDate(row.validUntil)
          )}
        </span>
      ),
    },
    {
      key: "createdAt",
      label: "Created",
      render: (row) => (
        <span className="ha-event-received-date">
          {formatDateTime(row.createdAt)}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (row) => (
        <AdminStatusBadge status={row.status} />
      ),
    },
    {
      key: "actions",
      label: "Manage",
      render: (row) => (
        <div className="ha-event-row-actions">

          <button
            type="button"
            className="ha-icon-button"
            title="View quotation"
            aria-label={`View quotation revision ${row.revision}`}
            disabled={preparing}
            onClick={() => openQuotation(row._id)}
          >
            <Eye size={17} />
          </button>

          {["Draft", "Issued", "Rejected", "Cancelled"]
            .includes(row.status) &&
            !CLOSED_INQUIRY_STATUSES.includes(row.inquiry?.status) && (
              <button
                type="button"
                className="ha-icon-button"
                title="Create quotation revision"
                aria-label={`Revise quotation version ${row.revision}`}
                disabled={preparing}
                onClick={() => reviseQuotation(row)}
              >
                <CopyPlus size={17} />
              </button>
            )}

        </div>
      ),
    },
  ];

  // -------------------------------------------------------
  // REGISTER INTERFACE
  // -------------------------------------------------------

  return (
    <div className="ha-dining-register ha-event-quotation-register">

      <AdminNotice type="error" message={error} />
      <AdminNotice message={notice} />

      {inquiryId && (
        <InquiryContext
          inquiryId={inquiryId}
          onClearInquiry={onClearInquiry}
        />
      )}

      <AdminPanel
        title="Quotation register"
        description="Manage event pricing, commercial arrangements and quotation revisions."
        actions={
          <button
            type="button"
            className="ha-button"
            disabled={preparing}
            onClick={startNewQuotation}
          >
            <Plus size={18} />
            {preparing ? "Preparing…" : "New quotation"}
          </button>
        }
      >
        <AdminToolbar
          loading={quotations.loading || preparing}
          onRefresh={refreshAll}
        >
          <AdminFilter
            label="Quotation status"
            value={filters.filters.status}
            options={QUOTATION_STATUSES}
            allLabel="All statuses"
            onChange={(value) =>
              filters.updateFilter("status", value)
            }
          />

          <button
            type="button"
            className="ha-button ha-button--secondary"
            onClick={filters.resetFilters}
          >
            Clear filters
          </button>

        </AdminToolbar>

        <AdminDataTable
          columns={columns}
          rows={quotations.data || []}
          loading={quotations.loading}
          error={quotations.error}
          onRetry={quotations.refresh}
          emptyTitle="No event quotations found"
          emptyDescription="Prepare a quotation from an existing event enquiry to begin commercial coordination."
        />

        <div className="ha-table-bottom">

          <AdminFilter
            label="Records per page"
            value={String(filters.limit)}
            allLabel="Select"
            options={[
              { value: "15", label: "15" },
              { value: "30", label: "30" },
              { value: "50", label: "50" },
              { value: "100", label: "100" },
            ]}
            onChange={(value) => {
              if (value) {
                filters.changeLimit(Number(value));
              }
            }}
          />

          <AdminPagination
            pagination={quotations.pagination}
            onChange={filters.setPage}
            disabled={quotations.loading || preparing}
          />

        </div>
      </AdminPanel>

      <p className="ha-muted ha-small-text">
        Quotations retain their revision history.
        Accepted quotations establish commercial agreement
        but do not independently reserve an event space.
      </p>

      {pickerOpen && (
        <InquiryPickerModal
          onClose={() => setPickerOpen(false)}
          onSelect={(id) => prepareQuotation(id)}
        />
      )}

      {editor && (
        <EventQuotationCreateModal
          key={`${editor.inquiryId}-${editor.previousQuotation?._id || "new"}`}
          inquiryId={editor.inquiryId}
          previousQuotation={editor.previousQuotation}
          onClose={() => setEditor(null)}
          onCreated={quotationCreated}
        />
      )}

      {selectedId && (
        <EventQuotationDetailModal
          key={selectedId}
          quotationId={selectedId}
          onClose={() => setSelectedId(null)}
          onSaved={saved}
          onSelectRevision={setSelectedId}
          onRevise={reviseQuotation}
          onCreateBooking={
            onCreateBooking ? proceedToBooking : undefined
          }
        />
      )}

    </div>
  );
}

// ---------------------------------------------------------
// MAIN REGISTER
// ---------------------------------------------------------

export default function EventQuotationRegister(props) {
  return (
    <QuotationRegisterContent
      key={props.inquiryId || "all-quotations"}
      {...props}
    />
  );
}