import {
  useId,
  useState,
} from "react";

import {
  UserRound,
  BedDouble,
} from "lucide-react";

import {
  adminApi,
} from "../../api/adminApi.js";

import {
  AdminModal,
  AdminNotice,
} from "../../components/ui/AdminUI.jsx";

import {
  AdminField,
  AdminSubmit,
} from "../../components/ui/AdminWorkspace.jsx";

import {
  formatMoney,
  getHotelDateKey,
} from "../../utils/adminFormatters.js";

// ---------------------------------------------------------
// INITIAL FORM
// ---------------------------------------------------------

function initialForm() {
  const today = getHotelDateKey();

  const tomorrow = new Date(
    `${today}T00:00:00.000Z`
  );

  tomorrow.setUTCDate(
    tomorrow.getUTCDate() + 1
  );

  return {
    guestName: "",
    email: "",
    phone: "",
    roomType: "",
    checkIn: today,

    checkOut:
      tomorrow.toISOString().slice(0, 10),

    adults: 1,
    children: 0,

    offerSlug: "",
    specialRequests: "",
  };
}

// ---------------------------------------------------------
// RESERVATION CREATION
// ---------------------------------------------------------

export default function ReservationCreateModal({
  roomTypes = [],
  onClose,
  onCreated,
}) {
  const formId = useId();

  const [form, setForm] =
    useState(initialForm);

  const [busy, setBusy] =
    useState(false);

  const [error, setError] =
    useState("");

  // -------------------------------------------------------
  // ROOM CATEGORY
  // -------------------------------------------------------

  const activeRoomTypes = roomTypes.filter(
    (roomType) => roomType.isActive
  );

  const selectedRoomType =
    activeRoomTypes.find(
      (roomType) =>
        roomType._id === form.roomType
    );

  // -------------------------------------------------------
  // STAY CALCULATIONS
  // -------------------------------------------------------

  const nights = Math.round(
    (
      new Date(form.checkOut).getTime() -
      new Date(form.checkIn).getTime()
    ) / 86400000
  );

  const validDuration =
    Number.isFinite(nights) &&
    nights > 0 &&
    nights <= 14;

  const adults = Number(form.adults);

  const children = Number(form.children);

  const guestCount = adults + children;

  const validGuestCount =
    Number.isInteger(adults) &&
    Number.isInteger(children) &&
    adults >= 1 &&
    children >= 0;

  const exceedsCapacity =
    Boolean(selectedRoomType) &&
    guestCount > selectedRoomType.capacity;

  const estimatedAmount =
    selectedRoomType && validDuration

      ? selectedRoomType.pricePerNight * nights

      : null;

  // -------------------------------------------------------
  // FORM CONTROLS
  // -------------------------------------------------------

  function update(key, value) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function field(key) {
    return {
      value: form[key],

      onChange: (event) =>
        update(
          key,
          event.target.value
        ),

      disabled: busy,
    };
  }

  // -------------------------------------------------------
  // CREATE RESERVATION
  // -------------------------------------------------------

  async function submit(event) {
    event.preventDefault();

    if (busy) return;

    setError("");

    if (!selectedRoomType) {
      setError(
        "Select an available room category."
      );

      return;
    }

    if (!validDuration) {
      setError(
        "Reservations must contain between 1 and 14 nights."
      );

      return;
    }

    if (
      form.checkIn < getHotelDateKey()
    ) {
      setError(
        "The arrival date cannot be in the past."
      );

      return;
    }

    if (!validGuestCount) {
      setError(
        "Enter a valid number of adults and children."
      );

      return;
    }

    if (exceedsCapacity) {
      setError(
        `${selectedRoomType.name} accommodates a maximum of ${selectedRoomType.capacity} guests.`
      );

      return;
    }

    setBusy(true);

    try {
      const response =
        await adminApi.post(
          "/bookings/admin",

          {
            guestName:
              form.guestName.trim(),

            email:
              form.email.trim(),

            phone:
              form.phone.trim(),

            roomType:
              form.roomType,

            checkIn:
              form.checkIn,

            checkOut:
              form.checkOut,

            adults,

            children,

            specialRequests:
              form.specialRequests.trim(),

            ...(form.offerSlug.trim()
              ? {
                  offerSlug:
                    form.offerSlug.trim(),
                }
              : {}),
          }
        );

      onCreated(response.data);

    } catch (failure) {
      setError(
        failure.message
      );

    } finally {
      setBusy(false);
    }
  }

  // -------------------------------------------------------
  // DIALOG INTERFACE
  // -------------------------------------------------------

  return (
    <AdminModal
      open

      size="wide"

      title="New reservation"

      description="Create a front-desk reservation."

      busy={busy}

      onClose={onClose}

      footer={
        <>
          <span className="ha-modal-footer-note">
            Final pricing and availability
            are verified by the server.
          </span>

          <button
            type="button"

            className="ha-button ha-button--secondary"

            onClick={onClose}

            disabled={busy}
          >
            Cancel
          </button>

          <AdminSubmit
            busy={busy}

            form={formId}

            disabled={
              !activeRoomTypes.length ||
              exceedsCapacity
            }
          >
            Create reservation
          </AdminSubmit>
        </>
      }
    >
      <form
        id={formId}

        className="ha-dialog-form"

        onSubmit={submit}
      >
        <AdminNotice
          type="error"

          message={error}
        />

        {/* ===============================================
            TWO-COLUMN RESERVATION FORM
            =============================================== */}

        <div className="
          ha-dialog-columns
          ha-reservation-create-columns
        ">

          {/* =============================================
              LEFT COLUMN — GUEST INFORMATION
              ============================================= */}

          <section className="ha-dialog-section">
            <div className="ha-dialog-section-heading">
              <UserRound
                size={19}
                strokeWidth={1.7}
              />

              <h3>Guest information</h3>
            </div>

            <div className="ha-form-grid">

              <AdminField
                label="Guest full name"
                full
              >
                <input
                  {...field("guestName")}

                  required

                  maxLength={100}

                  autoComplete="name"

                  placeholder="Full name"
                />
              </AdminField>

              <AdminField
                label="Email address"
                full
              >
                <input
                  {...field("email")}

                  type="email"

                  required

                  maxLength={254}

                  autoComplete="email"

                  placeholder="name@example.com"
                />
              </AdminField>

              <AdminField
                label="Phone number"
                full
              >
                <input
                  {...field("phone")}

                  type="tel"

                  required

                  maxLength={30}

                  autoComplete="tel"

                  placeholder="+94"
                />
              </AdminField>

              <AdminField
                label="Special requests (optional)"
                full
              >
                <textarea
                  {...field("specialRequests")}

                  rows={3}

                  maxLength={1000}

                  placeholder="Preferences, accessibility or special arrangements"
                />
              </AdminField>

            </div>
          </section>

          {/* =============================================
              RIGHT COLUMN — STAY INFORMATION
              ============================================= */}

          <section className="ha-dialog-section">
            <div className="ha-dialog-section-heading">
              <BedDouble
                size={19}
                strokeWidth={1.7}
              />

              <h3>Stay information</h3>
            </div>

            <div className="ha-form-grid">

              <AdminField
                label="Room category"
                full

                help={
                  selectedRoomType

                    ? `Maximum capacity: ${selectedRoomType.capacity} guests`

                    : undefined
                }
              >
                <select
                  {...field("roomType")}

                  required
                >
                  <option value="">
                    Select a room category
                  </option>

                  {activeRoomTypes.map(
                    (roomType) => (
                      <option
                        key={roomType._id}

                        value={roomType._id}
                      >
                        {roomType.name}

                        {" · "}

                        {formatMoney(
                          roomType.pricePerNight
                        )}

                        {" / night"}
                      </option>
                    )
                  )}
                </select>
              </AdminField>

              {/* STAY DATES */}

              <AdminField label="Arrival">
                <input
                  {...field("checkIn")}

                  type="date"

                  min={getHotelDateKey()}

                  required
                />
              </AdminField>

              <AdminField label="Departure">
                <input
                  {...field("checkOut")}

                  type="date"

                  min={form.checkIn}

                  required
                />
              </AdminField>

              {/* GUEST COUNTS */}

              <AdminField label="Adults">
                <input
                  {...field("adults")}

                  type="number"

                  min={1}

                  max={20}

                  step={1}

                  required
                />
              </AdminField>

              <AdminField label="Children">
                <input
                  {...field("children")}

                  type="number"

                  min={0}

                  max={20}

                  step={1}

                  required
                />
              </AdminField>

              {/* OPTIONAL PROMOTION */}

              <AdminField
                label="Offer code (optional)"
                full
              >
                <input
                  {...field("offerSlug")}

                  placeholder="Eligible offer slug"

                  maxLength={100}
                />
              </AdminField>

            </div>
          </section>

        </div>

        {/* ===============================================
            CAPACITY WARNING
            =============================================== */}

        {exceedsCapacity && (
          <AdminNotice
            type="warning"

            message={
              `${selectedRoomType.name} accommodates a maximum of ${selectedRoomType.capacity} guests.`
            }
          />
        )}

        {/* ===============================================
            COMPACT RESERVATION SUMMARY
            =============================================== */}

        <div className="
          ha-dialog-summary
          ha-reservation-create-summary
        ">

          <div className="ha-dialog-summary-item">
            <span>
              Estimated subtotal
            </span>

            <strong>
              {formatMoney(
                estimatedAmount
              )}
            </strong>

            {form.offerSlug.trim() && (
              <small className="ha-field-help">
                Before promotional discount
              </small>
            )}
          </div>

          <div className="ha-dialog-summary-item">
            <span>
              Stay duration
            </span>

            <strong>
              {validDuration

                ? `${nights} night${nights === 1 ? "" : "s"}`

                : "—"}
            </strong>
          </div>

          <div className="ha-dialog-summary-item">
            <span>
              Total guests
            </span>

            <strong>
              {validGuestCount

                ? `${guestCount} guest${guestCount === 1 ? "" : "s"}`

                : "—"}
            </strong>
          </div>

        </div>

        <p className="ha-muted ha-small-text">
          New reservations remain pending until
          confirmed by hotel staff.
        </p>

      </form>
    </AdminModal>
  );
}