import { useState } from "react";

import {
  CalendarRange,
  MessagesSquare,
  FileText,
  CalendarCheck,
} from "lucide-react";

import { ADMIN_ENDPOINTS } from "../../api/adminEndpoints.js";
import { useAdminQuery } from "../../hooks/useAdminQuery.js";

import {
  AdminPageHeader,
  AdminStatCard,
  AdminNotice,
} from "../../components/ui/AdminUI.jsx";

import { AdminTabs } from "../../components/ui/AdminWorkspace.jsx";
import { formatNumber } from "../../utils/adminFormatters.js";

import {
  ACTIVE_INQUIRY_STATUSES,
  CLOSED_INQUIRY_STATUSES,
} from "./eventConstants.js";

import EventInquiryRegister from "./EventInquiryRegister.jsx";
import EventQuotationRegister from "./EventQuotationRegister.jsx";

// ---------------------------------------------------------
// STATISTICS HELPERS
// ---------------------------------------------------------

function countStatuses(records, statuses) {
  if (!Array.isArray(records)) {
    return undefined;
  }

  return records
    .filter((record) => statuses.includes(record._id))
    .reduce(
      (total, record) =>
        total + Number(record.count || 0),
      0
    );
}

// ---------------------------------------------------------
// EVENTS MANAGEMENT WORKSPACE
// ---------------------------------------------------------

export default function AdminEvents() {
  const [activeTab, setActiveTab] =
    useState("inquiries");

  const [quotationInquiryId, setQuotationInquiryId] =
    useState(null);

  // -------------------------------------------------------
  // WORKSPACE DATA
  // -------------------------------------------------------

  const summary = useAdminQuery(
    ADMIN_ENDPOINTS.eventSummary
  );

  const spaces = useAdminQuery(
    ADMIN_ENDPOINTS.adminEventSpaces
  );

  const statistics = summary.data;
  const spaceRecords = spaces.data || [];

  // -------------------------------------------------------
  // OPERATIONAL STATISTICS
  // -------------------------------------------------------

  const activeInquiries = countStatuses(
    statistics?.inquiries,
    ACTIVE_INQUIRY_STATUSES
  );

  const closedInquiries = countStatuses(
    statistics?.inquiries,
    CLOSED_INQUIRY_STATUSES
  );

  const activeQuotations = countStatuses(
    statistics?.quotations,
    ["Draft", "Issued", "Accepted"]
  );

  const totalQuotations = countStatuses(
    statistics?.quotations,
    [
      "Draft",
      "Issued",
      "Accepted",
      "Rejected",
      "Superseded",
      "Cancelled",
    ]
  );

  const activeBookings = countStatuses(
    statistics?.bookings,
    ["Confirmed", "In Progress"]
  );

  // -------------------------------------------------------
  // WORKSPACE NAVIGATION
  // -------------------------------------------------------

  const tabs = [
    {
      value: "inquiries",
      label: "Event enquiries",
      count: activeInquiries,
    },
    {
      value: "quotations",
      label: "Quotations",
      count: totalQuotations,
    },
    {
      value: "history",
      label: "Enquiry history",
      count: closedInquiries,
    },
  ];

  function refreshSummary() {
    summary.refresh();
  }

  function changeTab(value) {
    setQuotationInquiryId(null);
    setActiveTab(value);
  }

  function viewInquiryQuotations(inquiryId) {
    setQuotationInquiryId(inquiryId);
    setActiveTab("quotations");
  }

  function clearQuotationInquiry() {
    setQuotationInquiryId(null);
  }

  // -------------------------------------------------------
  // WORKSPACE INTERFACE
  // -------------------------------------------------------

  return (
    <div className="ha-workspace ha-events">

      <AdminPageHeader
        eyebrow="Experiences & services"
        title="Events"
        description="Coordinate event enquiries, quotations, venue allocations and confirmed celebrations."
      />

      {/* WORKSPACE WARNINGS */}

      {summary.error && (
        <AdminNotice
          type="warning"
          message={
            `Event statistics unavailable: ${summary.error}`
          }
        />
      )}

      {spaces.error && (
        <AdminNotice
          type="warning"
          message={
            `Event space information unavailable: ${spaces.error}`
          }
        />
      )}

      {/* OPERATIONAL STATISTICS */}

      <div className="ha-stat-grid">

        <AdminStatCard
          label="Active event spaces"
          value={formatNumber(
            statistics?.activeVenues
          )}
          detail="Operational venues for private and corporate events"
          icon={CalendarRange}
          accent
        />

        <AdminStatCard
          label="Open enquiries"
          value={formatNumber(activeInquiries)}
          detail="Prospective events awaiting arrangements"
          icon={MessagesSquare}
        />

        <AdminStatCard
          label="Active quotations"
          value={formatNumber(activeQuotations)}
          detail="Draft, issued and accepted quotations"
          icon={FileText}
        />

        <AdminStatCard
          label="Active event bookings"
          value={formatNumber(activeBookings)}
          detail="Confirmed and ongoing events"
          icon={CalendarCheck}
        />

      </div>

      {/* WORKSPACE TABS */}

      <AdminTabs
        tabs={tabs}
        value={activeTab}
        onChange={changeTab}
      />

      {/* ACTIVE EVENT ENQUIRIES */}

      {activeTab === "inquiries" && (
        <EventInquiryRegister
          key="active-event-inquiries"
          spaces={spaceRecords}
          summary={statistics}
          onChanged={refreshSummary}
          onViewQuotations={viewInquiryQuotations}
        />
      )}

      {/* EVENT QUOTATIONS */}

      {activeTab === "quotations" && (
        <EventQuotationRegister
          inquiryId={quotationInquiryId}
          onClearInquiry={clearQuotationInquiry}
          onChanged={refreshSummary}
        />
      )}

      {/* HISTORICAL EVENT ENQUIRIES */}

      {activeTab === "history" && (
        <EventInquiryRegister
          key="event-inquiry-history"
          spaces={spaceRecords}
          summary={statistics}
          history
          onChanged={refreshSummary}
          onViewQuotations={viewInquiryQuotations}
        />
      )}

    </div>
  );
}