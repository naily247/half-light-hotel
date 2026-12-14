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

import { QUOTATION_STATUSES } from "./quotationConstants.js";

import {
  EVENT_BOOKING_STATUSES,
  ACTIVE_EVENT_BOOKING_STATUSES,
} from "./eventBookingConstants.js";

import EventInquiryRegister from "./EventInquiryRegister.jsx";
import EventQuotationRegister from "./EventQuotationRegister.jsx";
import EventBookingRegister from "./EventBookingRegister.jsx";
import EventBookingCreateModal from "./EventBookingCreateModal.jsx";
import EventSpaceInventory from "./EventSpaceInventory.jsx";

// ---------------------------------------------------------
// STATISTICS HELPERS
// ---------------------------------------------------------

function countStatuses(records, statuses) {
  if (!Array.isArray(records)) return undefined;

  return records
    .filter((record) => statuses.includes(record._id))
    .reduce(
      (total, record) => total + Number(record.count || 0),
      0
    );
}

// ---------------------------------------------------------
// MAIN EVENTS MANAGEMENT WORKSPACE
// ---------------------------------------------------------

export default function AdminEvents() {
  const [activeTab, setActiveTab] = useState("inquiries");

  const [quotationInquiryId, setQuotationInquiryId] =
    useState(null);

  const [bookingQuotationId, setBookingQuotationId] =
    useState(null);

  const [initialBookingId, setInitialBookingId] =
    useState(null);

  const [bookingRegisterVersion, setBookingRegisterVersion] =
    useState(0);

  const [notice, setNotice] = useState("");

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

  const spaceRecords = Array.isArray(spaces.data)
    ? spaces.data
    : [];

  // -------------------------------------------------------
  // STATISTICS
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
    QUOTATION_STATUSES
  );

  const activeBookings = countStatuses(
    statistics?.bookings,
    ACTIVE_EVENT_BOOKING_STATUSES
  );

  const totalBookings = countStatuses(
    statistics?.bookings,
    EVENT_BOOKING_STATUSES
  );

  const totalSpaces = Array.isArray(spaces.data)
    ? spaces.data.length
    : undefined;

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
      value: "bookings",
      label: "Event bookings",
      count: totalBookings,
    },
    {
      value: "spaces",
      label: "Event spaces",
      count: totalSpaces,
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
    if (value === activeTab) return;

    setNotice("");
    setQuotationInquiryId(null);
    setInitialBookingId(null);
    setActiveTab(value);
  }

  // -------------------------------------------------------
  // ENQUIRY TO QUOTATION
  // -------------------------------------------------------

  function viewInquiryQuotations(inquiryId) {
    setNotice("");
    setQuotationInquiryId(inquiryId);
    setInitialBookingId(null);
    setActiveTab("quotations");
  }

  function clearQuotationInquiry() {
    setQuotationInquiryId(null);
  }

  // -------------------------------------------------------
  // QUOTATION TO BOOKING
  // -------------------------------------------------------

  function createBookingFromQuotation(quotation) {
    if (!quotation?._id) return;

    setNotice("");
    setBookingQuotationId(quotation._id);
  }

  function closeBookingEditor() {
    setBookingQuotationId(null);
  }

  function bookingCreated(booking) {
    setBookingQuotationId(null);
    setQuotationInquiryId(null);
    setInitialBookingId(booking?._id || null);

    setBookingRegisterVersion(
      (previous) => previous + 1
    );

    setNotice(
      "Event booking confirmed successfully. The associated enquiry has been closed."
    );

    refreshSummary();
    setActiveTab("bookings");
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

      <AdminNotice message={notice} />

      {summary.error && (
        <AdminNotice
          type="warning"
          message={`Event statistics unavailable: ${summary.error}`}
        />
      )}

      {spaces.error && activeTab !== "spaces" && (
        <AdminNotice
          type="warning"
          message={`Event space information unavailable: ${spaces.error}`}
        />
      )}

      {/* OPERATIONAL STATISTICS */}

      <div className="ha-stat-grid">

        <AdminStatCard
          label="Active event spaces"
          value={formatNumber(statistics?.activeVenues)}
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

      {/* WORKSPACE NAVIGATION */}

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
          onCreateBooking={createBookingFromQuotation}
        />
      )}

      {/* EVENT BOOKINGS */}

      {activeTab === "bookings" && (
        <EventBookingRegister
          key={`event-bookings-${bookingRegisterVersion}`}
          spaces={spaceRecords}
          initialBookingId={initialBookingId}
          onChanged={refreshSummary}
        />
      )}

      {/* EVENT SPACE INVENTORY */}

      {activeTab === "spaces" && (
        <EventSpaceInventory
          spaces={spaces}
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

      {/* DIRECT BOOKING FROM ACCEPTED QUOTATION */}

      {bookingQuotationId && (
        <EventBookingCreateModal
          key={bookingQuotationId}
          quotationId={bookingQuotationId}
          onClose={closeBookingEditor}
          onCreated={bookingCreated}
        />
      )}

    </div>
  );
}