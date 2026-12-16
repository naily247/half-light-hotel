import { useEffect, useState } from "react";
import {
  Plus, Gift, CalendarDays, BedDouble, Users,
  Settings2, ArrowRight, Eye, EyeOff, Tag,
  ShieldCheck, Clock3, Info, CheckCircle2,
  AlertCircle, ListChecks,
} from "lucide-react";

import { adminApi } from "../../api/adminApi.js";
import { useAdminQuery } from "../../hooks/useAdminQuery.js";
import { useAdminFilters } from "../../hooks/useAdminFilters.js";

import {
  AdminPanel, AdminNotice, AdminModal,
  AdminStatusBadge, AdminLoading, AdminError,
  AdminEmpty, AdminPagination,
} from "../../components/ui/AdminUI.jsx";

import {
  AdminToolbar, AdminSearch, AdminFilter,
  AdminDetails,
} from "../../components/ui/AdminWorkspace.jsx";

import {
  formatMoney, formatNumber, formatDate,
} from "../../utils/adminFormatters.js";

import {
  OFFER_PUBLICATION_OPTIONS,
  getOfferFilterLabel,
  getOfferDateKey,
  getOfferPricingLabel,
  getOfferInclusions,
  getOfferValidityStatus,
  isOfferCommerciallyCurrent,
  isAccommodationDiscountCandidate,
  getOfferRecordId,
} from "./offerConstants.js";

import OfferEditModal from "./OfferEditModal.jsx";

// ---------------------------------------------------------
// REGISTER CONFIGURATION
// ---------------------------------------------------------

const INITIAL_FILTERS = {
  published: "",
};

function useCurrentTime() {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 30000);

    return () => window.clearInterval(timer);
  }, []);

  return now;
}

function getRoomEligibility(offer, roomTypes) {
  const ids = Array.isArray(offer.eligibleRoomTypes)
    ? offer.eligibleRoomTypes.map(getOfferRecordId)
    : [];

  if (!ids.length) {
    return "All eligible room categories";
  }

  return ids.map((id) => {
    const room = roomTypes.find(
      (item) => item._id === id
    );

    return room?.name || room?.slug || "Unavailable category";
  }).join(", ");
}

function getValidityLabel(value, inclusiveEnd = false) {
  const date = getOfferDateKey(value, inclusiveEnd);

  return date ? formatDate(date) : "Not configured";
}

// ---------------------------------------------------------
// VALIDITY INDICATOR
// ---------------------------------------------------------

function ValidityIndicator({ offer, now }) {
  const status = getOfferValidityStatus(offer, now);

  const current = status === "Current";
  const expired = status === "Expired";
  const scheduled = status === "Scheduled";

  const Icon = current
    ? CheckCircle2
    : expired
      ? AlertCircle
      : Clock3;

  return (
    <span
      className={[
        "ha-offer-validity-indicator",
        current ? "ha-offer-validity--current" : "",
        expired ? "ha-offer-validity--expired" : "",
        scheduled ? "ha-offer-validity--scheduled" : "",
      ].join(" ")}
    >
      <Icon size={14} />
      {status}
    </span>
  );
}

// ---------------------------------------------------------
// COMMERCIAL REDEMPTION INDICATOR
// ---------------------------------------------------------

function RedemptionIndicator({ offer, now }) {
  const candidate =
    isAccommodationDiscountCandidate(offer);

  const commerciallyCurrent =
    isOfferCommerciallyCurrent(offer, now);

  let title;
  let description;
  let enabled = false;

  if (offer.bookingEnabled && !candidate) {
    title = "Unsupported redemption configuration";
    description =
      "Review this offer's pricing model and accommodation filters.";

  } else if (!candidate) {
    title = "Enquiry-based experience";
    description =
      "This offer does not support automated accommodation discounts.";

  } else if (!offer.bookingEnabled) {
    title = "Accommodation redemption disabled";
    description =
      "Discount pricing is configured but redemption is switched off.";

  } else if (!commerciallyCurrent) {
    title = "Outside active redemption period";
    description =
      "Redemption is configured but the offer is not currently commercially active.";

  } else {
    title = "Accommodation redemption configured";
    description =
      "Subject to backend pricing, stay and guest eligibility checks.";

    enabled = true;
  }

  return (
    <div
      className={[
        "ha-offer-redemption-state",
        enabled ? "ha-offer-redemption-state--enabled" : "",
      ].join(" ")}
    >
      <ShieldCheck size={21} strokeWidth={1.6} />

      <div>
        <strong>{title}</strong>
        <p>{description}</p>
      </div>
    </div>
  );
}

// ---------------------------------------------------------
// OFFER CARD
// ---------------------------------------------------------

function OfferCard({
  offer,
  roomTypes,
  now,
  onEdit,
  onPublicationChange,
}) {
  const inclusions = getOfferInclusions(offer.inclusions);

  const visibleInclusions = inclusions.slice(0, 3);

  const filters = Array.isArray(offer.filters)
    ? offer.filters
    : [];

  const accommodationCandidate =
    isAccommodationDiscountCandidate(offer);

  const pricingLabel = getOfferPricingLabel(
    offer,
    formatMoney
  );

  return (
    <article
      className={[
        "ha-category-card",
        "ha-offer-card",
        !offer.isPublished
          ? "ha-offer-card--unpublished"
          : "",
      ].join(" ")}
    >
      {/* OFFER IDENTITY */}

      <div className="ha-category-card-top">
        <div className="ha-category-card-icon ha-offer-card-icon">
          <Gift size={25} strokeWidth={1.5} />
        </div>

        <div className="ha-category-identity">
          <h3>{offer.name}</h3>

          <span className="ha-offer-category">
            {offer.category}
          </span>
        </div>

        <div className="ha-offer-card-status">
          <AdminStatusBadge
            status={
              offer.isPublished
                ? "Published"
                : "Unpublished"
            }
          />

          <ValidityIndicator offer={offer} now={now} />
        </div>
      </div>

      {/* OFFER DESCRIPTION */}

      <p className="ha-offer-card-description">
        {offer.description || "No offer description available."}
      </p>

      {/* CATALOG FILTERS */}

      {filters.length > 0 && (
        <div className="ha-offer-card-tags">
          {filters.map((filter) => (
            <span key={filter}>
              {getOfferFilterLabel(filter)}
            </span>
          ))}
        </div>
      )}

      {/* COMMERCIAL PRICING */}

      <div className="ha-offer-price-panel">
        <div className="ha-offer-price-icon">
          <Tag size={23} strokeWidth={1.5} />
        </div>

        <div className="ha-offer-price-content">
          <span>{offer.pricingType}</span>

          <strong>{pricingLabel}</strong>

          {offer.pricingType === "Fixed Price" && (
            <small>{offer.priceUnit || "per package"}</small>
          )}

          {accommodationCandidate && (
            <small>Eligible accommodation pricing</small>
          )}
        </div>

        <div className="ha-offer-display-order">
          <span>Display order</span>
          <strong>
            {formatNumber(offer.displayOrder ?? 0)}
          </strong>
        </div>
      </div>

      {/* VALIDITY PERIOD */}

      <div className="ha-offer-card-section">
        <div className="ha-offer-card-section-heading">
          <CalendarDays size={17} strokeWidth={1.7} />
          <h4>Validity period</h4>
        </div>

        <div className="ha-offer-validity-grid">
          <div>
            <span>Valid from</span>
            <strong>
              {getValidityLabel(offer.validFrom)}
            </strong>
          </div>

          <div>
            <span>Valid through</span>
            <strong>
              {getValidityLabel(offer.validUntil, true)}
            </strong>
          </div>
        </div>
      </div>

      {/* ROOM AND STAY ELIGIBILITY */}

      {accommodationCandidate && (
        <div className="ha-offer-card-section">
          <div className="ha-offer-card-section-heading">
            <BedDouble size={17} strokeWidth={1.7} />
            <h4>Accommodation eligibility</h4>
          </div>

          <p className="ha-offer-room-eligibility">
            {getRoomEligibility(offer, roomTypes)}
          </p>

          <div className="ha-offer-eligibility-grid">
            <div>
              <BedDouble size={17} />
              <span>Minimum stay</span>
              <strong>
                {offer.minimumNights ?? 1}{" "}
                {(offer.minimumNights ?? 1) === 1
                  ? "night"
                  : "nights"}
              </strong>
            </div>

            <div>
              <Users size={17} />
              <span>Guest requirements</span>
              <strong>
                {offer.maximumGuests != null
                  ? `${offer.minimumGuests ?? 1}–${offer.maximumGuests}`
                  : `${offer.minimumGuests ?? 1}+`} guests
              </strong>
            </div>
          </div>
        </div>
      )}

      {/* PACKAGE INCLUSIONS */}

      <div className="ha-offer-card-section">
        <div className="ha-offer-card-section-heading">
          <ListChecks size={17} strokeWidth={1.7} />
          <h4>Package inclusions</h4>
        </div>

        {visibleInclusions.length > 0 ? (
          <div className="ha-offer-inclusion-list">
            {visibleInclusions.map((item, index) => (
              <div key={`${item}-${index}`}>
                <CheckCircle2 size={14} />
                <span>{item}</span>
              </div>
            ))}

            {inclusions.length > visibleInclusions.length && (
              <small>
                +{inclusions.length - visibleInclusions.length} more inclusions
              </small>
            )}
          </div>
        ) : (
          <p className="ha-muted ha-small-text">
            No package inclusions configured.
          </p>
        )}
      </div>

      {/* REDEMPTION CONFIGURATION */}

      <RedemptionIndicator offer={offer} now={now} />

      {/* OFFER ACTIONS */}

      <div className="ha-offer-card-actions">
        <button
          type="button"
          className="ha-button ha-button--secondary"
          onClick={() => onPublicationChange(offer)}
        >
          {offer.isPublished
            ? <EyeOff size={17} />
            : <Eye size={17} />}

          {offer.isPublished ? "Unpublish" : "Publish offer"}
        </button>

        <button
          type="button"
          className="ha-button"
          onClick={() => onEdit(offer)}
        >
          <Settings2 size={17} />
          Manage offer
          <ArrowRight size={15} />
        </button>
      </div>
    </article>
  );
}

// ---------------------------------------------------------
// PUBLICATION CONFIRMATION MODAL
// ---------------------------------------------------------

function OfferPublicationModal({
  offer,
  onClose,
  onSaved,
}) {
  const publishing = !offer.isPublished;

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState(false);

  async function submit() {
    if (busy || !confirmed) return;

    setBusy(true);
    setError("");

    let savedOffer;

    try {
      const response = await adminApi.put(
        `/offers/${offer._id}`,
        {
          isPublished: publishing,

          // Republishing never automatically enables redemption.
          bookingEnabled: false,
        }
      );

      savedOffer = response.data;

    } catch (failure) {
      setError(
        failure.message ||
          "Unable to update offer publication."
      );

      return;

    } finally {
      setBusy(false);
    }

    onSaved?.(
      savedOffer,
      publishing
        ? `${offer.name} published successfully.`
        : `${offer.name} unpublished successfully.`
    );

    onClose();
  }

  function requestClose() {
    if (!busy) onClose();
  }

  return (
    <AdminModal
      open
      title={publishing ? "Publish offer" : "Unpublish offer"}
      description={offer.name}
      className="ha-offer-publication-modal"
      busy={busy}
      onClose={requestClose}
      footer={
        <div className="ha-operation-actions">
          <button
            type="button"
            className="ha-button ha-button--secondary"
            disabled={busy}
            onClick={requestClose}
          >
            Cancel
          </button>

          <button
            type="button"
            className={
              publishing
                ? "ha-button"
                : "ha-button ha-button--danger"
            }
            disabled={busy || !confirmed}
            onClick={submit}
          >
            {busy
              ? "Updating…"
              : publishing
                ? "Confirm publication"
                : "Confirm unpublishing"}
          </button>
        </div>
      }
    >
      <div className="ha-dialog-form">
        <AdminNotice type="error" message={error} />

        <div className="ha-offer-publication-context">
          <div className="ha-offer-card-icon ha-category-card-icon">
            {publishing
              ? <Eye size={24} strokeWidth={1.6} />
              : <EyeOff size={24} strokeWidth={1.6} />}
          </div>

          <div>
            <strong>{offer.name}</strong>
            <span>{offer.category}</span>
          </div>
        </div>

        <AdminDetails
          items={[
            {
              label: "Current publication",
              value: (
                <AdminStatusBadge
                  status={
                    offer.isPublished
                      ? "Published"
                      : "Unpublished"
                  }
                />
              ),
            },
            {
              label: "New publication",
              value: (
                <AdminStatusBadge
                  status={publishing ? "Published" : "Unpublished"}
                />
              ),
            },
            {
              label: "Pricing arrangement",
              value: getOfferPricingLabel(
                offer,
                formatMoney
              ),
              full: true,
            },
            {
              label: "Accommodation redemption after update",
              value: "Disabled",
              full: true,
            },
          ]}
        />

        <AdminNotice
          type="warning"
          message={
            publishing
              ? "Publishing makes this offer available through the backend public catalog. Accommodation redemption must be enabled separately in the offer editor."
              : "Unpublishing removes this offer from the backend public catalog and disables new discount redemption. Existing reservation pricing remains unchanged."
          }
        />

        <label className="ha-quotation-confirmation">
          <input
            type="checkbox"
            checked={confirmed}
            disabled={busy}
            onChange={(event) =>
              setConfirmed(event.target.checked)
            }
          />

          <span>
            {publishing
              ? "I confirm that this offer is ready for publication."
              : "I confirm that this offer should be unpublished."}
          </span>
        </label>
      </div>
    </AdminModal>
  );
}

// ---------------------------------------------------------
// MAIN OFFER INVENTORY
// ---------------------------------------------------------

export default function OfferInventory({
  roomTypes = [],
  roomTypesLoading = false,
  roomTypesError = "",
  onChanged,
}) {
  const [editorOpen, setEditorOpen] = useState(false);
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [publicationOffer, setPublicationOffer] = useState(null);
  const [notice, setNotice] = useState("");

  const now = useCurrentTime();

  const filters = useAdminFilters({
    initialFilters: INITIAL_FILTERS,
    initialLimit: 12,
  });

  const offers = useAdminQuery(
    "/offers/admin",
    filters.query
  );

  const records = Array.isArray(offers.data)
    ? offers.data
    : [];

  const loadedRoomTypes = Array.isArray(roomTypes)
    ? roomTypes
    : [];

  // -------------------------------------------------------
  // INVENTORY OPERATIONS
  // -------------------------------------------------------

  function refreshAll() {
    offers.refresh();
    onChanged?.();
  }

  function createOffer() {
    setNotice("");
    setSelectedOffer(null);
    setEditorOpen(true);
  }

  function editOffer(offer) {
    setNotice("");
    setSelectedOffer(offer);
    setEditorOpen(true);
  }

  function closeEditor() {
    setEditorOpen(false);
    setSelectedOffer(null);
  }

  function offerSaved(offer) {
    setNotice(
      selectedOffer
        ? `${offer?.name || "Offer"} updated successfully.`
        : `${offer?.name || "Offer"} created successfully.`
    );

    filters.resetFilters();
    refreshAll();
  }

  function publicationSaved(offer, message) {
    setNotice(
      message ||
        `${offer?.name || "Offer"} publication updated.`
    );

    filters.resetFilters();
    refreshAll();
  }

  function requestPublicationChange(offer) {
    setNotice("");
    setPublicationOffer(offer);
  }

  // -------------------------------------------------------
  // MAIN INVENTORY INTERFACE
  // -------------------------------------------------------

  return (
    <div className="ha-dining-register ha-offer-inventory">
      <AdminNotice message={notice} />

      <AdminPanel
        title="Offer inventory"
        description="Manage hotel experiences, promotional pricing, package inclusions and publication settings."
        actions={
          <button
            type="button"
            className="ha-button"
            onClick={createOffer}
          >
            <Plus size={18} />
            Create offer
          </button>
        }
      >
        {/* SEARCH AND PUBLICATION FILTERS */}

        <AdminToolbar
          loading={offers.loading}
          onRefresh={refreshAll}
        >
          <AdminSearch
            value={filters.search}
            placeholder="Search offers or categories…"
            onChange={(value) =>
              filters.setSearch(value.slice(0, 100))
            }
          />

          <AdminFilter
            label="Publication status"
            value={filters.filters.published}
            options={OFFER_PUBLICATION_OPTIONS}
            allLabel="All offers"
            onChange={(value) =>
              filters.updateFilter("published", value)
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

        {/* LOADING, ERROR AND EMPTY STATES */}

        {offers.loading || filters.isSearching ? (
          <AdminLoading text="Loading hotel offers…" />

        ) : offers.error ? (
          <AdminError
            message={offers.error}
            onRetry={offers.refresh}
          />

        ) : records.length > 0 ? (
          <>
            <div className="ha-offer-result-count">
              Showing {formatNumber(records.length)} offers
              {offers.pagination?.total != null && (
                <>
                  {" "}of {formatNumber(offers.pagination.total)}
                </>
              )}
            </div>

            <div className="ha-offer-grid">
              {records.map((offer) => (
                <OfferCard
                  key={offer._id}
                  offer={offer}
                  roomTypes={loadedRoomTypes}
                  now={now}
                  onEdit={editOffer}
                  onPublicationChange={requestPublicationChange}
                />
              ))}
            </div>
          </>

        ) : (
          <AdminEmpty
            title="No offers found"
            description="Create a new hotel offer or adjust the search and publication filters."
          />
        )}

        {/* PAGINATION */}

        <div className="ha-table-bottom">
          <AdminFilter
            label="Offers per page"
            value={String(filters.limit)}
            allLabel="Select"
            options={[
              { value: "6", label: "6" },
              { value: "12", label: "12" },
              { value: "24", label: "24" },
              { value: "48", label: "48" },
            ]}
            onChange={(value) => {
              if (value) {
                filters.changeLimit(Number(value));
              }
            }}
          />

          <AdminPagination
            pagination={offers.pagination}
            onChange={filters.setPage}
            disabled={
              offers.loading ||
              filters.isSearching
            }
          />
        </div>
      </AdminPanel>

      {/* COMMERCIAL GUIDANCE */}

      <div className="ha-offer-inventory-guidance">
        <div>
          <Info size={18} strokeWidth={1.7} />

          <p>
            Publication controls catalog visibility.
            Commercial redemption additionally requires supported
            pricing, validity dates and guest eligibility.
          </p>
        </div>

        <div>
          <ShieldCheck size={18} strokeWidth={1.7} />

          <p>
            Offer updates do not automatically modify existing
            reservation pricing or enable online payments.
          </p>
        </div>
      </div>

      {/* OFFER EDITOR */}

      {editorOpen && (
        <OfferEditModal
          key={selectedOffer?._id || "new-offer"}
          offer={selectedOffer}
          roomTypes={loadedRoomTypes}
          roomTypesLoading={roomTypesLoading}
          roomTypesError={roomTypesError}
          onClose={closeEditor}
          onSaved={offerSaved}
        />
      )}

      {/* PUBLICATION CONFIRMATION */}

      {publicationOffer && (
        <OfferPublicationModal
          key={publicationOffer._id}
          offer={publicationOffer}
          onClose={() => setPublicationOffer(null)}
          onSaved={publicationSaved}
        />
      )}
    </div>
  );
}