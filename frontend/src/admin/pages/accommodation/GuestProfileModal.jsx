import { useId, useState } from "react";

import {
  UserRound,
  CalendarDays,
  NotebookPen,
  Mail,
  ArrowUpRight,
} from "lucide-react";

import { adminApi } from "../../api/adminApi.js";

import {
  useAdminQuery,
} from "../../hooks/useAdminQuery.js";

import {
  AdminModal,
  AdminLoading,
  AdminError,
  AdminNotice,
  AdminStatusBadge,
  AdminDataTable,
  AdminPagination,
} from "../../components/ui/AdminUI.jsx";

import {
  AdminField,
  AdminSubmit,
} from "../../components/ui/AdminWorkspace.jsx";

import {
  formatDate,
  formatDateTime,
  formatMoney,
  formatNumber,
} from "../../utils/adminFormatters.js";

// ---------------------------------------------------------
// PROFILE CONFIGURATION
// ---------------------------------------------------------

const PROFILE_TABS = [
  {
    value: "overview",
    label: "Overview",
    icon: UserRound,
  },
  {
    value: "history",
    label: "Reservation history",
    icon: CalendarDays,
  },
  {
    value: "preferences",
    label: "Preferences & Notes",
    icon: NotebookPen,
  },
];

function initialForm(guest) {
  return {
    name: guest.name || "",
    phone: guest.phone || "",
    nationality: guest.nationality || "",
    preferences: guest.preferences || "",
    notes: guest.notes || "",
    isActive: guest.isActive ?? true,
  };
}

function getInitials(name) {
  return (
    String(name || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0].toUpperCase())
      .join("") || "G"
  );
}

// ---------------------------------------------------------
// SHARED PROFILE SECTION
// ---------------------------------------------------------

function ProfileSection({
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

// ---------------------------------------------------------
// GUEST RESERVATION HISTORY
// ---------------------------------------------------------

function GuestReservationHistory({ guestId }) {
  const [page, setPage] = useState(1);

  const history = useAdminQuery(
    `/guests/${guestId}/bookings`,
    {
      page,
      limit: 5,
    }
  );

  const columns = [
    {
      key: "bookingReference",
      label: "Reservation",
      render: (row) => (
        <span className="ha-table-primary">
          {row.bookingReference}
        </span>
      ),
    },
    {
      key: "roomType",
      label: "Accommodation",
      render: (row) => (
        <>
          <span className="ha-table-primary">
            {row.roomType?.name ||
              row.roomTypeName ||
              "—"}
          </span>

          <span className="ha-table-secondary">
            {row.room?.roomNumber
              ? `Room ${row.room.roomNumber}`
              : "Unallocated"}
          </span>
        </>
      ),
    },
    {
      key: "checkIn",
      label: "Stay dates",
      render: (row) => (
        <>
          <span className="ha-table-primary">
            {formatDate(row.checkIn)}
          </span>

          <span className="ha-table-secondary">
            {formatDate(row.checkOut)}
          </span>
        </>
      ),
    },
    {
      key: "totalNights",
      label: "Nights",
      render: (row) =>
        formatNumber(row.totalNights),
    },
    {
      key: "totalAmount",
      label: "Booking value",
      render: (row) => (
        <span className="ha-money-cell">
          {formatMoney(row.totalAmount)}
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
  ];

  return (
    <section className="ha-dialog-section ha-guest-history">
      <div className="ha-dialog-section-heading">
        <CalendarDays size={19} />

        <h3>Accommodation history</h3>
      </div>

      <AdminDataTable
        columns={columns}
        rows={history.data || []}
        loading={history.loading}
        error={history.error}
        onRetry={history.refresh}
        emptyTitle="No reservation history"
        emptyDescription="Linked accommodation reservations will appear here."
      />

      <AdminPagination
        pagination={history.pagination}
        onChange={setPage}
        disabled={history.loading}
      />

      <p className="ha-muted ha-small-text">
        Booking values are agreed reservation prices,
        not collected payments.
      </p>
    </section>
  );
}

// ---------------------------------------------------------
// GUEST PROFILE CONTENT
// ---------------------------------------------------------

function GuestProfileContent({
  guest,
  formId,
  busy,
  onBusyChange,
  onSaved,
  onDirtyChange,
}) {
  const [currentGuest, setCurrentGuest] =
    useState(guest);

  const [form, setForm] =
    useState(() => initialForm(guest));

  const [activeTab, setActiveTab] =
    useState("overview");

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const statistics =
    currentGuest.statistics || {};

  const returningGuest =
    statistics.completedStays >= 2;

  function update(key, value) {
    const next = {
      ...form,
      [key]: value,
    };

    setForm(next);
    setNotice("");

    onDirtyChange(
      Object.keys(next).some(
        (field) =>
          next[field] !==
          initialForm(currentGuest)[field]
      )
    );
  }

  function field(key) {
    return {
      value: form[key],
      disabled: busy,

      onChange: (event) =>
        update(key, event.target.value),
    };
  }

  // -------------------------------------------------------
  // UPDATE PROFILE
  // -------------------------------------------------------

  async function submit(event) {
    event.preventDefault();

    if (busy) return;

    setError("");
    setNotice("");

    const body = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      nationality: form.nationality.trim(),
      preferences: form.preferences.trim(),
      notes: form.notes.trim(),
      isActive: form.isActive,
    };

    if (!body.name || body.name.length > 100) {
      setActiveTab("overview");
      setError("Enter a valid guest name.");
      return;
    }

    const normalizedPhone =
      body.phone.replace(/[\s()-]/g, "");

    if (!/^\+?\d{7,15}$/.test(normalizedPhone)) {
      setActiveTab("overview");
      setError("Enter a valid contact phone number.");
      return;
    }

    if (body.nationality.length > 100) {
      setActiveTab("overview");
      setError("Nationality must not exceed 100 characters.");
      return;
    }

    if (
      body.preferences.length > 1000 ||
      body.notes.length > 1000
    ) {
      setActiveTab("preferences");

      setError(
        "Preferences and notes must not exceed 1000 characters each."
      );

      return;
    }

    const original = initialForm(currentGuest);

    const changes = Object.fromEntries(
      Object.entries(body).filter(
        ([key, value]) => value !== original[key]
      )
    );

    if (!Object.keys(changes).length) {
      setForm(original);
      onDirtyChange(false);
      setNotice("No profile information has changed.");
      return;
    }

    onBusyChange(true);

    try {
      const response = await adminApi.patch(
        `/guests/${currentGuest._id}`,
        changes
      );

      const updated = {
        ...currentGuest,
        ...response.data,
      };

      setCurrentGuest(updated);
      setForm(initialForm(updated));

      onDirtyChange(false);

      setNotice("Guest profile updated successfully.");

      onSaved(
        `${updated.name}'s profile has been updated.`
      );
    } catch (failure) {
      setError(
        failure.message ||
          "Unable to update the guest profile."
      );
    } finally {
      onBusyChange(false);
    }
  }

  // -------------------------------------------------------
  // PROFILE INTERFACE
  // -------------------------------------------------------

  return (
    <form
      id={formId}
      className="ha-dialog-form"
      noValidate
      onSubmit={submit}
    >
      <AdminNotice
        type="error"
        message={error}
      />

      <AdminNotice message={notice} />

      {/* PROFILE IDENTITY */}

      <div className="ha-guest-profile-identity">
        <div className="ha-guest-avatar ha-guest-avatar--large">
          {getInitials(currentGuest.name)}
        </div>

        <div className="ha-guest-profile-name">
          <h3>{currentGuest.name}</h3>

          <span>
            <Mail size={15} />
            {currentGuest.email}
          </span>
        </div>

        <div className="ha-guest-profile-status">
          {returningGuest && (
            <span className="ha-guest-returning">
              Returning guest
            </span>
          )}

          <AdminStatusBadge
            status={
              currentGuest.isActive
                ? "Active"
                : "Inactive"
            }
          />
        </div>
      </div>

      {/* GUEST STATISTICS */}

      <div className="ha-dialog-summary">
        <div className="ha-dialog-summary-item">
          <span>Total reservations</span>

          <strong>
            {formatNumber(statistics.totalBookings)}
          </strong>
        </div>

        <div className="ha-dialog-summary-item">
          <span>Completed stays</span>

          <strong>
            {formatNumber(statistics.completedStays)}
          </strong>
        </div>

        <div className="ha-dialog-summary-item">
          <span>Active reservations</span>

          <strong>
            {formatNumber(statistics.activeBookings)}
          </strong>
        </div>
      </div>

      {/* INTERNAL NAVIGATION */}

      <div
        className="ha-dialog-tabs"
        role="group"
        aria-label="Guest profile views"
      >
        {PROFILE_TABS.map((tab) => {
          const Icon = tab.icon;

          return (
            <button
              key={tab.value}
              type="button"
              disabled={busy}
              aria-pressed={activeTab === tab.value}
              className={[
                "ha-dialog-tab",
                activeTab === tab.value
                  ? "ha-dialog-tab--active"
                  : "",
              ].join(" ")}
              onClick={() => setActiveTab(tab.value)}
            >
              <Icon size={17} strokeWidth={1.7} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ===============================================
          OVERVIEW
          =============================================== */}

      {activeTab === "overview" && (
        <div className="ha-dialog-columns">
          <ProfileSection
            title="Personal information"
            icon={UserRound}
          >
            <div className="ha-form-grid">
              <AdminField label="Guest full name" full>
                <input
                  {...field("name")}
                  required
                  maxLength={100}
                  autoComplete="name"
                />
              </AdminField>

              <AdminField label="Email address" full>
                <input
                  type="email"
                  value={currentGuest.email || ""}
                  readOnly
                  aria-readonly="true"
                  className="ha-guest-readonly-input"
                />
              </AdminField>

              <AdminField label="Phone number">
                <input
                  {...field("phone")}
                  type="tel"
                  required
                  maxLength={30}
                  autoComplete="tel"
                />
              </AdminField>

              <AdminField label="Nationality">
                <input
                  {...field("nationality")}
                  maxLength={100}
                  placeholder="Not recorded"
                />
              </AdminField>
            </div>
          </ProfileSection>

          <ProfileSection
            title="Profile management"
            icon={ArrowUpRight}
          >
            <div className="ha-dialog-column">
              <div className="ha-guest-record-meta">
                <div>
                  <span>Guest since</span>

                  <strong>
                    {formatDate(currentGuest.createdAt)}
                  </strong>
                </div>

                <div>
                  <span>Last updated</span>

                  <strong>
                    {formatDateTime(currentGuest.updatedAt)}
                  </strong>
                </div>
              </div>

              <label className="ha-category-toggle">
                <span className="ha-category-toggle-text">
                  <strong>Active guest profile</strong>

                  <small>
                    Administrative profile status
                  </small>
                </span>

                <input
                  type="checkbox"
                  checked={form.isActive}
                  disabled={busy}
                  onChange={(event) =>
                    update(
                      "isActive",
                      event.target.checked
                    )
                  }
                />

                <span
                  className="ha-category-toggle-track"
                  aria-hidden="true"
                >
                  <span />
                </span>
              </label>

              {!form.isActive && (
                <AdminNotice
                  type="warning"
                  message="Deactivating a profile does not cancel existing reservations or prevent future bookings."
                />
              )}

              <p className="ha-muted ha-small-text">
                Email is the current guest identification
                key and cannot be edited here.
              </p>
            </div>
          </ProfileSection>
        </div>
      )}

      {/* ===============================================
          RESERVATION HISTORY
          =============================================== */}

      {activeTab === "history" && (
        <GuestReservationHistory
          guestId={currentGuest._id}
        />
      )}

      {/* ===============================================
          PREFERENCES AND NOTES
          =============================================== */}

      {activeTab === "preferences" && (
        <div className="ha-dialog-columns">
          <ProfileSection
            title="Hospitality preferences"
            icon={UserRound}
          >
            <AdminField
              label="Guest preferences"
              full
            >
              <textarea
                {...field("preferences")}
                rows={7}
                maxLength={1000}
                placeholder="Room preferences, dining requirements and requested arrangements"
              />
            </AdminField>

            <div className="ha-character-count">
              {form.preferences.length} / 1000
            </div>
          </ProfileSection>

          <ProfileSection
            title="Administrative notes"
            icon={NotebookPen}
          >
            <AdminField
              label="Internal notes"
              full
            >
              <textarea
                {...field("notes")}
                rows={7}
                maxLength={1000}
                placeholder="Relevant information for future guest service"
              />
            </AdminField>

            <div className="ha-character-count">
              {form.notes.length} / 1000
            </div>
          </ProfileSection>
        </div>
      )}

      {activeTab === "preferences" && (
        <p className="ha-muted ha-small-text">
          Record only information relevant to providing
          guest services. Do not store payment credentials
          or unnecessary sensitive personal information.
        </p>
      )}
    </form>
  );
}

// ---------------------------------------------------------
// MAIN GUEST PROFILE DIALOG
// ---------------------------------------------------------

export default function GuestProfileModal({
  guestId,
  onClose,
  onUpdated,
}) {
  const formId = useId();

  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [confirmClose, setConfirmClose] =
    useState(false);

  const profile = useAdminQuery(
    `/guests/${guestId}`
  );

  function requestClose() {
    if (busy) return;

    if (dirty) {
      setConfirmClose(true);
      return;
    }

    onClose();
  }

  function saved(message) {
    onUpdated(message);
  }

  return (
    <AdminModal
      open
      size="wide"
      className="ha-guest-profile-modal"
      title="Guest profile"
      description="Guest information and accommodation history."
      busy={busy}
      onClose={requestClose}
      footer={
        <>
          <span className="ha-modal-footer-note">
            {dirty
              ? "You have unsaved profile changes."
              : "Half Light · Guest relations"}
          </span>

          <button
            type="button"
            className="ha-button ha-button--secondary"
            disabled={busy}
            onClick={requestClose}
          >
            Close profile
          </button>

          <AdminSubmit
            form={formId}
            busy={busy}
            disabled={
              !dirty ||
              profile.loading ||
              Boolean(profile.error) ||
              confirmClose
            }
          >
            Save profile
          </AdminSubmit>
        </>
      }
    >
      {confirmClose && (
        <div className="ha-guest-discard-confirm">
          <div>
            <strong>Discard unsaved changes?</strong>

            <p>
              Your unsaved profile edits will be lost.
            </p>
          </div>

          <div className="ha-operation-actions">
            <button
              type="button"
              className="ha-button ha-button--secondary"
              onClick={() => setConfirmClose(false)}
            >
              Continue editing
            </button>

            <button
              type="button"
              className="ha-button ha-button--danger"
              onClick={onClose}
            >
              Discard changes
            </button>
          </div>
        </div>
      )}

      {profile.loading ? (
        <AdminLoading text="Loading guest profile…" />
      ) : profile.error ? (
        <AdminError
          message={profile.error}
          onRetry={profile.refresh}
        />
      ) : profile.data ? (
        <div hidden={confirmClose}>
          <GuestProfileContent
            key={guestId}
            guest={profile.data}
            formId={formId}
            busy={busy}
            onBusyChange={setBusy}
            onDirtyChange={setDirty}
            onSaved={saved}
          />
        </div>
      ) : null}
    </AdminModal>
  );
}