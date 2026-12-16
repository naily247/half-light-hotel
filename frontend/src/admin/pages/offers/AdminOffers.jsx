import {
  Gift,
  Eye,
  EyeOff,
  BedDouble,
} from "lucide-react";

import { useAdminQuery } from "../../hooks/useAdminQuery.js";

import {
  AdminPageHeader,
  AdminStatCard,
  AdminNotice,
} from "../../components/ui/AdminUI.jsx";

import {
  formatNumber,
} from "../../utils/adminFormatters.js";

import OfferInventory from "./OfferInventory.jsx";

// ---------------------------------------------------------
// MAIN OFFERS MANAGEMENT WORKSPACE
// ---------------------------------------------------------

export default function AdminOffers() {
  const allOffers = useAdminQuery(
    "/offers/admin",
    { page: 1, limit: 1 }
  );

  const publishedOffers = useAdminQuery(
    "/offers/admin",
    { page: 1, limit: 1, published: "true" }
  );

  const unpublishedOffers = useAdminQuery(
    "/offers/admin",
    { page: 1, limit: 1, published: "false" }
  );

  const roomTypes = useAdminQuery(
    "/rooms/types/admin"
  );

  const roomRecords = Array.isArray(roomTypes.data)
    ? roomTypes.data
    : [];

  const activeRoomCount = Array.isArray(roomTypes.data)
    ? roomRecords.filter(
        (room) => room.isActive !== false
      ).length
    : undefined;

  const statisticsUnavailable =
    allOffers.error ||
    publishedOffers.error ||
    unpublishedOffers.error;

  function refreshStatistics() {
    allOffers.refresh();
    publishedOffers.refresh();
    unpublishedOffers.refresh();
    roomTypes.refresh();
  }

  // -------------------------------------------------------
  // WORKSPACE INTERFACE
  // -------------------------------------------------------

  return (
    <div className="ha-workspace ha-offers">

      <AdminPageHeader
        eyebrow="Experiences & services"
        title="Offers"
        description="Manage curated hotel experiences, promotional pricing, guest eligibility and commercial publication."
      />

      {statisticsUnavailable && (
        <AdminNotice
          type="warning"
          message="Some offer statistics could not be retrieved. Refresh the inventory to try again."
        />
      )}

      {roomTypes.error && (
        <AdminNotice
          type="warning"
          message={`Room category information unavailable: ${roomTypes.error}`}
        />
      )}

      {/* OFFER STATISTICS */}

      <div className="ha-stat-grid">

        <AdminStatCard
          label="Total offers"
          value={formatNumber(
            allOffers.pagination?.total
          )}
          detail="All configured experiences and promotions"
          icon={Gift}
          accent
        />

        <AdminStatCard
          label="Published offers"
          value={formatNumber(
            publishedOffers.pagination?.total
          )}
          detail="Visible through the public offer catalog"
          icon={Eye}
        />

        <AdminStatCard
          label="Unpublished offers"
          value={formatNumber(
            unpublishedOffers.pagination?.total
          )}
          detail="Saved offers not publicly visible"
          icon={EyeOff}
        />

        <AdminStatCard
          label="Active room categories"
          value={formatNumber(activeRoomCount)}
          detail="Room categories available for eligibility configuration"
          icon={BedDouble}
        />

      </div>

      {/* OFFER INVENTORY */}

      <OfferInventory
        roomTypes={roomRecords}
        roomTypesLoading={roomTypes.loading}
        roomTypesError={roomTypes.error}
        onChanged={refreshStatistics}
      />

    </div>
  );
}