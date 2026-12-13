import {
  useState,
} from "react";

import {
  BedDouble,
  CheckCircle2,
  Wrench,
  Sparkles,
} from "lucide-react";

import {
  useAdminQuery,
} from "../../hooks/useAdminQuery.js";

import {
  AdminPageHeader,
  AdminStatCard,
  AdminNotice,
} from "../../components/ui/AdminUI.jsx";

import {
  AdminTabs,
} from "../../components/ui/AdminWorkspace.jsx";

import {
  formatNumber,
} from "../../utils/adminFormatters.js";

import PhysicalRoomInventory from
  "./PhysicalRoomInventory.jsx";

import RoomCategoryInventory from
  "./RoomCategoryInventory.jsx";

// ---------------------------------------------------------
// MAIN ROOM MANAGEMENT WORKSPACE
// ---------------------------------------------------------

export default function AdminRooms() {
  const [activeTab, setActiveTab] =
    useState("inventory");

  const summary =
    useAdminQuery(
      "/rooms/summary"
    );

  // Administrative endpoint includes inactive categories.

  const categories =
    useAdminQuery(
      "/rooms/types/admin"
    );

  const data =
    summary.data;

  const roomTypes =
    categories.data || [];

  const tabs = [
    {
      value: "inventory",

      label: "Physical inventory",

      count: data?.totalRooms,
    },

    {
      value: "categories",

      label: "Room categories",

      count:
        categories.data

          ? roomTypes.length

          : undefined,
    },
  ];

  function inventoryChanged() {
    summary.refresh();
  }

  return (
    <div className="ha-workspace ha-rooms">

      {/* PAGE HEADER */}

      <AdminPageHeader
        eyebrow="Accommodation operations"

        title="Rooms"

        description="Manage physical room inventory, accommodation categories and operational readiness."
      />

      {/* SUMMARY ERRORS */}

      {summary.error && (
        <AdminNotice
          type="warning"

          message={
            `Room statistics unavailable: ${summary.error}`
          }
        />
      )}

      {categories.error &&
        activeTab === "inventory" && (
          <AdminNotice
            type="warning"

            message={
              `Room categories unavailable: ${categories.error}`
            }
          />
        )}

      {/* LIVE ROOM STATISTICS */}

      <div className="ha-stat-grid">

        <AdminStatCard
          label="Physical inventory"

          value={formatNumber(
            data?.totalRooms
          )}

          detail="All registered physical rooms"

          icon={BedDouble}

          accent
        />

        <AdminStatCard
          label="Operational rooms"

          value={formatNumber(
            data?.operationalRooms
          )}

          detail="Included in usable inventory"

          icon={CheckCircle2}
        />

        <AdminStatCard
          label="Under maintenance"

          value={formatNumber(
            data?.maintenanceRooms
          )}

          detail={
            `${formatNumber(data?.inactiveRooms)} inactive rooms`
          }

          icon={Wrench}
        />

        <AdminStatCard
          label="Inspection required"

          value={formatNumber(
            data?.inspectionRequiredRooms
          )}

          detail="Awaiting room readiness verification"

          icon={Sparkles}
        />

      </div>

      {/* WORKSPACE NAVIGATION */}

      <AdminTabs
        tabs={tabs}

        value={activeTab}

        onChange={setActiveTab}
      />

      {/* PHYSICAL ROOM MANAGEMENT */}

      {activeTab === "inventory" && (
        <PhysicalRoomInventory
          roomTypes={roomTypes}

          onInventoryChange={inventoryChanged}
        />
      )}

      {/* ROOM CATEGORY MANAGEMENT */}

      {activeTab === "categories" && (
        <RoomCategoryInventory
          categories={categories}

          onInventoryChange={inventoryChanged}
        />
      )}

    </div>
  );
}