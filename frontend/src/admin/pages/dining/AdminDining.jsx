import { useState } from "react";

import {
  Utensils,
  Armchair,
  CalendarClock,
  CalendarCheck,
} from "lucide-react";

import {
  useAdminQuery,
} from "../../hooks/useAdminQuery.js";

import {
  AdminPageHeader,
  AdminStatCard,
  AdminNotice,
  AdminLoading,
  AdminError,
} from "../../components/ui/AdminUI.jsx";

import {
  AdminTabs,
} from "../../components/ui/AdminWorkspace.jsx";

import {
  formatNumber,
} from "../../utils/adminFormatters.js";

import DiningReservationRegister from
  "./DiningReservationRegister.jsx";

import DiningVenueInventory from
  "./DiningVenueInventory.jsx";

import DiningTableInventory from
  "./DiningTableInventory.jsx";

import DiningMenuInventory from
  "./DiningMenuInventory.jsx";

// ---------------------------------------------------------
// MAIN DINING MANAGEMENT WORKSPACE
// ---------------------------------------------------------

export default function AdminDining() {
  const [activeTab, setActiveTab] =
    useState("reservations");

  const [selectedVenueId, setSelectedVenueId] =
    useState(null);

  // -------------------------------------------------------
  // LIVE DATA
  // -------------------------------------------------------

  const summary = useAdminQuery(
    "/dining/reservations/summary"
  );

  const venues = useAdminQuery(
    "/dining/venues/admin"
  );

  const venueRecords =
    venues.data || [];

  const statistics =
    summary.data;

  const counts =
    statistics?.statusCounts;

  const totalReservations =
    counts
      ? Object.values(counts).reduce(
          (total, count) =>
            total + Number(count || 0),
          0
        )
      : undefined;

  // -------------------------------------------------------
  // WORKSPACE NAVIGATION
  // -------------------------------------------------------

  const tabs = [
    {
      value: "reservations",
      label: "Reservations",
      count: totalReservations,
    },

    {
      value: "venues",
      label: "Dining venues",
      count:
        venues.data
          ? venueRecords.length
          : undefined,
    },

    {
      value: "tables",
      label: "Table inventory",
    },

    {
      value: "menu",
      label: "Menu management",
    },
  ];

  // -------------------------------------------------------
  // REFRESH AND CROSS-WORKSPACE NAVIGATION
  // -------------------------------------------------------

  function inventoryChanged() {
    summary.refresh();
  }

  function openVenueTables(venueId) {
    setSelectedVenueId(venueId);
    setActiveTab("tables");
  }

  // -------------------------------------------------------
  // WORKSPACE INTERFACE
  // -------------------------------------------------------

  return (
    <div className="ha-workspace ha-dining">

      {/* PAGE HEADER */}

      <AdminPageHeader
        eyebrow="Experiences & services"

        title="Dining"

        description="Manage restaurant reservations, dining venues, seating inventory and culinary offerings."
      />

      {/* ERROR FEEDBACK */}

      {summary.error && (
        <AdminNotice
          type="warning"

          message={
            `Dining statistics unavailable: ${summary.error}`
          }
        />
      )}

      {venues.error &&
        activeTab === "reservations" && (
          <AdminNotice
            type="warning"

            message={
              `Dining venue information unavailable: ${venues.error}`
            }
          />
        )}

      {/* ===============================================
          LIVE OPERATIONAL STATISTICS
          =============================================== */}

      <div className="ha-stat-grid">
        <AdminStatCard
          label="Active dining venues"

          value={formatNumber(
            statistics?.activeVenues
          )}

          detail="Operational dining experiences"

          icon={Utensils}

          accent
        />

        <AdminStatCard
          label="Operational tables"

          value={formatNumber(
            statistics?.operationalTables
          )}

          detail="Usable seating inventory"

          icon={Armchair}
        />

        <AdminStatCard
          label="Pending reservations"

          value={formatNumber(
            counts?.Pending
          )}

          detail="Awaiting confirmation"

          icon={CalendarClock}
        />

        <AdminStatCard
          label="Confirmed reservations"

          value={formatNumber(
            counts?.Confirmed
          )}

          detail="Confirmed dining records"

          icon={CalendarCheck}
        />
      </div>

      {/* LEGACY RESERVATION NOTICE */}

      {Number(
        statistics?.legacyReservations || 0
      ) > 0 && (
        <AdminNotice
          type="warning"

          message={
            `${statistics.legacyReservations} active reservation(s) require legacy venue or table allocation.`
          }
        />
      )}

      {/* WORKSPACE TABS */}

      <AdminTabs
        tabs={tabs}

        value={activeTab}

        onChange={setActiveTab}
      />

      {/* ===============================================
          DINING RESERVATIONS
          =============================================== */}

      {activeTab === "reservations" && (
        <DiningReservationRegister
          venues={venueRecords}

          onChanged={inventoryChanged}
        />
      )}

      {/* ===============================================
          DINING VENUE MANAGEMENT
          =============================================== */}

      {activeTab === "venues" && (
        <DiningVenueInventory
          venues={venues}

          onChanged={inventoryChanged}

          onViewTables={openVenueTables}
        />
      )}

      {/* ===============================================
          PHYSICAL TABLE INVENTORY
          =============================================== */}

      {activeTab === "tables" && (
        venues.loading ? (
          <AdminLoading
            text="Loading dining venues…"
          />
        ) : venues.error ? (
          <AdminError
            message={venues.error}
            onRetry={venues.refresh}
          />
        ) : (
          <DiningTableInventory
            venues={venueRecords}

            selectedVenueId={selectedVenueId}

            onSelectVenue={setSelectedVenueId}

            onChanged={inventoryChanged}
          />
        )
      )}

      {/* ===============================================
          CULINARY MENU MANAGEMENT
          =============================================== */}

      {activeTab === "menu" && (
        venues.loading ? (
          <AdminLoading
            text="Loading dining venues…"
          />
        ) : venues.error ? (
          <AdminError
            message={venues.error}
            onRetry={venues.refresh}
          />
        ) : (
          <DiningMenuInventory
            venues={venueRecords}
          />
        )
      )}

    </div>
  );
}