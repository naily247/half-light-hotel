import { useState } from "react";

import {
  Waves,
  ConciergeBell,
  AlertTriangle,
  CircleCheck,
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

import {
  ACTIVE_SERVICE_STATUSES,
  CLOSED_SERVICE_STATUSES,
} from "./serviceConstants.js";

import ServiceRequestRegister from
  "./ServiceRequestRegister.jsx";

import FacilityInventory from
  "./FacilityInventory.jsx";

// ---------------------------------------------------------
// MAIN HOTEL SERVICES WORKSPACE
// ---------------------------------------------------------

export default function AdminServices() {
  const [activeTab, setActiveTab] =
    useState("requests");

  // -------------------------------------------------------
  // LIVE DATA
  // -------------------------------------------------------

  const summary = useAdminQuery(
    "/services/requests/summary"
  );

  const facilities = useAdminQuery(
    "/facilities/admin"
  );

  const statistics =
    summary.data;

  const counts =
    statistics?.statusCounts;

  const facilityRecords =
    facilities.data || [];

  // -------------------------------------------------------
  // SERVICE STATISTICS
  // -------------------------------------------------------

  const openRequests = counts
    ? ACTIVE_SERVICE_STATUSES.reduce(
        (total, status) =>
          total + Number(counts[status] || 0),
        0
      )
    : undefined;

  const closedRequests = counts
    ? CLOSED_SERVICE_STATUSES.reduce(
        (total, status) =>
          total + Number(counts[status] || 0),
        0
      )
    : undefined;

  const completedRequests =
    counts?.Completed;

  const urgentRequests =
    statistics?.urgentRequests;

  // -------------------------------------------------------
  // FACILITY STATISTICS
  // -------------------------------------------------------

  const activeFacilities =
    facilities.data
      ? facilityRecords.filter(
          (facility) =>
            facility.isActive
        ).length
      : undefined;

  const requestEnabledFacilities =
    facilities.data
      ? facilityRecords.filter(
          (facility) =>
            facility.isActive &&
            facility.acceptsRequests
        ).length
      : undefined;

  // -------------------------------------------------------
  // WORKSPACE NAVIGATION
  // -------------------------------------------------------

  const tabs = [
    {
      value: "requests",

      label: "Service requests",

      count: openRequests,
    },

    {
      value: "facilities",

      label: "Facilities",

      count:
        facilities.data
          ? facilityRecords.length
          : undefined,
    },

    {
      value: "history",

      label: "Service history",

      count: closedRequests,
    },
  ];

  // -------------------------------------------------------
  // REFRESH OPERATIONS
  // -------------------------------------------------------

  function requestsChanged() {
    summary.refresh();
  }

  // -------------------------------------------------------
  // WORKSPACE INTERFACE
  // -------------------------------------------------------

  return (
    <div className="ha-workspace ha-services">

      {/* PAGE HEADER */}

      <AdminPageHeader
        eyebrow="Experiences & services"

        title="Hotel services"

        description="Coordinate guest requests, manage hotel facilities and oversee service fulfillment."
      />

      {/* SUMMARY ERRORS */}

      {summary.error && (
        <AdminNotice
          type="warning"

          message={
            `Service statistics unavailable: ${summary.error}`
          }
        />
      )}

      {facilities.error &&
        activeTab !== "facilities" && (
          <AdminNotice
            type="warning"

            message={
              `Facility information unavailable: ${facilities.error}`
            }
          />
        )}

      {/* ===============================================
          LIVE OPERATIONAL STATISTICS
          =============================================== */}

      <div className="ha-stat-grid">

        <AdminStatCard
          label="Active facilities"

          value={formatNumber(
            activeFacilities
          )}

          detail={
            requestEnabledFacilities === undefined
              ? "Operational hotel facilities"
              : `${requestEnabledFacilities} accepting service requests`
          }

          icon={Waves}

          accent
        />

        <AdminStatCard
          label="Open service requests"

          value={formatNumber(
            openRequests
          )}

          detail="Pending, accepted and in progress"

          icon={ConciergeBell}
        />

        <AdminStatCard
          label="Urgent requests"

          value={formatNumber(
            urgentRequests
          )}

          detail="Open requests requiring priority attention"

          icon={AlertTriangle}
        />

        <AdminStatCard
          label="Completed services"

          value={formatNumber(
            completedRequests
          )}

          detail="Successfully fulfilled requests"

          icon={CircleCheck}
        />

      </div>

      {/* WORKSPACE NAVIGATION */}

      <AdminTabs
        tabs={tabs}

        value={activeTab}

        onChange={setActiveTab}
      />

      {/* ===============================================
          ACTIVE SERVICE REQUESTS
          =============================================== */}

      {activeTab === "requests" && (

        facilities.loading ? (

          <AdminLoading
            text="Loading hotel service information…"
          />

        ) : facilities.error ? (

          <AdminError
            message={facilities.error}

            onRetry={facilities.refresh}
          />

        ) : (

          <ServiceRequestRegister
            key="active-service-requests"

            facilities={facilityRecords}

            summary={statistics}

            onChanged={requestsChanged}
          />

        )

      )}

      {/* ===============================================
          FACILITY MANAGEMENT
          =============================================== */}

      {activeTab === "facilities" && (

        <FacilityInventory
          facilities={facilities}
        />

      )}

      {/* ===============================================
          SERVICE HISTORY
          =============================================== */}

      {activeTab === "history" && (

        <ServiceRequestRegister
          key="historical-service-requests"

          facilities={facilityRecords}

          summary={statistics}

          history

          onChanged={requestsChanged}
        />

      )}

    </div>
  );
}