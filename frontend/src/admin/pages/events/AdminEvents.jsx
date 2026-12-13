import { useState } from "react";

import {
  CalendarRange,
  MessagesSquare,
  FileText,
  CalendarCheck,
} from "lucide-react";

import {
  ADMIN_ENDPOINTS,
} from "../../api/adminEndpoints.js";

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

import {
  ACTIVE_INQUIRY_STATUSES,
  CLOSED_INQUIRY_STATUSES,
} from "./eventConstants.js";

import EventInquiryRegister from
  "./EventInquiryRegister.jsx";

function countStatuses(records, statuses) {
  if (!Array.isArray(records)) {
    return undefined;
  }

  return records
    .filter(
      (record) => statuses.includes(record._id)
    )
    .reduce(
      (total, record) =>
        total + Number(record.count || 0),

      0
    );
}

export default function AdminEvents() {
  const [activeTab, setActiveTab] =
    useState("inquiries");

  const summary = useAdminQuery(
    ADMIN_ENDPOINTS.eventSummary
  );

  const spaces = useAdminQuery(
    ADMIN_ENDPOINTS.adminEventSpaces
  );

  const statistics = summary.data;

  const spaceRecords = spaces.data || [];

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

  const activeBookings = countStatuses(
    statistics?.bookings,
    ["Confirmed", "In Progress"]
  );

  const tabs = [
    {
      value: "inquiries",
      label: "Event enquiries",
      count: activeInquiries,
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

  return (
    <div className="ha-workspace ha-events">

      <AdminPageHeader
        eyebrow="Experiences & services"

        title="Events"

        description="Coordinate event enquiries, quotations, venue allocations and confirmed celebrations."
      />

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

          value={formatNumber(
            activeInquiries
          )}

          detail="Prospective events awaiting arrangements"

          icon={MessagesSquare}
        />

        <AdminStatCard
          label="Active quotations"

          value={formatNumber(
            activeQuotations
          )}

          detail="Draft, issued and accepted quotations"

          icon={FileText}
        />

        <AdminStatCard
          label="Active event bookings"

          value={formatNumber(
            activeBookings
          )}

          detail="Confirmed and ongoing events"

          icon={CalendarCheck}
        />

      </div>

      <AdminTabs
        tabs={tabs}

        value={activeTab}

        onChange={setActiveTab}
      />

      {activeTab === "inquiries" && (
        <EventInquiryRegister
          key="active-event-inquiries"

          spaces={spaceRecords}
          summary={statistics}

          onChanged={refreshSummary}
        />
      )}

      {activeTab === "history" && (
        <EventInquiryRegister
          key="event-inquiry-history"

          spaces={spaceRecords}
          summary={statistics}

          history

          onChanged={refreshSummary}
        />
      )}

    </div>
  );
}