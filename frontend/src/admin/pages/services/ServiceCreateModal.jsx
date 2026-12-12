import { useId, useState } from "react";

import {
  UserRound,
  ConciergeBell,
} from "lucide-react";

import { adminApi } from "../../api/adminApi.js";

import {
  AdminModal,
  AdminNotice,
} from "../../components/ui/AdminUI.jsx";

import {
  AdminField,
  AdminSubmit,
} from "../../components/ui/AdminWorkspace.jsx";

import {
  getHotelDateKey,
} from "../../utils/adminFormatters.js";

import {
  SERVICE_TYPES,
} from "./serviceConstants.js";

const INITIAL_FORM = {
  guestName: "",
  email: "",
  phone: "",
  serviceType: "Facility",
  facility: "",
  preferredDate: "",
  preferredTime: "",
  description: "",
};

export default function ServiceCreateModal({
  facilities = [],
  onClose,
  onCreated,
}) {
  const formId = useId();

  const [form, setForm] =
    useState(INITIAL_FORM);

  const [busy, setBusy] =
    useState(false);

  const [error, setError] =
    useState("");

  const eligibleFacilities =
    facilities.filter(
      (facility) =>
        facility.isActive &&
        facility.acceptsRequests
    );

  const selectedFacility =
    eligibleFacilities.find(
      (facility) =>
        facility._id === form.facility
    );

  function update(key, value) {
    setForm((previous) => ({
      ...previous,
      [key]: value,

      ...(key === "serviceType"
        ? { facility: "" }
        : {}),

      ...(key === "preferredDate" && !value
        ? { preferredTime: "" }
        : {}),
    }));
  }

  function field(key) {
    return {
      value: form[key],
      disabled: busy,

      onChange: (event) =>
        update(key, event.target.value),
    };
  }

  async function submit(event) {
    event.preventDefault();

    if (busy) return;

    setError("");

    if (
      form.serviceType === "Facility" &&
      !selectedFacility
    ) {
      setError(
        "Select a facility that is accepting requests."
      );

      return;
    }

    if (!form.description.trim()) {
      setError(
        "Enter the guest's service requirements."
      );

      return;
    }

    if (
      form.preferredDate &&
      form.preferredDate < getHotelDateKey()
    ) {
      setError(
        "The preferred date cannot be in the past."
      );

      return;
    }

    if (
      form.preferredTime &&
      !form.preferredDate
    ) {
      setError(
        "Select a preferred date before providing a time."
      );

      return;
    }

    if (
      form.preferredDate &&
      form.preferredTime
    ) {
      const preferredTimestamp =
        new Date(
          `${form.preferredDate}T${form.preferredTime}:00+05:30`
        ).getTime();

      if (
        !Number.isFinite(preferredTimestamp) ||
        preferredTimestamp <= Date.now()
      ) {
        setError(
          "Preferred service time must be in the future."
        );

        return;
      }
    }

    const body = {
      guestName: form.guestName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),

      serviceType: form.serviceType,

      description: form.description.trim(),

      ...(form.serviceType === "Facility"
        ? { facility: form.facility }
        : {}),

      ...(form.preferredDate
        ? {
            preferredDate:
              form.preferredDate,
          }
        : {}),

      ...(form.preferredTime
        ? {
            preferredTime:
              form.preferredTime,
          }
        : {}),
    };

    setBusy(true);

    try {
      const response = await adminApi.post(
        "/services/requests",
        body
      );

      onCreated(response.data);

    } catch (failure) {
      setError(
        failure.message ||
          "Unable to create service request."
      );

    } finally {
      setBusy(false);
    }
  }

  return (
    <AdminModal
      open
      size="wide"
      className="ha-service-create-modal"
      title="New service request"
      description="Arrange a hotel service on behalf of a guest."
      busy={busy}
      onClose={onClose}

      footer={
        <>
          <span className="ha-modal-footer-note">
            New requests require staff review.
          </span>

          <button
            type="button"
            className="ha-button ha-button--secondary"
            disabled={busy}
            onClick={onClose}
          >
            Cancel
          </button>

          <AdminSubmit
            form={formId}
            busy={busy}
          >
            Create request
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

        <div className="ha-dialog-columns">

          {/* GUEST INFORMATION */}

          <section className="ha-dialog-section">
            <div className="ha-dialog-section-heading">
              <UserRound size={19} />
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
                  placeholder="+94"
                  autoComplete="tel"
                />
              </AdminField>

              <AdminField
                label="Service requirements"
                full
              >
                <textarea
                  {...field("description")}
                  rows={4}
                  required
                  maxLength={1000}
                  placeholder="Describe what the guest requires."
                />
              </AdminField>
            </div>
          </section>

          {/* SERVICE INFORMATION */}

          <section className="ha-dialog-section">
            <div className="ha-dialog-section-heading">
              <ConciergeBell size={19} />
              <h3>Service information</h3>
            </div>

            <div className="ha-form-grid">
              <AdminField
                label="Service type"
                full
              >
                <select
                  {...field("serviceType")}
                >
                  {SERVICE_TYPES.map(
                    (type) => (
                      <option
                        key={type}
                        value={type}
                      >
                        {type}
                      </option>
                    )
                  )}
                </select>
              </AdminField>

              {form.serviceType === "Facility" && (
                <AdminField
                  label="Select facility"
                  full
                >
                  <select
                    {...field("facility")}
                    required
                  >
                    <option value="">
                      Select facility
                    </option>

                    {eligibleFacilities.map(
                      (facility) => (
                        <option
                          key={facility._id}
                          value={facility._id}
                        >
                          {facility.name}
                        </option>
                      )
                    )}
                  </select>
                </AdminField>
              )}

              <AdminField label="Preferred date">
                <input
                  {...field("preferredDate")}
                  type="date"
                  min={getHotelDateKey()}
                />
              </AdminField>

              <AdminField label="Preferred time">
                <input
                  {...field("preferredTime")}
                  type="time"
                  disabled={
                    busy ||
                    !form.preferredDate
                  }
                />
              </AdminField>
            </div>

            {selectedFacility && (
              <div className="ha-service-facility-preview">
                <span>Selected facility</span>

                <strong>
                  {selectedFacility.name}
                </strong>

                <small>
                  {selectedFacility.category}
                </small>
              </div>
            )}

            <p className="ha-muted ha-small-text ha-service-section-note">
              A preferred schedule is a request,
              not a confirmed appointment.
              Staff must arrange actual fulfillment.
            </p>
          </section>
        </div>

        {/* REQUEST SUMMARY */}

        <div className="ha-dialog-summary">
          <div className="ha-dialog-summary-item">
            <span>Service type</span>

            <strong>
              {form.serviceType}
            </strong>
          </div>

          <div className="ha-dialog-summary-item">
            <span>Initial priority</span>

            <strong>Normal</strong>
          </div>

          <div className="ha-dialog-summary-item">
            <span>Initial status</span>

            <strong>Pending</strong>
          </div>
        </div>
      </form>
    </AdminModal>
  );
}